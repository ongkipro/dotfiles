#!/usr/bin/env bash
# git-guard — PreToolUse(Bash) hook.
#
# Bash(git add|commit|push:*) in ~/.claude/settings.json is a *prefix* rule, so
# it silently waves through `git push --force`, `--mirror`, `--delete`, forced
# refspecs, and `git commit --amend`. config/ai/CORE.md forbids those, but text does not
# bind. This restores the boundary mechanically.
#
# Reads the hook payload on stdin, emits a PreToolUse decision on stdout.
# Anything it does not recognise falls through silently (exit 0 = no opinion).
#
# lazy: matches command text, it does not parse shell. Heredoc bodies are
# dropped, a small scanner handles quotes and line continuations, and a match
# must sit in command position, which covers ordinary use.
# What still slips past is an invocation wrapped in another interpreter
# (`bash -c "git push --force"`) or hidden behind an alias. This guards against
# our own slips, not against someone deliberately routing around it; the
# upgrade path is a real shell parser, which is not worth the cost here.
set -u

allow_pass() {
  if [ "${AI_HOOK_RUNTIME:-claude}" = agy ]; then
    printf '{"decision":"allow"}\n'
  fi
  # Devin's launcher (ai-hooks-install) allows a command only on this token, so
  # a guard that printed nothing because it never ran its screening (an empty
  # or truncated script) is not mistaken for "safe". The launcher swallows it.
  if [ "${AI_HOOK_RUNTIME:-claude}" = devin ]; then
    printf 'git-guard:screened\n'
  fi
  exit 0
}

decide() { # <allow|deny|ask> <reason>
  # Antigravity (agy) expects top-level {"decision": "allow"|"deny"|"force_ask", "reason": "..."}.
  # force_ask always prompts even when "Always Allow" is cached.
  if [ "${AI_HOOK_RUNTIME:-claude}" = agy ]; then
    local agy_dec="$1"
    [ "$agy_dec" = ask ] && agy_dec="force_ask"
    printf '{"decision":"%s","reason":"%s"}\n' "$agy_dec" "$2"
    exit 0
  fi
  # Devin CLI (TASK-225) reads a top-level {"decision":"block"} and has no
  # "ask", so deny and ask both block; the reason says how to proceed.
  if [ "${AI_HOOK_RUNTIME:-claude}" = devin ]; then
    local why="$2"
    [ "$1" = ask ] && why="$2 (Devin cannot ask for confirmation, so this is blocked; run it yourself if intended.)"
    printf '{"decision":"block","reason":"%s"}\n' "$why"
    exit 0
  fi
  # Codex cannot ask: an "ask" there fails the hook and the command RUNS
  # (TASK-106). Fail closed instead and tell the user to run it themselves.
  if [ "$1" = ask ] && [ "${AI_HOOK_RUNTIME:-claude}" = codex ]; then
    set -- deny "$2 (Codex cannot ask for confirmation, so this is blocked; run it yourself if intended.)"
  fi
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"%s","permissionDecisionReason":"%s"}}\n' "$1" "$2"
  exit 0
}

# Read the payload with jq if present, otherwise python3.
#
# This used to be `cmd=$(jq …) || exit 0`, which failed OPEN: with jq missing the
# guard emitted no decision and exited 0, so every destructive git command was
# waved through in silence. jq is in neither installer and neither is it in the
# shared mise toolchain, so that was the state on any machine that skipped a
# manual `apt install jq`. python3 is already a hard dependency of this repo
# (omp-routing-test, ai-doctor, dotsync), which makes it a safe second reader.
#
# If neither parser exists the guard asks rather than allowing. A prompt on every
# git command is loud and annoying, which is the point: a security control that
# cannot run should be visible, not absent.
if ! payload=$(cat); then
  decide ask "git-guard could not read the hook payload from stdin, so destructive-git protection is OFF for this command. Verify the command yourself."
