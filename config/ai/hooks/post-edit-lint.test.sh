#!/usr/bin/env bash
# Offline regression test for config/ai/hooks/post-edit-lint.sh (PostToolUse).
# Uses sandboxed stub linters for portability (Linux + macOS CI) plus real JSON check.
set -uo pipefail

DOT="$(cd "$(dirname "$0")/../../.." && pwd)"
HOOK="$DOT/config/ai/hooks/post-edit-lint.sh"
[ -x "$HOOK" ] || { echo "FAIL: not executable: $HOOK" >&2; exit 2; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

fails=0
ok()  { printf '  ok   %s\n' "$1"; }
bad() { printf '  FAIL %s\n' "$1"; fails=$((fails + 1)); }

run_hook() { # <file_path> [extra_path]
  local fp="$1" extra_path="${2:-$PATH}"
  python3 - "$fp" "$TMP" <<'PY' | PATH="$extra_path" "$HOOK"
import json, sys
print(json.dumps({"tool_name": "Edit", "tool_input": {"file_path": sys.argv[1]}, "cwd": sys.argv[2]}))
PY
}

# 1. Valid JSON passes silently
printf '{"ok": true}\n' > "$TMP/good.json"
out="$(run_hook "$TMP/good.json")"
if [ -z "$out" ]; then ok "valid JSON passes silently"; else bad "valid JSON: $out"; fi

# 2. Invalid JSON reports structured PostToolUse feedback
printf '{"broken": }\n' > "$TMP/bad.json"
out="$(run_hook "$TMP/bad.json")"
if grep -q '"hookEventName": "PostToolUse"' <<<"$out" && grep -q '\[post-edit-lint\]' <<<"$out"; then
  ok "invalid JSON emits PostToolUse additionalContext"
else
  bad "invalid JSON output: $out"
fi

# 3. tsconfig.json with JSONC comments is skipped (no false positive)
printf '{\n  // comment allowed in tsconfig\n  "compilerOptions": {}\n}\n' > "$TMP/tsconfig.json"
out="$(run_hook "$TMP/tsconfig.json")"
if [ -z "$out" ]; then ok "tsconfig.json with comments skipped"; else bad "tsconfig false positive: $out"; fi

# 4. Unsupported extension (.md) passes silently
printf '# just prose\n' > "$TMP/notes.md"
out="$(run_hook "$TMP/notes.md")"
if [ -z "$out" ]; then ok "unsupported extension passes silently"; else bad "md output: $out"; fi

# 5. Stub linters prove dispatch & output formatting on .py, .sh, extensionless shebang, and workflow .yml
STUBS="$TMP/stubs"
mkdir -p "$STUBS" "$TMP/.github/workflows"

cat > "$STUBS/ruff" <<'EOF'
#!/bin/sh
echo "bad.py:1:7: F821 Undefined name 'hallucinated_var'"
exit 1
EOF
cat > "$STUBS/shellcheck" <<'EOF'
#!/bin/sh
echo "bad.sh:2:6: warning: Quote this to prevent word splitting. [SC2086]"
exit 1
EOF
cat > "$STUBS/actionlint" <<'EOF'
#!/bin/sh
echo "ci.yml:3:1: unexpected key 'runs_onn' [syntax-check]"
exit 1
EOF
cat > "$STUBS/zizmor" <<'EOF'
#!/bin/sh
echo "warning[unpinned-uses]: unpinned action reference"
exit 1
EOF
chmod +x "$STUBS/ruff" "$STUBS/shellcheck" "$STUBS/actionlint" "$STUBS/zizmor"

STUB_PATH="$STUBS:/usr/bin:/bin"

printf 'print(hallucinated_var)\n' > "$TMP/bad.py"
out="$(run_hook "$TMP/bad.py" "$STUB_PATH")"
if grep -q 'F821' <<<"$out" && grep -q '\[ruff\]' <<<"$out"; then
  ok "Python file invokes ruff and returns PostToolUse context"
else
  bad "ruff stub output: $out"
fi

printf '#!/usr/bin/env bash\necho $foo\n' > "$TMP/bad.sh"
out="$(run_hook "$TMP/bad.sh" "$STUB_PATH")"
if grep -q 'SC2086' <<<"$out" && grep -q '\[shellcheck\]' <<<"$out"; then
  ok "Shell file invokes shellcheck and returns PostToolUse context"
else
  bad "shellcheck stub output: $out"
fi

printf '#!/usr/bin/env python3\nprint(hallucinated_var)\n' > "$TMP/noext-py"
out="$(run_hook "$TMP/noext-py" "$STUB_PATH")"
if grep -q '\[ruff\]' <<<"$out"; then
  ok "Extensionless python3 shebang invokes ruff"
else
  bad "shebang py output: $out"
fi

printf 'name: ci\non: push\n' > "$TMP/.github/workflows/ci.yml"
out="$(run_hook "$TMP/.github/workflows/ci.yml" "$STUB_PATH")"
if grep -q '\[actionlint\]' <<<"$out" && grep -q '\[zizmor\]' <<<"$out"; then
  ok "Workflow YAML invokes both actionlint and zizmor"
else
  bad "workflow output: $out"
fi

# 6. Missing linters fail open silently (only python3 on PATH, no ruff/shellcheck/actionlint/zizmor)
PYONLY="$TMP/pyonly"
mkdir -p "$PYONLY"
ln -s "$(command -v python3)" "$PYONLY/python3"
out="$(run_hook "$TMP/bad.py" "$PYONLY")"
if [ -z "$out" ]; then ok "missing linters fail open silently"; else bad "missing linter output: $out"; fi

# 7. Missing file / invalid JSON payload fail open silently
out="$(printf 'not-json' | "$HOOK")"
if [ -z "$out" ]; then ok "malformed payload fails open silently"; else bad "malformed payload: $out"; fi

# 8. Real local linter smoke when installed on this machine
if command -v ruff >/dev/null 2>&1; then
  out="$(run_hook "$TMP/bad.py" "$PATH")"
  if grep -q 'F821' <<<"$out"; then
    ok "real ruff catches undefined name (F821)"
  else
    bad "real ruff missed F821: $out"
  fi
fi

# 9. Codex apply_patch carries paths inside the patch text
run_patch() { # <patch text>
  python3 - "$1" "$TMP" <<'PY' | PATH="$STUB_PATH" "$HOOK"
import json, sys
print(json.dumps({"tool_name": "apply_patch", "tool_input": {"command": sys.argv[1]}, "cwd": sys.argv[2]}))
PY
}
out="$(run_patch $'*** Begin Patch\n*** Update File: bad.json\n@@\n-{}\n+{"broken": }\n*** End Patch')"
if grep -q '\[json\] bad.json' <<<"$out"; then ok "apply_patch update is linted"; else bad "apply_patch update: $out"; fi

out="$(run_patch $'*** Begin Patch\n*** Add File: bad.py\n+x\n*** Update File: gone.json\n*** Move to: bad.json\n*** Delete File: old.json\n*** Update File: good.json\n*** End Patch')"
if grep -q '\[ruff\] bad.py' <<<"$out" && grep -q '\[json\] bad.json' <<<"$out" \
  && grep -q 'in 2 files' <<<"$out" && ! grep -q -e 'good.json' -e 'gone.json' -e 'old.json' <<<"$out"; then
  ok "multi-file apply_patch names each broken file"
else
  bad "multi-file apply_patch: $out"
fi

out="$(run_patch $'*** Begin Patch\n*** Update File: good.json\n+*** Update File: bad.json\n*** End Patch')"
if [ -z "$out" ]; then ok "patch content is not read as a path"; else bad "patch content: $out"; fi

if [ "$fails" -eq 0 ]; then
  echo "post-edit-lint-test: PASS"
  exit 0
fi
echo "post-edit-lint-test: $fails failed"
exit 1
