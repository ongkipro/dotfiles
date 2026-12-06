#!/usr/bin/env bash
# Regression check for git-guard.sh. Run it after touching the guard:
#   ./config/ai/hooks/git-guard.test.sh
# Exits non-zero on the first behaviour change. Needs jq.
set -u

guard="$(cd "$(dirname "$0")" && pwd)/git-guard.sh"
[ -x "$guard" ] || { echo "not executable: $guard" >&2; exit 2; }

# <expected decision><TAB><command>. "allow" means the guard stays silent.
# No comments inside the block below — the parser reads every line as a case.
#
# Keep variant spellings alongside canonical ones. Five bypasses reached
# production precisely because every case here was canonical: short-flag
# bundling (-fu), an empty source refspec (:branch), quoting, and a NAME=value
# prefix each evaded a token-shaped match while the suite stayed green.
cases=$(cat <<'CASES'
allow	git push
allow	git push origin main
allow	git -C /tmp push
allow	git commit -m "no amend"
allow	git log --oneline
allow	ls -f /tmp
allow	git push -u origin main
allow	git push origin main:main
allow	git push --follow-tags
deny	git push --force
deny	git push origin main --force-with-lease
deny	git push -f origin main
deny	git -C /tmp push --force
deny	git -c user.name=x commit --amend
deny	git commit --amend -m fix
deny	cd /tmp && git push --force
deny	(git push --force)
deny	git push -fu origin main
deny	git push -qf origin main
deny	GIT_DIR=.git git push --force
deny	FOO=1 git commit --amend
ask	git push origin :feature
ask	git push origin '+main:main'
ask	git push origin --delete feature
ask	git push origin +main:main
ask	git push --mirror
ask	git push origin +main
ask	git push origin +refs/heads/main
deny	/usr/bin/git push --force
deny	/usr/bin/git commit --amend
deny	./git push -f origin main
deny	\git push --force
deny	\git commit --amend
deny	GIT_DIR=.git /usr/bin/git push --force
allow	/usr/bin/git push origin main
allow	mygit push --force
allow	git push -o ci.variable=X=+1 origin main
allow	git push -o merge_request.title=Draft: +1 fix origin main
allow	git push origin main -o skip +ci
allow	git push origin main -m Bump version +1
allow	git push origin release/1.0+build.5
allow	git push git+ssh://host/repo main
ask	git push -o some.opt=x origin +main:main
CASES
)

# A mention is not an invocation: none of these may trip the guard.
mentions=$(cat <<'CASES'
allow	echo git push --force
allow	grep -n "git commit --amend" notes.md
allow	git commit -m "mentions git push --force in the message"
allow	git push origin main && rm -f /tmp/x
CASES
)

pass=0 fail=0
while IFS="$(printf '\t')" read -r want cmd; do
  [ -n "${want:-}" ] || continue
  out=$(printf '%s' "$cmd" | jq -Rc '{tool_name:"Bash",tool_input:{command:.}}' | "$guard" 2>/dev/null)
  if [ -n "$out" ]; then
    got=$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision')
  else
    got=allow
  fi
  if [ "$got" = "$want" ]; then
    pass=$((pass + 1))
  else
    fail=$((fail + 1))
    printf 'FAIL  want=%-6s got=%-6s  %s\n' "$want" "$got" "$cmd" >&2
  fi
done <<EOF
$cases
$mentions
EOF