fi
# Devin always sends a payload for an exec call; an empty one means the command
# was never seen, so it is not waved through there (TASK-225).
if [ -z "$payload" ] && [ "${AI_HOOK_RUNTIME:-}" = devin ]; then
  decide ask "git-guard received an empty hook payload, so this command was not screened. Verify the command yourself."
fi
[ -n "$payload" ] || allow_pass
# Codex payloads carry `turn_id`; Antigravity payloads carry `toolCall`.
# Detect both from the payload too, so a lost AI_HOOK_RUNTIME cannot misroute decisions.
# An explicit devin runtime is never overridden: its payload has no marker of its
# own, and command text containing one of these strings must not switch the
# output to a shape Devin ignores (TASK-225).
[ "${AI_HOOK_RUNTIME:-}" = devin ] || case "$payload" in
  *'"turn_id"'*) AI_HOOK_RUNTIME=codex ;;
  *'"toolCall"'*) AI_HOOK_RUNTIME=agy ;;
esac

cmd=""
hook_cwd=""
parsed=0
if command -v jq >/dev/null 2>&1 \
  && cmd=$(printf '%s' "$payload" | jq -r '.tool_input.command // .toolCall.args.CommandLine // ""' 2>/dev/null); then
  parsed=1
  # agy carries the directory of the command in args.Cwd; a relative one does
  # not replace the session cwd.
  hook_cwd=$(printf '%s' "$payload" | jq -r '(.toolCall.args.Cwd // "" | strings | select(startswith("/"))) // .cwd // ""' 2>/dev/null) || hook_cwd=""
