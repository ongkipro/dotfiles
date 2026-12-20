#!/usr/bin/env bash
# Offline regression test for config/ai/hooks/pkg-guard.sh (PreToolUse anti-slopsquatting).
# Spins up a localhost mock npm+PyPI HTTP registry so zero live network calls occur.
set -uo pipefail

DOT="$(cd "$(dirname "$0")/../../.." && pwd)"
HOOK="$DOT/config/ai/hooks/pkg-guard.sh"
[ -x "$HOOK" ] || { echo "FAIL: not executable: $HOOK" >&2; exit 2; }

TMP="$(mktemp -d)"
SERVER_PID=""
cleanup() {
  [ -n "$SERVER_PID" ] && kill "$SERVER_PID" 2>/dev/null || true
  rm -rf "$TMP"
}
trap cleanup EXIT

# Start a tiny deterministic local mock npm + PyPI server on an ephemeral port.
python3 - "$TMP/port" <<'PY' &
import http.server, json, socketserver, sys

NPM_PKGS = {
    "zod": {"time": {"created": "2020-03-07T00:00:00.000Z"}},
    "@scope/established": {"time": {"created": "2024-01-10T00:00:00.000Z"}},
    "brand-new-squat": {"time": {"created": "2026-12-19T00:00:00.000Z"}},
}
PYPI_PKGS = {
    "requests": {"releases": {"2.31.0": [{"upload_time_iso_8601": "2023-05-22T00:00:00Z"}]}},
    "fresh-py-squat": {"releases": {"0.0.1": [{"upload_time_iso_8601": "2026-12-20T00:00:00Z"}]}},
}

class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args): pass
    def do_GET(self):
        if self.path.startswith("/npm/"):
            name = self.path[len("/npm/"):].replace("%2F", "/").replace("%2f", "/")
            data = NPM_PKGS.get(name)
        elif self.path.startswith("/pypi/") and self.path.endswith("/json"):
            name = self.path[len("/pypi/"):-len("/json")]
            data = PYPI_PKGS.get(name)
        else:
            data = None
        if data is None:
            self.send_response(404)
            self.end_headers()
            return
        body = json.dumps(data).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

with socketserver.TCPServer(("127.0.0.1", 0), Handler) as httpd:
    port = httpd.server_address[1]
    with open(sys.argv[1], "w") as f:
        f.write(str(port))
    httpd.serve_forever()
PY
SERVER_PID=$!

i=0
while [ ! -s "$TMP/port" ] && [ "$i" -lt 50 ]; do
  sleep 0.1
  i=$((i + 1))
done
[ -s "$TMP/port" ] || { echo "FAIL: mock registry server did not start" >&2; exit 1; }
PORT="$(cat "$TMP/port")"

export PKG_GUARD_NPM_REGISTRY="http://127.0.0.1:$PORT/npm"
export PKG_GUARD_PYPI_REGISTRY="http://127.0.0.1:$PORT/pypi"
export PKG_GUARD_TODAY="2026-12-21T00:00:00+00:00"
export PKG_GUARD_MIN_AGE_DAYS=7

fails=0
ok()  { printf '  ok   %s\n' "$1"; }
bad() { printf '  FAIL %s\n' "$1"; fails=$((fails + 1)); }

run_hook() { # <runtime> <command> [cwd]
  local rt="$1" cmd="$2" cwd="${3:-$TMP}"
  python3 - "$cmd" "$cwd" "$rt" <<'PY' | AI_HOOK_RUNTIME="$rt" "$HOOK"
import json, sys
cmd, cwd, rt = sys.argv[1], sys.argv[2], sys.argv[3]
if rt == "agy":
    print(json.dumps({"toolCall": {"args": {"CommandLine": cmd}}, "cwd": cwd}))
elif rt == "codex":
    print(json.dumps({"turn_id": "t1", "tool_name": "Bash", "tool_input": {"command": cmd}, "cwd": cwd}))
else:
    print(json.dumps({"tool_name": "Bash", "tool_input": {"command": cmd}, "cwd": cwd}))
PY
}

# 1. Non-install commands pass silently
out="$(run_hook claude "git status && ls -la")"
[ -z "$out" ] && ok "non-install command passes silently" || bad "non-install output: $out"

# 2. Bare npm install / pnpm install / pip install -r pass silently
out="$(run_hook claude "npm install && pnpm install --frozen-lockfile && pip install -r requirements.txt")"
[ -z "$out" ] && ok "bare/requirements installs pass silently" || bad "bare install output: $out"

