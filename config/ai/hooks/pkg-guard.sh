#!/usr/bin/env bash
# pkg-guard — PreToolUse(Bash) anti-slopsquatting hook.
#
# Coding agents occasionally hallucinate non-existent npm or PyPI package names
# (slopsquatting, arXiv 2406.10279). Prose rules in SKILL.md do not mechanically
# block `npm install <hallucinated>` or `pip install <hallucinated>`.
#
# Fast path: 99%+ of Bash calls contain no package-manager token and exit in
# <2ms without starting Python or touching the network.
# Install path: parses explicit package arguments, skips local paths/URLs and
# packages already declared in the current project's manifest, verifies the
# package exists in npm/PyPI, and checks release age (default >= 7 days).
#
# Confirmed 404 -> deny (fail-closed across all runtimes).
# Newly published (< PKG_GUARD_MIN_AGE_DAYS) or unreachable registry -> ask
# (Claude/AGY) or deny/block (Codex/Devin, which cannot prompt).
set -u

allow_pass() {
  if [ "${AI_HOOK_RUNTIME:-claude}" = agy ]; then
    printf '{"decision":"allow"}\n'
  fi
  if [ "${AI_HOOK_RUNTIME:-claude}" = devin ]; then
    printf 'pkg-guard:screened\n'
  fi
  exit 0
}

if ! payload=$(cat); then
  exit 0
fi
[ -n "$payload" ] || allow_pass

# Zero-overhead fast path: if the payload mentions no supported package manager,
# skip Python completely.
# `*npm*` also matches `pnpm`; keep each token disjoint for shellcheck SC2221/SC2222.
case "$payload" in
  *npm*|*bun*|*yarn*|*pip*|*uv*) ;;
  *) allow_pass ;;
esac

command -v python3 >/dev/null 2>&1 || allow_pass

exec python3 - "$payload" <<'PY'
import datetime
import json
import os
import re
import shlex
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

payload_raw = sys.argv[1]
runtime = os.environ.get("AI_HOOK_RUNTIME", "claude")

if runtime != "devin":
    if '"turn_id"' in payload_raw:
        runtime = "codex"
    elif '"toolCall"' in payload_raw:
        runtime = "agy"


def allow_pass():
    if runtime == "agy":
        print(json.dumps({"decision": "allow"}, separators=(",", ":")))
    elif runtime == "devin":
        print("pkg-guard:screened")
    sys.exit(0)


def decide(action: str, reason: str):
    if runtime == "agy":
        agy_dec = "force_ask" if action == "ask" else action
        print(json.dumps({"decision": agy_dec, "reason": reason}, separators=(",", ":")))
        sys.exit(0)
    if runtime == "devin":
        why = reason
        if action == "ask":
            why = f"{reason} (Devin cannot ask for confirmation, so this is blocked; run it yourself if intended.)"
        print(json.dumps({"decision": "block", "reason": why}, separators=(",", ":")))
        sys.exit(0)
    if action == "ask" and runtime == "codex":
        action = "deny"
        reason = f"{reason} (Codex cannot ask for confirmation, so this is blocked; run it yourself if intended.)"
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": action,
            "permissionDecisionReason": reason,
        }
    }, separators=(",", ":")))
    sys.exit(0)


try:
    payload = json.loads(payload_raw)
except ValueError:
    allow_pass()

if not isinstance(payload, dict):
    allow_pass()

tool_input = payload.get("tool_input") or {}
tool_call_args = (payload.get("toolCall") or {}).get("args") or {}
cmd = tool_input.get("command") or tool_call_args.get("CommandLine") or ""
cwd = payload.get("cwd") or ""
if not isinstance(cmd, str) or not cmd.strip():
    allow_pass()