fi
# A jq that is present but broken must not count as a successful read — that was
# the same fail-open in a different coat. Retry with python3 whenever the first
# reader did not return cleanly.
if [ "$parsed" -eq 0 ] && command -v python3 >/dev/null 2>&1 \
  && cmd=$(printf '%s' "$payload" | python3 -c 'import json,sys
d = json.load(sys.stdin)
print((d.get("tool_input") or {}).get("command") or ((d.get("toolCall") or {}).get("args") or {}).get("CommandLine") or "")' 2>/dev/null); then
  parsed=1
  hook_cwd=$(printf '%s' "$payload" | python3 -c 'import json,sys
d = json.load(sys.stdin)
c = str(((d.get("toolCall") or {}).get("args") or {}).get("Cwd") or "")
print(c if c.startswith("/") else d.get("cwd") or "")' 2>/dev/null) || hook_cwd=""
fi
if [ "$parsed" -eq 0 ]; then
  decide ask "git-guard could not read the hook payload: no working jq or python3, so destructive-git protection is OFF on this machine. Verify the command yourself."
fi
# The Devin entry matches only the exec tool, which always carries a command.
# A whitespace-only command reads as empty here and is blocked too; it is a
# no-op, so nothing is lost.
if [ -z "$cmd" ] && [ "${AI_HOOK_RUNTIME:-}" = devin ]; then
  decide ask "git-guard found no command in the hook payload, so nothing was screened. Verify the command yourself."
fi
[ -n "$cmd" ] || allow_pass
raw_cmd="$cmd"

# The screening below is text tools all the way down. Without one of them every
# pattern silently fails to match, which would wave the command through.
for tool in awk sed grep tr; do
  command -v "$tool" >/dev/null 2>&1 \
    || decide ask "git-guard cannot screen this command: $tool is missing, so destructive-git protection is OFF on this machine. Verify the command yourself."
done

# A tool that exists but fails at run time is the same hole: its empty output
# reads as "nothing matched".
screen_failed() { decide ask "git-guard could not screen this command ($1 failed), so destructive-git protection is OFF for it. Verify the command yourself."; }

# grep reports "no match" and "could not run" with the same status on some
# builds, so prove it can still match before trusting a non-match.
printf 'git push' | grep -Eq '^git[[:space:]]+push$' || screen_failed grep

# Drop heredoc bodies first: a commit message that *describes* a forbidden
# command (`git commit -F - <<'EOF' ... git push --force ... EOF`) is data, not
# an invocation, and must not trip the guard.
# Drop heredoc bodies (all when $1=0; only non-commit bodies when $1=1).
strip_heredocs() {
  awk -v keep_commits="${1:-0}" '
    function continued(x) { return match(x, /\\+$/) && RLENGTH % 2 }
    # The body starts after the whole opener command, so a continued opener
    # still carries arguments. A lone marker line means the backslash was not a
    # continuation (a comment); stop there rather than skip what follows.
    opener {
      print
      line = $0
      if (strip_tabs) sub(/^\t+/, "", line)
      if (line == marker) opener = 0
      else if (!continued($0)) { opener = 0; skip = 1 }
      next
    }
    skip {
      line = $0
      if (strip_tabs) sub(/^\t+/, "", line)
      if (line == marker) { skip = 0; keep = 0; strip_tabs = 0; next }
      if (keep) print
      next
    }
    {
      # A here-string (<<<) has no body. Blank it at equal length so RSTART
      # still points into $0.
      hs = $0; gsub(/<<</, "   ", hs)
      if (match(hs, /<<-?[[:space:]]*["'"'"'\\]?[A-Za-z_][A-Za-z0-9_]*["'"'"']?/)) {
        m = substr($0, RSTART, RLENGTH)
        strip_tabs = (m ~ /^<<-/) ? 1 : 0
        sub(/^<<-?[[:space:]]*/, "", m); gsub(/["'"'"'\\]/, "", m)
        marker = m
        if (continued($0)) opener = 1; else skip = 1
        keep = (keep_commits && $0 ~ /(^|[;&|[:space:]])\\?([^[:space:]]*\/)?git([[:space:]]+[^;&|]+)*[[:space:]]+commit([[:space:]]|$)/) ? 1 : 0
      }
      print
    }'
}

cmd=$(printf '%s\n' "$cmd" | strip_heredocs 0) || screen_failed awk
# The first line of a command is never inside a heredoc body, so an empty
# result means awk did not do its job.
[ -n "$cmd" ] || screen_failed awk

# Evaluate each shell segment on its own so an unrelated `rm -f` later in a
# chained command cannot be mistaken for `git push -f`.
#
# The raw text is split on every separator, quoted or not. That alone loses the
# tail of `git commit -m "a; b" --amend` and of a continued line, so a second
# copy is screened too: continuations joined, comments dropped, and each quoted
# string that holds a space or separator replaced by Q (a trailer keeps its key
# and the option quoted with it, a single quoted word stays, because it may be an
# option or a refspec).
scan_quotes() {
  LC_ALL=C awk '
    function dq(i,    c) { # index of the double quote that closes the string
      while (i <= n) {
        c = substr(s, i, 1)
        if (c == "\\") i += 2
        else if (c == "\"") return i
        else if (substr(s, i, 2) == "$(") i = paren(i + 2) + 1
        else if (substr(s, i, 2) == "${") i = brace(i + 2) + 1
        else i++
      }
      return n + 1
    }
    function sq(i, esc,    c) { # same for a single quote; esc for ANSI-C strings
      while (i <= n) {
        c = substr(s, i, 1)
        if (esc && c == "\\") i += 2
        else if (c == "\047") return i
        else i++
      }
      return n + 1
    }
    # Index of the closing brace. bash pairs single quotes here even inside
    # double quotes; an unpaired one is an ordinary character in other shells.
    function brace(i,    c, j) {
      while (i <= n) {
        c = substr(s, i, 1)
        if (c == "\\") i += 2
        else if (c == "\"") i = dq(i + 1) + 1
        else if (c == "\047") { j = sq(i + 1, 0); i = (j > n) ? i + 1 : j + 1 }
        else if (substr(s, i, 2) == "$(") i = paren(i + 2) + 1
        else if (substr(s, i, 2) == "${") i = brace(i + 2) + 1
        else if (c == "}") return i
        else i++
      }
      return n + 1
    }
    # Index of the closing parenthesis. start is 1 where a # opens a comment.
    function paren(i,    c, start, dollar, ansi) {
      start = 1; dollar = 0
      while (i <= n) {
        c = substr(s, i, 1)
        if (c == "\\") {
          if (substr(s, i + 1, 1) != "\n") start = dollar = 0
          i += 2
          continue
        }
        if (c == "#" && start) {
          while (i <= n && substr(s, i, 1) != "\n") i++
          continue
        }
        start = index(" \t\n;&|(", c); ansi = dollar; dollar = (c == "$")
        if (c == "\"") i = dq(i + 1) + 1
        else if (c == "\047") i = sq(i + 1, ansi) + 1
        else if (substr(s, i, 2) == "${") { i = brace(i + 2) + 1; dollar = 0 }
        else if (c == "(") { i = paren(i + 1) + 1; start = 0 }
        else if (c == ")") return i
        else i++
      }
      return n + 1
    }
    function emit(x) { printf "%s", x; last = substr(x, length(x), 1) }
    { s = s $0 "\n" }
    END {
      n = length(s); last = "\n"
      for (i = 1; i <= n; i++) {
        c = substr(s, i, 1)
        if (c == "\\") {
          c = substr(s, ++i, 1)
          # quoted or escaped text never opens a comment or an ANSI-C string
          if (c != "\n") { emit(index(" \t;&|#\"\047", c) ? "Q" : "\\" c); last = "Q" }
        } else if (c == "#" && index(" \t\n;&|()", last)) {
          while (i < n && substr(s, i + 1, 1) != "\n") i++
        } else if (c == "\"" || c == "\047") {
          j = (c == "\"") ? dq(i + 1) : sq(i + 1, last == "$")
          q = substr(s, i + 1, j - i - 1); i = j
          if (tolower(q) ~ /^[[:space:]]*(--trailer=|--message=|-[a-z]*m)?(co-authored-by|generated-by|ai-assisted-by|assisted-by)[:=]/) {
            sub(/^[[:space:]]+/, "", q); sub(/[[:space:];&|].*/, "", q)
          } else if (q == "" || q ~ /[[:space:];&|]/) q = "Q"
          emit(q); last = "Q"
        } else emit(c)
      }
    }'
}
scanned=$(printf '%s\n' "$cmd" | scan_quotes) || screen_failed awk
# Shell keywords, `!` and `{` may precede a command. They are stripped only from
# the scanned copy, where a commit message line such as "if git push --force"
# is already blanked.
segments=$(printf '%s\n\001\n%s\n' "$cmd" "$scanned" | awk '
  $0 == "\001" { kw = 1; next }
  {
    m = split($0, part, /[;&|]/)
    for (k = 1; k <= m; k++) {
      if (kw) sub(/^([[:space:](]|(if|then|elif|else|while|until|do|[!{])[[:space:]])+/, "", part[k])
      # Every rule needs git, so other segments are not worth the subprocesses.
      bare = part[k]; gsub(/["\047]/, "", bare)
      if (bare ~ /git/ && !seen[part[k]]++) print part[k]
    }
  }') || screen_failed awk

screened=0
while IFS= read -r seg; do
  screened=1
  [ -n "$seg" ] || continue
  orig_seg="$seg"
  # Drop the global options that carry a value (`git -C <dir> push`, `git -c k=v
  # commit`) so the subcommand sits directly after `git`.
  seg=$(printf '%s' "$seg" | sed -E 's/(^|[[:space:]])-(C|c)[[:space:]]+[^[:space:]]+//g') || screen_failed sed
  # Strip whatever can legitimately precede a command: subshell/substitution
  # openers and leading whitespace. What remains must START with git, so a
  # mere mention of the command as an argument is not treated as running it.
  seg=$(printf '%s' "$seg" | sed -E 's/^[[:space:]]*(\$\(|\(|`)*[[:space:]]*//; s/[[:space:]]*(\)|`)+[[:space:]]*$//') || screen_failed sed
  # Quoting must not hide an argument: `git push origin '+main:main'` slipped the
  # refspec rule because the quote sat where a space was expected.
  seg=$(printf '%s' "$seg" | tr -d "'\"") || screen_failed tr
  # grep: 0 = match, 1 = no match, anything else = it could not run the test.
  has() { local rc=0; printf '%s' "$seg" | grep -Eq "$1" || rc=$?; [ "$rc" -le 1 ] || screen_failed grep; return "$rc"; }
  has_ci() { local rc=0; printf '%s' "$seg" | grep -Eiq "$1" || rc=$?; [ "$rc" -le 1 ] || screen_failed grep; return "$rc"; }
  git_sub() { # <subcommand> — true when the segment actually invokes it
    # A `NAME=value` prefix is still a git invocation: `GIT_DIR=.git git push
    # --force` ran unguarded before this alternative existed.
    #
    # `git` may also arrive by path: `/usr/bin/git push --force` matched nothing
    # while the token-shaped rule required `git` at the start of the segment.
    # The optional group must end in `/`, so `mygit` still does not match.
    # A leading `\` (`\git push --force`, the idiom for bypassing an alias) is
    # also allowed through the same branch. `$(which git) push --force` is still
    # NOT covered — the subshell stripper leaves `which git) push`, which is the
    # same class of hole as the `bash -c` wrapper disclosed in the header.
    #
    # Note: the PreToolUse `if:` condition in ~/.claude/settings.json is
    # `Bash(git *)`, so a path-prefixed invocation does not reach this hook at
    # all on that wiring — it falls through to the ordinary permission prompt
    # instead, because it misses the `Bash(git push:*)` allowlist too. This
    # branch keeps the guard correct wherever it does run.
    has "^(([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|env|command|nice|time)[[:space:]]+)*\\\\?([^[:space:]]*/)?git([[:space:]]+-[^[:space:]]+)*[[:space:]]+$1([[:space:]]|\$)"
  }

  if git_sub push; then
    # `-f` may arrive bundled: `git push -fu origin main` is a force-push that
    # a standalone-token match never saw.
    has '(^|[[:space:]])(--force|--force-with-lease|--force-if-includes)([=[:space:]]|$)|(^|[[:space:]])-[A-Za-z]*f[A-Za-z]*([=[:space:]]|$)' &&
      decide deny 'Force-push is off-limits (CORE.md: additive commits, no history rewrite). Push without --force, or have the user do it.'
    has '(^|[[:space:]])(--mirror|--prune)([=[:space:]]|$)' &&
      decide ask 'git push --mirror/--prune can delete remote refs.'
    has '(^|[[:space:]])(--delete|-d)([=[:space:]]|$)' &&
      decide ask 'This deletes a remote branch.'
    # A refspec may force without naming a destination: `git push origin +main`
    # is a force update, and requiring the trailing colon meant it matched
    # nothing here *and* satisfied the `Bash(git push:*)` allowlist, so it ran
    # with no prompt at all.
    #
    # The colon form is unambiguous and always checked. The bare form is not:
    # quotes are stripped above, so free text carried by an option — say
    # `-o merge_request.title="Draft: +1 fix"` — looks exactly like a `+ref`
    # argument and was being flagged. Skip the bare form when the segment
    # carries a free-text option, and rely on the colon form there. That trades
    # a contrived evasion (`git push -o x origin +main`) for not crying wolf on
    # ordinary pushes, which is the right way round for a guard that is only
    # useful if its prompts still mean something.
    free_text_opt='(^|[[:space:]])(-o|--push-option|-m|--message)([=[:space:]]|$)'
    has '[[:space:]]\+[^[:space:]]+:' &&
      decide ask 'A refspec starting with + is a forced update.'
    if ! has "$free_text_opt"; then
      has '[[:space:]]\+[^[:space:]]+' &&
        decide ask 'A refspec starting with + is a forced update.'
    fi
    # `git push origin :feature` deletes the remote branch and was matched by
    # nothing: the rule above only looked for a leading +.
    has '[[:space:]]:[^[:space:]]+' &&
      decide ask 'An empty source refspec (:branch) deletes a remote branch.'
  fi

  if git_sub commit; then
    has '(^|[[:space:]])--amend([=[:space:]]|$)' &&
      decide deny 'git commit --amend rewrites history (CORE.md: additive commits only).'
    if has_ci '(^|[[:space:]])--trailer([[:space:]]+|=)(co-authored-by|generated-by|ai-assisted-by|assisted-by)([:=[:space:]]|$)' \
      || has_ci '(^|[[:space:]])(-[A-Za-z]*m([[:space:]]*|=)|--message([[:space:]]+|=))(co-authored-by|generated-by|ai-assisted-by|assisted-by):'; then
      decide deny 'AI-attribution trailers (e.g. Co-Authored-By) are off-limits (CORE.md).'
    fi
    stripped_commit=$(printf '%s\n' "$raw_cmd" | strip_heredocs 1) || screen_failed awk
    commit_text=$(printf '%s\n' "$stripped_commit" | awk '{ gsub(/\\n/, "\n"); print }') || screen_failed awk
    rc=0
    printf '%s\n' "$commit_text" | grep -Eiq '^[[:space:]]*(co-authored-by|generated-by|ai-assisted-by|assisted-by):[[:space:]]*.+' || rc=$?
    [ "$rc" -le 1 ] || screen_failed grep
    [ "$rc" -eq 0 ] &&
      decide deny 'AI-attribution trailers (e.g. Co-Authored-By) are off-limits (CORE.md).'
  fi

  if git_sub reset && has '(^|[[:space:]])--hard([[:space:]]|$)'; then
    decide ask 'git reset --hard discards uncommitted work (CORE.md approval gate).'
  fi
  if git_sub clean && has '(^|[[:space:]])--force([[:space:]]|$)|(^|[[:space:]])-[A-Za-z]*f[A-Za-z]*([[:space:]]|$)'; then
    decide ask 'git clean -f permanently deletes untracked files (CORE.md approval gate).'
  fi
  if git_sub stash && has '(^|[[:space:]])stash([[:space:]]+-[^[:space:]]+)*[[:space:]]+(drop|clear)([[:space:]]|$)'; then
    decide ask 'git stash drop/clear permanently discards stashed changes (CORE.md approval gate).'
  fi
  if git_sub add && has '(^|[[:space:]])(-A|--all|\./?)([[:space:]]|$)'; then
    unquoted_orig=$(printf '%s' "$orig_seg" | tr -d "'\"") || screen_failed tr
    c_dir=$(printf '%s' "$unquoted_orig" | awk '
      {
        for (i = 1; i <= NF; i++) {
          if ($i == "-C" && i < NF) { val = $(i + 1); found = 1; i++ }
          else if (substr($i, 1, 2) == "-C" && length($i) > 2) { val = substr($i, 3); found = 1 }
        }
        if (found) print val
      }') || screen_failed awk
    is_home_add=0
    if [ -n "$c_dir" ]; then
      case "${c_dir%/}" in
        '~'|'$HOME'|'${HOME}'|"${HOME%/}") is_home_add=1 ;;
        '.') [ -n "$hook_cwd" ] && [ "${hook_cwd%/}" = "${HOME%/}" ] && is_home_add=1 ;;
      esac
    elif [ -n "$hook_cwd" ] && [ "${hook_cwd%/}" = "${HOME%/}" ]; then
      is_home_add=1
    fi
    [ "$is_home_add" -eq 1 ] &&
      decide ask 'git add -A/. from HOME risks staging unrelated files into a stray home repo (CORE.md approval gate).'
  fi
done <<EOF
$segments
EOF
# A here-document needs a writable temp directory. When the shell cannot create
# it the loop never runs, and reaching allow_pass would wave the command through.
[ "$screened" -eq 1 ] || screen_failed "the shell here-document"

allow_pass