# 3. Local paths and git URLs pass silently
out="$(run_hook claude "npm install ./local-pkg file:../other && pip install -e .")"
[ -z "$out" ] && ok "local paths pass silently" || bad "local path output: $out"

# 4. Established npm package (unscoped + scoped) passes
out="$(run_hook claude "pnpm add -D zod@^3.23.0 @scope/established@1.0.0")"
[ -z "$out" ] && ok "established npm & scoped packages pass" || bad "established npm output: $out"

# 5. Established PyPI package (with extras & version) passes
out="$(run_hook claude "uv add 'requests[socks]>=2.31.0'")"
[ -z "$out" ] && ok "established PyPI package passes" || bad "established PyPI output: $out"

# 6. Hallucinated (404) npm package is DENIED on Claude & Codex
out="$(run_hook claude "npm i totally-hallucinated-pkg-xyz")"
grep -q '"permissionDecision":"deny"' <<<"$out" && ok "404 npm package denied on Claude" || bad "404 npm claude: $out"
out="$(run_hook codex "bun add totally-hallucinated-pkg-xyz")"
grep -q '"permissionDecision":"deny"' <<<"$out" && ok "404 npm package denied on Codex" || bad "404 npm codex: $out"

# 7. Hallucinated (404) PyPI package is DENIED
out="$(run_hook claude "python3 -m pip install fake-ai-hallucinated-lib")"
grep -q '"permissionDecision":"deny"' <<<"$out" && ok "404 PyPI package denied" || bad "404 PyPI: $out"

# 8. Newly published (< 7d) package triggers ASK on Claude and DENY on Codex
out="$(run_hook claude "npm install brand-new-squat")"
grep -q '"permissionDecision":"ask"' <<<"$out" && ok "new npm package (<7d) asks on Claude" || bad "new npm claude: $out"
out="$(run_hook codex "npm install brand-new-squat")"
grep -q '"permissionDecision":"deny"' <<<"$out" && ok "new npm package (<7d) denies on Codex" || bad "new npm codex: $out"
out="$(run_hook claude "uv pip install fresh-py-squat")"
grep -q '"permissionDecision":"ask"' <<<"$out" && ok "new PyPI package (<7d) asks on Claude" || bad "new PyPI claude: $out"

# 9. Package already declared in local package.json skips registry (private pkgs safe)
mkdir -p "$TMP/proj"
printf '{"dependencies":{"@private/internal-pkg":"1.0.0"}}\n' > "$TMP/proj/package.json"
out="$(run_hook claude "npm install @private/internal-pkg" "$TMP/proj")"
[ -z "$out" ] && ok "package declared in package.json bypasses public registry" || bad "declared pkg output: $out"

# 10. Value flags (--prefix, --filter, -r) are not misread as package names
out="$(run_hook claude "pnpm --filter web add zod")"
[ -z "$out" ] && ok "flag values (--filter web) not misread as package names" || bad "flag value output: $out"

# 11. Unreachable registry asks by default and allows when PKG_GUARD_OFFLINE=allow
out="$(PKG_GUARD_NPM_REGISTRY="http://127.0.0.1:1" PKG_GUARD_TIMEOUT=1 run_hook claude "npm i zod")"
grep -q '"permissionDecision":"ask"' <<<"$out" && ok "unreachable registry asks by default" || bad "offline default: $out"
out="$(PKG_GUARD_NPM_REGISTRY="http://127.0.0.1:1" PKG_GUARD_TIMEOUT=1 PKG_GUARD_OFFLINE=allow run_hook claude "npm i zod")"
[ -z "$out" ] && ok "PKG_GUARD_OFFLINE=allow permits offline install" || bad "offline allow: $out"

# 12. AGY runtime formatting
out="$(run_hook agy "npm install totally-hallucinated-pkg-xyz")"
grep -q '"decision":"deny"' <<<"$out" && ok "agy runtime denies 404 in agy JSON shape" || bad "agy 404: $out"
out="$(run_hook agy "git status")"
grep -q '"decision":"allow"' <<<"$out" && ok "agy runtime allows non-install in agy JSON shape" || bad "agy allow: $out"

[ "$fails" -eq 0 ] && { echo "pkg-guard-test: PASS"; exit 0; }
echo "pkg-guard-test: $fails failed"; exit 1