# Quote-aware: matches quoted text and escapes first so a '#', '<<' or newline
# inside them is never read as syntax.
SHELL_TEXT = re.compile(
    r"""'[^']*'|"(?:\\.|[^"\\])*"
    |(?P<continuation>\\\r?\n)
    |\\.
    |(?P<comment>(?<![^\s;&|()])\#[^\n]*)
    |(?:(?<![^\s;&|()])\d+)?(?<!<)<<(?!<)(?P<dash>-?)[ \t]*(?P<word>(?:'[^'\n]*'|"[^"\n]*"|\\.|[^\s;&|<>()'"\\])+)
    |(?P<newline>\n)""",
    re.S | re.X,
)
SEPARATORS = re.compile(
    r"""'[^']*'|"(?:\\.|[^"\\])*"|\\.
    |(?P<end>\|\||&&|;+|(?<![<>])&(?!>)|\n|\$\(|<\(|`|\))
    |(?P<pipe>(?<!>)\|&?\s*)""",
    re.S | re.X,
)
REDIRECT = re.compile(r"^(\d*|&)(>>?\|?|<>|<{1,3})(.*)$", re.S)
SHELLS = {"sh", "bash", "rbash", "dash", "ash", "zsh", "ksh", "mksh", "csh", "tcsh", "fish"}
LEADERS = {"{", "(", "!", "if", "elif", "then", "else", "while", "until", "do", "time",
           "exec", "command", "builtin", "nohup", "env"}
# A heredoc body is skipped only when every command around it is one of these and
# every file written is a document. Anything else keeps the body checked.
PROSE_COMMANDS = {
    "cat", "tee", "git", "gh", "ai-ask", "jq", "grep", "rg", "head", "tail", "wc", "ls", "cd",
    "pwd", "mkdir", "echo", "printf", "npm", "pnpm", "yarn", "bun",
}
DOCUMENT = re.compile(r"(?:^/dev/null|(?<!CMakeLists)\.(?:md|markdown|txt|rst|adoc))$", re.I)
CAN_RUN_TEXT = re.compile(
    r"[!`]|[<>]\(|\$[({]|(?<![\w-])(?:eval|source|exec|coproc|trap|alias|apply|am|dlx|x)(?![\w-])|(?:^|[\s;&|(])\.\s"
)
STDIN_PATH = re.compile(r"^(?:-|/dev/stdin|/(?:dev|proc/self)/fd/\d+)$")
HERE = "\0"


def heredoc_body(command, start, word, dash):
    """Return (body, end offset), or None when the terminator is missing."""
    delim = re.sub(r"""['"\\]""", "", word)
    literal = delim != word
    pos, joined = start, False
    while pos < len(command):
        nl = command.find("\n", pos)
        end = len(command) if nl < 0 else nl
        line = command[pos:end].rstrip("\r")
        if not joined and (line.lstrip("\t") if dash else line) == delim:
            return command[start:pos], end
        joined = not literal and (len(line) - len(line.rstrip("\\"))) % 2 == 1
        pos = end + 1
    return None


def strip_noncommands(command):
    """Join continued lines, drop comments and lift heredoc bodies out.

    Returns (text, [(text with HERE at the heredoc, body, body can run code)]).
    """
    out, docs, pending, pos = [], [], [], 0
    for _ in range(len(command) + 1):
        m = SHELL_TEXT.search(command, pos)
        if not m:
            break
        out.append(command[pos:m.start()])
        pos = m.end()
        if m.group("continuation") or m.group("comment"):
            continue
        out.append(m.group(0))
        if m.group("word"):
            pending.append((len(out) - 1, m.group("word"), m.group("dash")))
        elif m.group("newline"):
            start = pos
            for index, word, dash in pending:
                found = heredoc_body(command, start, word, dash)
                if found:
                    # An unquoted delimiter lets the shell run substitutions in the body.
                    live = not re.search(r"""['"\\]""", word) and re.search(r"\$\(|`", found[0])
                    docs.append((index, found[0], bool(live)))
                    out[index] = " "
                    pos = found[1]
                    start = pos + 1
            pending = []
    out.append(command[pos:])
    return "".join(out), [
        ("".join(out[:index]) + HERE + "".join(out[index + 1:]), body, live)
        for index, body, live in docs
    ]


def pipelines(text):
    """Split into pipelines, each a list of stage strings."""
    text = re.sub(r"\$\([^()\0]*\)|`[^`\0]*`", "$_", text)
    text = re.sub(r">\(([^()\0]*)\)", r">(\1 ", text)
    result, last = [[]], 0
    for m in SEPARATORS.finditer(text):
        if m.group("end") or m.group("pipe"):
            result[-1].append(text[last:m.start()])
            last = m.end()
            if m.group("end"):
                result.append([])
    result[-1].append(text[last:])
    return result


