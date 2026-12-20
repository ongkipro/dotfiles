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

# Split command text into simple command segments on unquoted shell separators.
def split_segments(command: str):
    lexer = shlex.shlex(command, posix=True, punctuation_chars=";&|\n")
    lexer.whitespace_split = True
    lexer.commenters = "#"
    segments = []
    cur = []
    try:
        for tok in lexer:
            if tok in (";", "&&", "||", "|", "&", "\n"):
                if cur:
                    segments.append(cur)
                    cur = []
            else:
                cur.append(tok)
        if cur:
            segments.append(cur)
    except ValueError:
        # Unclosed quotes or heredoc syntax: fall back to line splitting.
        for line in command.splitlines():
            line = line.strip()
            if line and not line.startswith("#"):
                segments.append(line.split())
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


def normalize_npm_name(spec: str) -> str:
    # Scoped: @scope/pkg@1.2.3 -> @scope/pkg; Unscoped: pkg@1.2.3 -> pkg
    if spec.startswith("@"):
        parts = spec[1:].split("@", 1)
        return "@" + parts[0]
    return spec.split("@", 1)[0]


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
            tok = seg[i]
            if re.match(r"^[A-Za-z_][A-Za-z0-9_]*=.*", tok):
                i += 1
            elif tok in ("sudo", "env", "command", "nohup"):
                i += 1
                while i < len(seg) and seg[i].startswith("-"):
                    i += 1
            else:
                break
        tokens = seg[i:]
        if len(tokens) < 2:
            continue
        exe = os.path.basename(tokens[0])

        ecosystem = None
        rest = []
        value_flags = set()

        if exe in ("npm", "pnpm", "bun", "yarn"):
            # Skip global flags before subcommand (e.g. npm --prefix app i foo).
            j = 1
            while j < len(tokens) and tokens[j].startswith("-"):
                if tokens[j] in NPM_VALUE_FLAGS:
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
                    value_flags = NPM_VALUE_FLAGS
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
                    name = normalize_npm_name(tok)
                    if re.match(r"^(@[a-z0-9-~][a-z0-9-._~]*/)?[a-z0-9-~][a-z0-9-._~]*$", name, re.I):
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
                        if isinstance(data.get(section), dict) and pkg in data[section]:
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


def fetch_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "dotfiles-pkg-guard/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp:
            return 200, json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        return exc.code, None
    except Exception as exc:
        return None, str(exc)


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