# Codex cannot "ask" (an ask fails the hook and the command runs), so under
# AI_HOOK_RUNTIME=codex every "ask" must become "deny" (TASK-106).
for cmd in 'git push --mirror' 'git push origin :old' 'git push origin +main'; do
  got=$(printf '%s' "$cmd" | jq -Rc '{tool_name:"Bash",tool_input:{command:.}}' | AI_HOOK_RUNTIME=codex "$guard" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecision')
  if [ "$got" = deny ]; then pass=$((pass + 1)); else fail=$((fail + 1)); printf 'FAIL  codex mode want=deny got=%s  %s\n' "$got" "$cmd" >&2; fi
done
got=$(printf '%s' 'git push --force' | jq -Rc '{tool_name:"Bash",tool_input:{command:.}}' | AI_HOOK_RUNTIME=codex "$guard" | jq -r '.hookSpecificOutput.permissionDecision')
[ "$got" = deny ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  codex mode force-push not denied" >&2; }
got=$(printf '%s' 'git push --mirror' | jq -Rc '{turn_id:"t1",tool_name:"Bash",tool_input:{command:.}}' | "$guard" | jq -r '.hookSpecificOutput.permissionDecision')
[ "$got" = deny ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  a Codex payload without AI_HOOK_RUNTIME still asked" >&2; }
# Unparseable payload (no jq, no python3) under Codex must deny, not ask.
NOPARSE="$(mktemp -d)"; ln -s "$(command -v cat)" "$NOPARSE/cat"
got=$(printf '%s' '{"turn_id":"x","tool_name":"Bash","tool_input":{"command":"git push --mirror"}}' | env PATH="$NOPARSE" /bin/bash "$guard" | jq -r '.hookSpecificOutput.permissionDecision'); rm -rf "$NOPARSE"
[ "$got" = deny ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  unparseable Codex payload got $got" >&2; }
out=$(printf '%s' 'git status' | jq -Rc '{tool_name:"Bash",tool_input:{command:.}}' | AI_HOOK_RUNTIME=codex "$guard")
[ -z "$out" ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  codex mode spoke on a safe command" >&2; }

# Antigravity (agy) uses toolCall.args.CommandLine on stdin and requires top-level
# {"decision": "allow"|"deny"|"force_ask"} JSON on every exit path.
for cmd in 'git status' 'git push origin main'; do
  got=$(printf '%s' "$cmd" | jq -Rc '{hookEventName:"PreToolUse",toolCall:{name:"run_command",args:{CommandLine:.}}}' | AI_HOOK_RUNTIME=agy "$guard" | jq -r '.decision')
  [ "$got" = allow ] && pass=$((pass + 1)) || { fail=$((fail + 1)); printf 'FAIL  agy safe want=allow got=%s  %s\n' "$got" "$cmd" >&2; }
done
for cmd in 'git push --force' 'git commit --amend'; do
  got=$(printf '%s' "$cmd" | jq -Rc '{hookEventName:"PreToolUse",toolCall:{name:"run_command",args:{CommandLine:.}}}' | AI_HOOK_RUNTIME=agy "$guard" | jq -r '.decision')
  [ "$got" = deny ] && pass=$((pass + 1)) || { fail=$((fail + 1)); printf 'FAIL  agy deny want=deny got=%s  %s\n' "$got" "$cmd" >&2; }
done
for cmd in 'git push --mirror' 'git push origin :old' 'git push origin +main'; do
  got=$(printf '%s' "$cmd" | jq -Rc '{hookEventName:"PreToolUse",toolCall:{name:"run_command",args:{CommandLine:.}}}' | AI_HOOK_RUNTIME=agy "$guard" | jq -r '.decision')
  [ "$got" = force_ask ] && pass=$((pass + 1)) || { fail=$((fail + 1)); printf 'FAIL  agy ask want=force_ask got=%s  %s\n' "$got" "$cmd" >&2; }
done
# Auto-detect agy from toolCall payload even when AI_HOOK_RUNTIME is unset.
got=$(printf '%s' 'git push --mirror' | jq -Rc '{hookEventName:"PreToolUse",toolCall:{name:"run_command",args:{CommandLine:.}}}' | "$guard" | jq -r '.decision')
[ "$got" = force_ask ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  agy payload without AI_HOOK_RUNTIME got $got" >&2; }
got=$(printf '%s' 'git status' | jq -Rc '{hookEventName:"PreToolUse",toolCall:{name:"run_command",args:{CommandLine:.}}}' | "$guard" | jq -r '.decision')
[ "$got" = allow ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  agy safe payload without AI_HOOK_RUNTIME got $got" >&2; }
# Empty payload under AI_HOOK_RUNTIME=agy must still emit allow JSON (empty stdout fails protojson).
got=$(printf '' | AI_HOOK_RUNTIME=agy "$guard" | jq -r '.decision')
[ "$got" = allow ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  empty agy payload got $got" >&2; }
# Unparseable payload (no jq, no python3) under agy must force_ask, not fail open or emit Claude shape.
NOPARSE="$(mktemp -d)"; ln -s "$(command -v cat)" "$NOPARSE/cat"
got=$(printf '%s' '{"hookEventName":"PreToolUse","toolCall":{"name":"run_command","args":{"CommandLine":"git push --force"}}}' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=agy /bin/bash "$guard" | jq -r '.decision'); rm -rf "$NOPARSE"
[ "$got" = force_ask ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  unparseable agy payload got $got" >&2; }

# Devin CLI (TASK-225) sends tool_name "exec" with tool_input.command and reads a
# top-level {"decision":"block"}. It cannot ask, so deny and ask both block; a
# safe command stays silent.
devin_payload() { printf '%s' "$1" | jq -Rc '{hook_event_name:"PreToolUse",tool_name:"exec",tool_input:{command:.},session_id:"s",prompt_id:"p"}'; }
for cmd in 'git push --force' 'git commit --amend -m x' 'git push origin :feature' "git push origin '+main:main'"; do
  out=$(devin_payload "$cmd" | AI_HOOK_RUNTIME=devin "$guard")
  got=$(printf '%s' "$out" | jq -r '.decision')
  case "$out" in *hookSpecificOutput*) got="claude-shape" ;; esac
  [ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); printf 'FAIL  devin want=block got=%s  %s\n' "$got" "$cmd" >&2; }
done
for cmd in 'git status' 'git push origin main' 'echo git push --force'; do
  out=$(devin_payload "$cmd" | AI_HOOK_RUNTIME=devin "$guard")
  [ "$out" = git-guard:screened ] && pass=$((pass + 1)) || { fail=$((fail + 1)); printf 'FAIL  devin safe command did not report screening: %s\n' "$cmd" >&2; }
done
got=$(printf '%s' '{"hook_event_name":"PreToolUse","tool_name":"exec","tool_input":{"command":"git push --force"},"session_id":"turn_id","prompt_id":"toolCall"}' | AI_HOOK_RUNTIME=devin "$guard" | jq -r '.decision')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  a marker string in the command misrouted the devin decision: $got" >&2; }
# No cat at all: the payload cannot be read, so the guard must not stay silent.
got=$(printf '' | AI_HOOK_RUNTIME=devin "$guard" | jq -r '.decision')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  empty devin payload got $got" >&2; }
EMPTYBIN="$(mktemp -d)" || { echo "cannot create a fixture directory" >&2; exit 2; }
got=$(devin_payload 'git push --force' | env PATH="$EMPTYBIN" AI_HOOK_RUNTIME=devin /bin/bash "$guard" 2>/dev/null | jq -r '.decision')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  unreadable stdin under devin got $got" >&2; }
NOPARSE="$(mktemp -d)" || { echo "cannot create a fixture directory" >&2; exit 2; }
ln -s "$(command -v cat)" "$NOPARSE/cat"
got=$(devin_payload 'git push --force' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=devin /bin/bash "$guard" | jq -r '.decision')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  unparseable devin payload got $got" >&2; }
# cat and a JSON reader but no awk: the command cannot be screened, so block.
ln -s "$(command -v python3)" "$NOPARSE/python3"
got=$(devin_payload 'git status' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=devin /bin/bash "$guard" 2>/dev/null | jq -r 'if .decision == "block" and (.reason | test("git-guard (cannot|could not) screen")) then "block" else . end')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  devin without awk got $got" >&2; }
# awk present but failing at run time.
for t in sed grep tr; do ln -s "$(command -v "$t")" "$NOPARSE/$t"; done
printf '#!/bin/sh\nexit 1\n' > "$NOPARSE/awk"; chmod +x "$NOPARSE/awk"
got=$(devin_payload 'git status' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=devin /bin/bash "$guard" 2>/dev/null | jq -r 'if .decision == "block" and (.reason | test("git-guard (cannot|could not) screen")) then "block" else . end')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  devin with a failing awk got $got" >&2; }
# grep present but failing at run time (status 2 is an error, not "no match").
ln -sf "$(command -v awk)" "$NOPARSE/awk"
printf '#!/bin/sh\nexit 2\n' > "$NOPARSE/grep.tmp"; chmod +x "$NOPARSE/grep.tmp"; mv -f "$NOPARSE/grep.tmp" "$NOPARSE/grep"
got=$(devin_payload 'git status' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=devin /bin/bash "$guard" 2>/dev/null | jq -r 'if .decision == "block" and (.reason | test("git-guard (cannot|could not) screen")) then "block" else . end')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  devin with a failing grep got $got" >&2; }
# grep that always answers "no match".
printf '#!/bin/sh\nexit 1\n' > "$NOPARSE/grep.tmp"; chmod +x "$NOPARSE/grep.tmp"; mv -f "$NOPARSE/grep.tmp" "$NOPARSE/grep"
got=$(devin_payload 'git status' | env PATH="$NOPARSE" AI_HOOK_RUNTIME=devin /bin/bash "$guard" 2>/dev/null | jq -r 'if .decision == "block" and (.reason | test("git-guard (cannot|could not) screen")) then "block" else . end')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  devin with a grep that never matches got $got" >&2; }
rm -rf "$EMPTYBIN" "$NOPARSE"
# Not covered: a here-document that cannot be created. bash falls back from
# TMPDIR to /tmp, so the failure needs every temp directory to be unwritable.
got=$(printf '%s' '{"hook_event_name":"PreToolUse","tool_name":"exec","tool_input":{}}' | AI_HOOK_RUNTIME=devin "$guard" | jq -r '.decision')
[ "$got" = block ] && pass=$((pass + 1)) || { fail=$((fail + 1)); echo "FAIL  devin payload without a command got $got" >&2; }

printf 'git-guard: %d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