def is_shell(word):
    word = word.strip("(){};")
    return bool(re.match(r"\$\{?SHELL\b", word)) or os.path.basename(word) in SHELLS


def command_words(stage):
    """Return (words, files written, files read on stdin) without wrappers."""
    # Give an attached redirect (cat>file) its own word.
    stage = re.sub(
        r"""('[^']*'|"(?:\\.|[^"\\])*"|\\.)|(?<=[^\s<>&\d])([<>])""",
        lambda m: m.group(1) or " " + m.group(2), stage.replace(HERE, " "), flags=re.S,
    )
    try:
        raw = shlex.split(stage)
    except ValueError:
        raw = stage.split()
    words, targets, inputs, k = [], [], [], 0
    while k < len(raw):
        m = REDIRECT.match(raw[k])
        if not m:
            words.append(raw[k])
            k += 1
            continue
        target = m.group(3) or (raw[k + 1] if k + 1 < len(raw) else "")
        k += 1 if m.group(3) else 2
        if ">" in m.group(2) and not target.startswith(("&", "(")):
            targets.append(target)
        elif m.group(2) == "<":
            inputs.append(target)
    while words:
        words[0] = words[0].lstrip("(")
        if not words[0] or words[0] in LEADERS or re.match(r"^[A-Za-z_]\w*=", words[0]):
            wrapper = words.pop(0)
            while wrapper in ("env", "command", "exec", "time") and words and words[0].startswith("-"):
                words.pop(0)
        elif os.path.basename(words[0]) in ("sudo", "doas"):
            k, login = 1, False
            while k < len(words) and words[k].startswith("-"):
                flag = words[k]
                k += 1
                login = login or flag in ("--login", "--shell") or bool(re.match(r"-[A-Za-z]*[is]", flag))
                if flag == "--":
                    break
                if re.match(r"^-[A-Za-z]*[ughpCDRrtTU]$", flag):
                    k += 1
            words = words[k:]
            if login and not words:
                words = ["sh"]
        else:
            break
    return words, targets, inputs


def shell_script(args):
    """What a shell started with these arguments runs: "-" for stdin, a path, or None."""
    k = 0
    while k < len(args) and args[k][:1] in ("-", "+") and args[k] not in ("-", "--"):
        flag = args[k]
        if not flag.startswith("--"):
            if "s" in flag:
                return "-"
            if "c" in flag:
                script = " ".join(args[k + 1:])
                nested = not script or re.search(r"\{\}|\beval\b|\bsource\b|/dev/stdin|/fd/0", script)
                return "-" if nested or any(map(is_shell, re.split(r"[\s;&|]+", script))) else None
        k += 2 if flag in ("--rcfile", "--init-file") or re.match(r"^[-+][A-Za-z]*[oO]$", flag) else 1
    if k < len(args) and args[k] == "--":
        k += 1
    return "-" if k >= len(args) or STDIN_PATH.match(args[k]) else args[k]


def runs(stage):
    """The file whose lines this stage runs as shell commands ("-" for stdin), or None."""
    if ">(" in stage:
        return "-" if any(map(is_shell, re.split(r"[\s()]+", stage))) else None
    words = command_words(stage)[0]
    if not words:
        return None
    head = os.path.basename(words[0])
    if head in ("source", "."):
        return ("-" if STDIN_PATH.match(words[1]) else words[1]) if words[1:] else None
    if head in ("git", "gh", "cat", "tee", "echo", "printf"):
        return None
    for k, word in enumerate(words):
        name = os.path.basename(word)
        if is_shell(word):
            return shell_script(words[k + 1:])
        if name in ("su", "runuser"):
            return None if any(re.match(r"^(-[A-Za-z]*c|--command)", w) for w in words[k + 1:]) else "-"
        if name == "ssh":
            k += 1
            while k < len(words) and words[k].startswith("-"):
                k += 2 if re.match(r"^-[A-Za-z]*[BbcDEeFIiJLlmOopQRSWw]$", words[k]) else 1
            remote = " ".join(words[k + 1:])
            if not remote.strip():
                return "-"
            return "-" if any(runs(s) == "-" for p in pipelines(remote) for s in p) else None
    return words[0]


