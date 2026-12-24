#!/usr/bin/env bash
# Offline regression test for config/ai/hooks/pkg-guard.sh (PreToolUse anti-slopsquatting).
# Spins up a localhost mock npm+PyPI HTTP registry so zero live network calls occur.
set -uo pipefail

DOT="$(cd "$(dirname "$0")/../../.." && pwd)"
HOOK="$DOT/config/ai/hooks/pkg-guard.sh"
[ -x "$HOOK" ] || { echo "FAIL: not executable: $HOOK" >&2; exit 2; }

TMP="$(mktemp -d)"
SERVER_PID=""
STALL_PID=""
cleanup() {
  [ -n "$SERVER_PID" ] && kill "$SERVER_PID" 2>/dev/null || true
  [ -n "$STALL_PID" ] && kill "$STALL_PID" 2>/dev/null || true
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

# 13-16 share these: a missing package must be denied by name, a good command stays silent.
MISSING="totally-hallucinated-pkg-xyz"
expect_deny() { # <label> <command> [cwd]
  local out; out="$(run_hook claude "$2" "${3:-$TMP}")"
  if grep -q '"permissionDecision":"deny"' <<<"$out" && grep -q "'$MISSING'" <<<"$out"; then ok "$1"; else bad "$1: $out"; fi
}
expect_pass() { # <label> <command> [cwd]
  local out; out="$(run_hook claude "$2" "${3:-$TMP}")"
  if [ -z "$out" ]; then ok "$1"; else bad "$1: $out"; fi
}

# 13. Newlines separate commands; comments, continuations and heredocs follow shell rules
expect_pass "bare install then next line" $'npm install\nnpm run build'
expect_pass "npm install then next line" $'npm install zod\nnpm test'
expect_pass "pip install then next line" $'pip install requests\necho done'
expect_deny "missing npm package on line 2" $'echo a\nnpm install '"$MISSING"
expect_deny "missing PyPI package on line 2" $'ls\npip install '"$MISSING"
expect_deny "continued line is still part of the install" $'npm install zod \\\n  '"$MISSING"
expect_pass "trailing comment is not a package" $'npm install zod # don\'t pin yet\nnpm test'
expect_deny "comment ending in a backslash hides nothing" $'# note \\\nnpm install '"$MISSING"
expect_deny "quoted # is not a comment" "grep '#x' f; npm install $MISSING"
expect_pass "heredoc body written to a file is data" $'cat > notes.md <<\'EOF\'\nit\'s run; then\nnpm install '"$MISSING"$'\nEOF\nnpm test'
expect_deny "command after a heredoc is checked" $'cat > a <<EOF\nx\nEOF\nnpm install '"$MISSING"
expect_deny "command after an empty heredoc is checked" $'cat <<EOF\nEOF\nnpm install '"$MISSING"$'\ncat <<EOF\nEOF'
expect_deny "command on the heredoc line is checked" $'cat <<EOF; npm install '"$MISSING"$'\nx\nEOF'
expect_deny "heredoc fed to a shell is checked" $'bash <<EOF\nset -e; npm install '"$MISSING"$'\nEOF'
expect_deny "heredoc piped to a shell is checked" $'cat <<EOF | sh\nset -e; npm install '"$MISSING"$'\nEOF'
expect_deny "shift operator does not swallow later lines" $'n=$((1<<n))\necho a; npm install '"$MISSING"
# Every way a shell can end up running the body, and files that only look like it
BODY=$'\nset -e; npm install '"$MISSING"$'\nEOF'
expect_deny "heredoc: continued line before <<" $'bash \\\n <<EOF'"$BODY"
expect_deny "heredoc: continued line before the pipe" $'cat <<EOF \\\n | bash'"$BODY"
expect_deny "heredoc: group piped to a shell" $'{ cat <<EOF'"$BODY"$'\n} | bash'
expect_deny "heredoc: function piped to a shell" $'f() { cat <<EOF'"$BODY"$'\n}; f | bash'
expect_deny "heredoc: pipe continues after the terminator" $'cat <<EOF |'"$BODY"$'\nbash'
expect_deny "heredoc: command substitution under eval" $'eval $(cat <<EOF'"$BODY"$'\n)'
expect_deny "heredoc: unknown command" "chroot /mnt <<EOF$BODY"
for reader in '. /dev/stdin' 'source /dev/stdin' '"bash"' '$SHELL' '"${SHELL}"' 'sudo -i' 'sudo -u app -s' \
  'su - app' 'fish' 'bash -euo pipefail -s --' 'env A=1 /bin/sh' 'ssh -p 22 host' "ssh host 'cd /x && bash -s'" \
  'docker exec -i box sh' 'cat | tee >(bash)'; do
  expect_deny "heredoc read by: $reader" "$reader <<EOF"$'\nset -e\nnpm install '"$MISSING"$'\nEOF'
done
expect_deny "heredoc writes a script run on the same line" $'cat > s.sh <<EOF && bash s.sh'"$BODY"
expect_deny "heredoc writes a script run on a later line" $'cat > /tmp/s.sh <<EOF'"$BODY"$'\nchmod +x /tmp/s.sh\n/tmp/s.sh'
expect_deny "heredoc writes a script run through a variable" $'f=s.sh; cat > $f <<EOF'"$BODY"$'\nbash s.sh'
expect_deny "heredoc writes a script that is moved, then run" $'cat>a.sh <<EOF'"$BODY"$'\nmv a.sh b.sh\nbash b.sh'
expect_deny "heredoc writes a script read on stdin" $'cat > a.sh <<EOF\nset -e\nnpm install '"$MISSING"$'\nEOF\nsh < a.sh'
expect_deny "heredoc in a process substitution" $'bash <(cat <<EOF\nset -e\nnpm install '"$MISSING"$'\nEOF\n)'
expect_deny "heredoc with an explicit descriptor" $'bash 0<<EOF\nset -e\nnpm install '"$MISSING"$'\nEOF'
# Programs that can run a shell from their input, and files run without being named
expect_deny "heredoc: node runs a shell" $'node - <<\'EOF\'\nrequire("child_process").execSync(`cd app && npm install '"$MISSING"$' --save`);\nEOF'
expect_deny "heredoc: perl runs a shell" $'perl <<\'EOF\'\nsystem(qq{cd app && npm install '"$MISSING"$' --save});\nEOF'
expect_deny "heredoc: sqlite3 .shell" $'sqlite3 :memory: <<\'EOF\'\n.shell cd app && npm install '"$MISSING"$'\nEOF'
expect_deny "heredoc: psql \\!" $'psql <<\'EOF\'\n\\! cd app && npm install '"$MISSING"$'\nEOF'
expect_deny "heredoc: awk pipes to sh" $'awk \'{print | "sh"}\' <<\'EOF\''"$BODY"
expect_deny "heredoc: sed e flag" $'sed \'s/x/y/e\' <<\'EOF\''"$BODY"
expect_deny "heredoc: git shell alias" $'git -c alias.x=\'!bash\' x <<\'EOF\''"$BODY"
expect_deny "heredoc: Dockerfile then docker build" $'cat > Dockerfile <<\'EOF\'\nFROM node:22\nRUN apt-get update && npm install -g '"$MISSING"$'\nEOF\ndocker build -t x .'
expect_deny "heredoc: Makefile then make" $'cat > Makefile <<\'EOF\'\nx:\n\tcd app && npm install '"$MISSING"$'\nEOF\nmake'
expect_deny "heredoc: Git hook then commit" $'cat > .git/hooks/pre-commit <<\'EOF\''"$BODY"$'\ngit commit -m x'
expect_deny "heredoc: file run by a tool" $'cat > d/task <<\'EOF\''"$BODY"$'\nrun-parts d'
expect_deny "heredoc: Python file run later" $'cat > a.py <<\'EOF\'\nos.system(f"""cd app && npm install '"$MISSING"$' --save""")\nset -e; npm install '"$MISSING"$'\nEOF\npython3 a.py'
expect_deny "heredoc: script run by an earlier function" $'f() { bash a.sh; }\ncat > a.sh <<\'EOF\''"$BODY"$'\nf'
expect_deny "heredoc: script run by an earlier trap" $'trap \'bash notes.txt\' EXIT\ncat > notes.txt <<\'EOF\''"$BODY"
expect_deny "heredoc: script run in a substitution" $'cat > notes.txt <<\'EOF\''"$BODY"$'\necho "$(bash notes.txt)"'
expect_deny "heredoc: script copied by cat, then run" $'cat > notes.txt <<\'EOF\''"$BODY"$'\ncat notes.txt > b\nbash b'
expect_deny "heredoc: descriptor opened to a shell" $'exec 3> >(bash)\ncat >&3 <<\'EOF\''"$BODY"$'\nexec 3>&-'
expect_deny "heredoc: stdout sent to a shell" $'exec > >(bash); cat <<\'EOF\''"$BODY"
expect_deny "heredoc: fifo read by a shell" $'mkfifo p; bash p & cat > p <<\'EOF\''"$BODY"
DOC=$'\nIntro; it is\nnpm install '"$MISSING"$'\nEOF'
expect_pass "doc heredoc after a shell command" $'bash build.sh && cat > README.md <<\'EOF\''"$DOC"
expect_pass "doc heredoc before a shell command" $'cat > README.md <<\'EOF\' && bash build.sh'"$DOC"
expect_pass "doc heredoc written over ssh" $'ssh host \'cat > README.md\' <<\'EOF\''"$DOC"
expect_pass "doc heredoc then git add" $'cat > README.md <<\'EOF\''"$DOC"$'\ngit add README.md'
expect_pass "doc heredoc to git commit" $'git commit -F - <<\'EOF\''"$DOC"
expect_pass "doc heredoc then an ordinary build" $'cd docs && cat > README.md <<\'EOF\''"$DOC"$'\ngit add . && git commit -m docs && npm run build && docker build .'
expect_pass "commit message heredoc after a test run" $'bash run-tests.sh && git add a && git commit -F - <<\'EOF\''"$DOC"
expect_pass "source file heredoc then ls" $'mkdir -p src && cat > src/help.ts <<\'EOF\''"$DOC"$'\nls src'
expect_pass "two doc heredocs on one line" $'cat > a <<\'EOF\'; cat > b <<\'EOF\''"$DOC$DOC"
expect_pass "prose to an unknown command" $'mytool <<\'EOF\''"$DOC"
expect_pass "stdin of a script is not commands" $'bash import.sh <<\'EOF\''"$DOC"
expect_deny "package inside a subshell" "(cd app && npm install $MISSING)"
expect_deny "subshell starting with the install" "(npm install $MISSING)"
expect_deny "package inside a brace group" "{ npm install $MISSING; }"
expect_deny "package after a keyword" "if npm install $MISSING; then :; fi"
for c in "( npm install $MISSING )" "x=1; \$( npm install $MISSING )" "(sudo npm install $MISSING)" "(FOO=1 npm install $MISSING)" \
  "({ npm install $MISSING; })" "if false; then :; elif npm install $MISSING; then :; fi" "until npm install $MISSING; do :; done"; do
  expect_deny "grouped: $c" "$c"
done
expect_deny "live substitution after text" $'cat > README.md <<EOF\nNotes\nRelease $(npm install '"$MISSING"$')\nEOF'
expect_deny "live backticks after text" $'cat > README.md <<EOF\nRelease `npm install '"$MISSING"$'`\nEOF'
expect_pass "good package inside a subshell" "(cd app && npm install zod)"
expect_pass "bare command inside a subshell" "( npm ); (npm ); \$( yarn )"
expect_pass "bare install inside a subshell" "(cd app && npm install)"
# An unquoted delimiter: the shell runs substitutions in the body
expect_deny "live substitution in a document heredoc" $'cat > README.md <<EOF\n$(true; npm install '"$MISSING"$')\nEOF'
expect_pass "quoted delimiter keeps a substitution as text" $'cat > README.md <<\'EOF\'\n$(true; npm install '"$MISSING"$')\nEOF'
expect_deny "heredoc: bun runs its stdin" $'bun - <<\'EOF\''"$BODY"
expect_deny "heredoc: /usr/bin/tee writes a script" $'cat <<EOF | /usr/bin/tee s.sh\nnpm install '"$MISSING"$'\nEOF\nbash s.sh'
expect_deny "heredoc: bash -c reads descriptor 0" $'bash -c \'. /proc/self/fd/0\' <<\'EOF\'\nnpm install '"$MISSING"$'\nEOF'
# Naming a document next to a shell does not make it a script
USAGE=$'\nUsage:\nnpm install '"$MISSING"$'\nEOF'
expect_pass "doc heredoc passed to a script" $'cat > README.md <<\'EOF\''"$USAGE"$'\nbash scripts/check.sh README.md'
expect_pass "doc heredoc named in bash -c" $'cat > README.md <<\'EOF\''"$USAGE"$'\nbash -c \'wc -l README.md\''
expect_pass "bash -c script that reads stdin as text" $'bash -c \'x=$(cat); echo "$x"\' <<\'EOF\''"$USAGE"
# Files that are run later, or through a name the hook cannot follow
expect_deny "heredoc: extensionless script" $'cat > bin/setup <<\'EOF\'\n#!/usr/bin/env bash'"$BODY"$'\nchmod +x bin/setup'
expect_deny "heredoc: shell startup file" $'cat >> .bashrc <<\'EOF\''"$BODY"
expect_deny "heredoc: workflow file" $'cat > .github/workflows/ci.yml <<\'EOF\'\n- run: cd app && npm install '"$MISSING"$'\nEOF'
expect_deny "heredoc: copied through a glob, then run" $'cat > notes.txt <<\'EOF\''"$BODY"$'\ncat n*.txt > b\nbash b'
expect_deny "heredoc: run under a quoted name" $'cat > notes.txt <<\'EOF\''"$BODY"$'\nbash ./notes".txt"'

# 14. -w is boolean for pnpm and takes a value for npm
expect_deny "pnpm add -w checks the package" "pnpm add -w $MISSING"
expect_deny "pnpm -w add checks the package" "pnpm -w add $MISSING"
expect_pass "npm -w value is a workspace name" "npm install -w app zod"

# 15. Redirect targets are not packages; an alias is checked by its target
expect_pass "redirect target with space" "npm install zod > install.log"
expect_pass "redirect target attached" "npm install zod >>install.log 2>&1 | tail -5"
expect_pass "pip stderr redirect" "pip install requests 2>&1 | tail -5"
expect_deny "package after a redirect is checked" "npm install > install.log $MISSING"
expect_pass "alias to an existing package" "npm install my-alias@npm:zod@3"
expect_deny "alias to a missing package" "npm install zod@npm:$MISSING"
expect_pass "yarn npm: protocol with a version" "yarn add zod@npm:3.22.0 @scope/established@npm:^1.0.0 zod@npm:latest"
expect_deny "yarn npm: protocol checks the name" "yarn add $MISSING@npm:^1.0.0"
expect_deny "yarn alias to a missing package" "yarn add zod@npm:$MISSING@^1.0.0"
mkdir -p "$TMP/aliased"
printf '{"dependencies":{"mine":"npm:@private/internal-pkg@1.0.0"}}\n' > "$TMP/aliased/package.json"
expect_pass "alias target declared in package.json" "npm install mine@npm:@private/internal-pkg@1.1.0" "$TMP/aliased"

# 16. Registry that never answers, or trickles bytes so no single read times out:
# ask must arrive inside the 10s hook timeout
python3 - "$TMP/stall-port" <<'PY' &
import os, socket, sys, threading, time

def trickle(conn):
    try:
        conn.recv(4096)
        conn.sendall(b"HTTP/1.0 200 OK\r\nContent-Length: 1000\r\n\r\n")
        for _ in range(28):
            conn.sendall(b" ")
            time.sleep(0.5)
        conn.close()
    except OSError:
        pass

def serve_trickle(s):
    while True:
        threading.Thread(target=trickle, args=(s.accept()[0],), daemon=True).start()

socks = []
for _ in range(2):
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    s.listen(16)
    socks.append(s)
threading.Thread(target=serve_trickle, args=(socks[1],), daemon=True).start()
with open(sys.argv[1] + ".tmp", "w") as f:
    f.write("%d %d" % (socks[0].getsockname()[1], socks[1].getsockname()[1]))
os.rename(sys.argv[1] + ".tmp", sys.argv[1])
time.sleep(60)
PY
STALL_PID=$!
i=0
while [ ! -s "$TMP/stall-port" ] && [ "$i" -lt 50 ]; do
  sleep 0.1
  i=$((i + 1))
done
read -r stall_port trickle_port <<<"$(cat "$TMP/stall-port")"
expect_ask_in_time() { # <label> <port> <command>
  local start=$SECONDS out took
  out="$(PKG_GUARD_NPM_REGISTRY="http://127.0.0.1:$2" run_hook claude "$3")"
  took=$((SECONDS - start))
  if grep -q '"permissionDecision":"ask"' <<<"$out" && [ "$took" -lt 10 ]; then ok "$1"; else bad "$1 took ${took}s: $out"; fi
}
expect_ask_in_time "stalled registry asks within the hook timeout" "$stall_port" "npm install a b c"
expect_ask_in_time "trickling registry asks within the hook timeout" "$trickle_port" "npm install a"

[ "$fails" -eq 0 ] && { echo "pkg-guard-test: PASS"; exit 0; }
echo "pkg-guard-test: $fails failed"; exit 1