def heredoc_use(text):
    """commands: a shell runs the body; data: plain prose; unknown: cannot tell."""
    split = pipelines(text)
    owner = next((stages for stages in split if any(HERE in s for s in stages)), None)
    if owner is None:
        return "unknown"
    first = next(n for n, s in enumerate(owner) if HERE in s)
    outer = re.search(r"([^;&|\n]*)<\([^()]*$", text.split(HERE)[0])  # bash <(cat <<X)
    if any(runs(s) == "-" for s in owner[first:]) or (outer and runs(outer.group(1)) == "-"):
        return "commands"
    written = [t for s in owner[first:] for t in command_words(s)[1]]
    written += [w for s in owner[first:] for w in command_words(s)[0][1:] if os.path.basename(command_words(s)[0][0]) == "tee"]
    names = {os.path.normpath(t) for t in written if not t.startswith("-")}
    stages = [s for p in split for s in p if s.replace(HERE, "").strip()]
    parsed = [command_words(s) for s in stages]
    for stage, (_, _, inputs) in zip(stages, parsed):
        script = runs(stage)
        if script and names & {os.path.normpath(f) for f in (inputs if script == "-" else [script])}:
            return "commands"
    files = [t for _, targets, _ in parsed for t in targets if not t.startswith("&")]
    files += [a for words, _, _ in parsed if words[:1] == ["tee"] for a in words[1:] if not a.startswith("-")]
    if (
        all(words and words[0] in PROSE_COMMANDS for words, _, _ in parsed)
        # a package manager may stand beside the heredoc, not read it (bun - runs it)
        and not any(command_words(s)[0][:1] in (["npm"], ["pnpm"], ["yarn"], ["bun"]) for s in owner)
        and all(map(DOCUMENT.search, files))
        and not CAN_RUN_TEXT.search(text)
        and not any(map(is_shell, re.split(r"[\s;&|='\"]+", text)))
    ):
        return "data"
    return "unknown"


def lex(command, whitespace, commenters):
    lexer = shlex.shlex(command, posix=True, punctuation_chars=";&|\n")
    lexer.whitespace_split = True
    lexer.whitespace = whitespace
    lexer.commenters = commenters
    segments = [[]]
    for tok in lexer:
        if tok and not tok.strip(";&|\n"):
            segments.append([])
        else:
            segments[-1].append(tok)
    return [seg for seg in segments if seg]


def lex_lines(command):
    # Unclosed quotes or heredoc syntax: fall back to line splitting.
    lines = (line.strip() for line in command.splitlines())
    return [line.split() for line in lines if line and not line.startswith("#")]


# Split command text into simple command segments on unquoted shell separators.
def split_segments(command: str):
    command, docs = strip_noncommands(command)
    try:
        segments = lex(command, " \t\r", "")  # newline separates commands
    except ValueError:
        segments = lex_lines(command)
    for text, body, live in docs:
        use = heredoc_use(text)
        if live and use != "commands":  # the shell runs these whatever the body is for
            for m in re.finditer(r"\$\(([^()]*)\)|`([^`]*)`", body):
                segments += split_segments(m.group(1) or m.group(2) or "")
            use = "unknown"
        if use == "commands":
            segments += split_segments(body)
        elif use == "unknown":
            # Probably prose: only an explicit ; & | starts a command in it.
            try:
                segments += lex("_ " + body, " \t\r\n", "#")
            except ValueError:
                segments += lex_lines(body)
    return segments


NPM_VALUE_FLAGS = {
    "--prefix", "--cwd", "-C", "--filter", "-F", "--registry", "--cache",
    "--store-dir", "--workspace", "-w", "--tag", "--userconfig", "--dir",
}
PYPI_VALUE_FLAGS = {
    "-r", "--requirement", "-c", "--constraint", "-e", "--editable",
    "-t", "--target", "-i", "--index-url", "--extra-index-url", "-f",
    "--find-links", "--python", "-p", "--group", "--directory", "--project",
    "--from", "--with", "--index", "--default-index", "--cache-dir",
}
NON_REGISTRY_PREFIXES = (
    ".", "/", "~", "file:", "link:", "workspace:", "portal:", "patch:",
    "git+", "http://", "https://", "ssh://", "github:", "gitlab:", "bitbucket:",
)
NON_REGISTRY_SUFFIXES = (".tgz", ".tar.gz", ".tar.bz2", ".whl", ".zip")


def is_registry_candidate(arg: str) -> bool:
    if not arg or arg.startswith("-"):
        return False
    if any(ch in arg for ch in ("$", "`", "*", "?", "{", "}")):
        return False
    lower = arg.lower()
    if lower.startswith(NON_REGISTRY_PREFIXES) or lower.endswith(NON_REGISTRY_SUFFIXES):
        return False
    return True


NPM_NAME = re.compile(r"^(@[a-z0-9-~][a-z0-9-._~]*/)?[a-z0-9-~][a-z0-9-._~]*$", re.I)


def normalize_npm_name(spec: str) -> str:
    # Scoped: @scope/pkg@1.2.3 -> @scope/pkg; Unscoped: pkg@1.2.3 -> pkg
    if spec.startswith("@"):
        parts = spec[1:].split("@", 1)
        return "@" + parts[0]
    return spec.split("@", 1)[0]


def npm_lookup_name(spec: str, exe: str) -> str:
    """alias@npm:target installs target; name@npm:<version> installs name."""
    alias, sep, target = spec.partition("@npm:")
    if not sep:
        return normalize_npm_name(spec)
    # lazy: Yarn Berry reads any bare word as a tag, Yarn 1 as a package; only
    # the usual tags count as tags here. Read the Yarn version if that bites.
    is_version = re.match(r"^(?:[\^~<>=*]|v?\d+(?:$|[.\s-]))", target) or (
        exe == "yarn" and target in ("latest", "next", "beta", "alpha", "canary", "rc", "stable", "experimental")
    )
    name = normalize_npm_name(target)
    return normalize_npm_name(alias) if is_version or not NPM_NAME.match(name) else name


def normalize_pypi_name(spec: str) -> str:
    # Strip extras and PEP 508 version/marker clauses.
    name = re.split(r"[\s\[=<>!~;@]", spec, maxsplit=1)[0]
    return re.sub(r"[-_.]+", "-", name).lower()


def extract_packages(segments):
    found = []  # list of (ecosystem, pkg_name)
    for seg in segments:
        # Strip leading VAR=val assignments and wrappers like sudo/env/command.
        i = 0
        while i < len(seg):
            tok = seg[i].lstrip("$(`")  # grouping may be glued on: (sudo npm install x)
            if not tok:
                i += 1
            elif re.match(r"^[A-Za-z_][A-Za-z0-9_]*=.*", tok):
                i += 1
            elif tok in ("sudo", "env", "command", "nohup", "{", "!", "if", "elif", "then", "else", "do", "while", "until", "time"):
                i += 1
                while i < len(seg) and seg[i].startswith("-"):
                    i += 1
            else:
                break
        tokens = seg[i:]
        if not tokens:
            continue
        # (cd app && npm install x): the grouping is not part of the name
        tokens = [tokens[0].lstrip("$(`"), *filter(None, (t.rstrip(")`") for t in tokens[1:]))]
        if len(tokens) < 2:
            continue
        exe = os.path.basename(tokens[0])

        ecosystem = None
        rest = []
        value_flags = set()

        if exe in ("npm", "pnpm", "bun", "yarn"):
            # pnpm's -w is the boolean --workspace-root; npm's -w takes a workspace.
            npm_flags = NPM_VALUE_FLAGS - {"-w"} if exe == "pnpm" else NPM_VALUE_FLAGS
            # Skip global flags before subcommand (e.g. npm --prefix app i foo).
            j = 1
            while j < len(tokens) and tokens[j].startswith("-"):
                if tokens[j] in npm_flags:
                    j += 2
                else:
                    j += 1
            if j < len(tokens):
                sub = tokens[j]
                if (exe == "yarn" and sub == "add") or (
                    exe in ("npm", "pnpm", "bun") and sub in ("i", "install", "add")
                ):
                    ecosystem = "npm"
                    rest = tokens[j + 1 :]
                    value_flags = npm_flags
        elif exe in ("pip", "pip3"):
            if len(tokens) >= 2 and tokens[1] == "install":
                ecosystem = "pypi"
                rest = tokens[2:]
                value_flags = PYPI_VALUE_FLAGS
        elif exe in ("python", "python3") and len(tokens) >= 4 and tokens[1] == "-m" and tokens[2] == "pip" and tokens[3] == "install":
            ecosystem = "pypi"
            rest = tokens[4:]
            value_flags = PYPI_VALUE_FLAGS
        elif exe == "uv":
            if len(tokens) >= 2 and tokens[1] == "add":
                ecosystem = "pypi"
                rest = tokens[2:]
                value_flags = PYPI_VALUE_FLAGS
            elif len(tokens) >= 3 and tokens[1] in ("pip", "tool") and tokens[2] == "install":
                ecosystem = "pypi"
                rest = tokens[3:]
                value_flags = PYPI_VALUE_FLAGS
        elif exe == "pipx" and len(tokens) >= 2 and tokens[1] == "install":
            ecosystem = "pypi"
            rest = tokens[2:]
            value_flags = PYPI_VALUE_FLAGS

        if not ecosystem or not rest:
            continue

        k = 0
        while k < len(rest):
            tok = rest[k]
            redirect = re.match(r"^\d*(?:>>?|<{1,3})(.*)$", tok, re.S)
            if redirect:
                k += 1 if redirect.group(1) else 2
                continue
            if tok == "--":
                k += 1
                continue
            if tok.startswith("-"):
                if "=" not in tok and tok in value_flags:
                    k += 2
                else:
                    k += 1
                continue
            if is_registry_candidate(tok):
                if ecosystem == "npm":
                    name = npm_lookup_name(tok, exe)
                    if NPM_NAME.match(name):
                        found.append(("npm", name))
                else:
                    name = normalize_pypi_name(tok)
                    if re.match(r"^[a-z0-9][a-z0-9-]*$", name):
                        found.append(("pypi", name))
            k += 1
    # Deduplicate preserving order
    seen = set()
    unique = []
    for item in found:
        if item not in seen:
            seen.add(item)
            unique.append(item)
    return unique


def declared_in_manifest(ecosystem: str, pkg: str, start_dir: str) -> bool:
    if not start_dir or not os.path.isdir(start_dir):
        return False
    cur = Path(start_dir).resolve()
    for parent in [cur, *cur.parents]:
        if ecosystem == "npm":
            pj = parent / "package.json"
            if pj.is_file():
                try:
                    data = json.loads(pj.read_text(encoding="utf-8"))
                    for section in ("dependencies", "devDependencies", "optionalDependencies", "peerDependencies"):
                        deps = data.get(section)
                        if not isinstance(deps, dict):
                            continue
                        if pkg in deps or any(
                            isinstance(v, str) and v.startswith("npm:") and normalize_npm_name(v[4:]) == pkg
                            for v in deps.values()
                        ):
                            return True
                except (OSError, ValueError):
                    pass
                return False
        else:
            pp = parent / "pyproject.toml"
            if pp.is_file():
                try:
                    txt = pp.read_text(encoding="utf-8").lower()
                    if re.search(rf'["\']{re.escape(pkg)}(?:\[[^\]]*\])?(?:[\s=<>!~;]|["\'])', txt):
                        return True
                except OSError:
                    pass
                return False
        if (parent / ".git").exists():
            break
    return False


packages = extract_packages(split_segments(cmd))
if not packages:
    allow_pass()

npm_registry = os.environ.get("PKG_GUARD_NPM_REGISTRY", "https://registry.npmjs.org").rstrip("/")
pypi_registry = os.environ.get("PKG_GUARD_PYPI_REGISTRY", "https://pypi.org/pypi").rstrip("/")
try:
    min_age_days = int(os.environ.get("PKG_GUARD_MIN_AGE_DAYS", "7"))
except ValueError:
    min_age_days = 7
try:
    timeout_s = float(os.environ.get("PKG_GUARD_TIMEOUT", "4"))
except ValueError:
    timeout_s = 4.0
offline_policy = os.environ.get("PKG_GUARD_OFFLINE", "ask")

today_override = os.environ.get("PKG_GUARD_TODAY", "").strip()
if today_override:
    now = datetime.datetime.fromisoformat(today_override).replace(tzinfo=datetime.timezone.utc)
else:
    now = datetime.datetime.now(datetime.timezone.utc)


def parse_iso_utc(raw: str):
    if not raw or not isinstance(raw, str):
        return None
    try:
        dt = datetime.datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=datetime.timezone.utc)
        return dt
    except ValueError:
        return None


# Shared by all lookups so the answer arrives inside the 10s hook timeout.
deadline = time.monotonic() + 8


def request_json(url: str, timeout: float):
    req = urllib.request.Request(url, headers={"User-Agent": "dotfiles-pkg-guard/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return 200, json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        return exc.code, None
    except Exception as exc:
        return None, str(exc)


def fetch_json(url: str):
    left = deadline - time.monotonic()
    result = [(None, "time budget exhausted")]
    if left > 0:
        # urlopen's timeout is per address and per read, so only a joined thread
        # bounds the total. A daemon thread does not delay exit.
        def work():
            result[0] = request_json(url, min(timeout_s, left))

        worker = threading.Thread(target=work, daemon=True)
        worker.start()
        worker.join(left)
    return result[0]


def check_package(ecosystem: str, pkg: str):
    if ecosystem == "npm":
        encoded = urllib.parse.quote(pkg, safe="@/")
        if pkg.startswith("@"):
            encoded = pkg.replace("/", "%2F")
        url = f"{npm_registry}/{encoded}"
    else:
        url = f"{pypi_registry}/{urllib.parse.quote(pkg, safe='')}/json"

    status, data = fetch_json(url)
    if status == 404:
        return ("deny", f"pkg-guard: {ecosystem} package '{pkg}' does not exist in registry (HTTP 404) — possible hallucinated/slopsquatted name.")
    if status != 200 or not isinstance(data, dict):
        if offline_policy == "allow":
            return None
        return ("ask", f"pkg-guard: could not verify {ecosystem} package '{pkg}' against registry (status={status or 'network error'}). Confirm exact name before installing.")

    if min_age_days <= 0:
        return None

    created = None
    if ecosystem == "npm":
        times = data.get("time")
        if isinstance(times, dict):
            created = parse_iso_utc(times.get("created"))
            if created is None:
                parsed = [parse_iso_utc(v) for k, v in times.items() if k != "modified"]
                parsed = [d for d in parsed if d is not None]
                if parsed:
                    created = min(parsed)
    else:
        dates = []
        releases = data.get("releases")
        if isinstance(releases, dict):
            for files in releases.values():
                if isinstance(files, list):
                    for item in files:
                        if isinstance(item, dict):
                            dt = parse_iso_utc(item.get("upload_time_iso_8601") or item.get("upload_time"))
                            if dt:
                                dates.append(dt)
        if not dates:
            for item in (data.get("urls") or []):
                if isinstance(item, dict):
                    dt = parse_iso_utc(item.get("upload_time_iso_8601") or item.get("upload_time"))
                    if dt:
                        dates.append(dt)
        if dates:
            created = min(dates)

    if created is not None:
        age_days = (now - created).total_seconds() / 86400.0
        if age_days < min_age_days:
            shown = max(0, int(age_days))
            return (
                "ask",
                f"pkg-guard: {ecosystem} package '{pkg}' was first published {shown}d ago (< {min_age_days}d threshold; slopsquatting risk). Confirm publisher and repo before installing.",
            )
    return None


ask_reason = None
for ecosystem, pkg in packages:
    if declared_in_manifest(ecosystem, pkg, cwd):
        continue
    verdict = check_package(ecosystem, pkg)
    if verdict is None:
        continue
    action, reason = verdict
    if action == "deny":
        decide("deny", reason)
    if ask_reason is None:
        ask_reason = reason

if ask_reason is not None:
    decide("ask", ask_reason)

allow_pass()
PY
