#!/usr/bin/env bash
# codemap-brief.test.sh — regression check for the codemap-brief SessionStart hook.
# Self-contained: every fixture lives in a mktemp sandbox; the real bin/codemap
# renders the brief, a stub stands in only for the failure cases.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
HOOK="$HERE/codemap-brief.sh"
DOT_REAL="$(cd "$HERE/../../.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
TMP="$(cd "$TMP" && pwd -P)"
printf '[user]\n\tname = t\n\temail = t@example.invalid\n' > "$TMP/gitconfig"
export GIT_CONFIG_GLOBAL="$TMP/gitconfig" GIT_CONFIG_NOSYSTEM=1
fails=0
ok()  { printf '  ok   %s\n' "$1"; }
bad() { printf '  FAIL %s\n' "$1"; fails=$((fails + 1)); }
ctx() { python3 -c 'import json,sys
raw=sys.stdin.read().strip()
if raw:
    d=json.loads(raw); h=d["hookSpecificOutput"]; assert h["hookEventName"]=="SessionStart"; print(h["additionalContext"])'; }
hook() { printf '%s' "$1" | HOME="$TMP/home" DOTFILES_DIR="${DOT:-$DOT_REAL}" python3 "$HOOK" | ctx; }
mkdir -p "$TMP/home"

# A mapped repository: the brief from the real codemap, tagged and capped.
R="$TMP/mapped"; mkdir -p "$R/src"; git -C "$R" init -q -b main
printf 'x\n' > "$R/src/app.ts"
printf '# Code Map\n\n<!-- codemap:coverage\n*\n!*.md\n-->\n\n%s\n%s\n\n## Quick find\n\n- [Where the app starts](src/app.ts): the entry point.\n\n## Modules\n\n- [src](src): application source.\n' \
  "<!-- codemap:inventory:start (rendered by codemap; do not edit) -->" "<!-- codemap:inventory:end -->" > "$R/CODEMAP.md"
python3 "$DOT_REAL/bin/codemap" --root "$R" >/dev/null
git -C "$R" add -A; git -C "$R" commit -qm init
OUT="$(hook "{\"cwd\":\"$R/src\",\"source\":\"startup\"}")"; rc=$?
[ "$rc" -eq 0 ] && ok "exits 0" || bad "exit code $rc"
grep -q '^\[codemap-brief\] Code map: CODEMAP.md of mapped, [0-9]* entries' <<<"$OUT" \
  && ok "a mapped repository gets the brief from a subdirectory" || bad "brief missing: $OUT"
grep -qx 'Quick find: Where the app starts (src/app.ts)' <<<"$OUT" && grep -qx 'Map check: current.' <<<"$OUT" \
  && ok "the brief carries the Quick find and the check status" || bad "brief incomplete: $OUT"
[ "${#OUT}" -le 2600 ] && ok "output is capped" || bad "output is ${#OUT} chars"

# Silent: unmapped repository, outside a repository, at HOME, symlinked map, garbage input.
U="$TMP/unmapped"; mkdir -p "$U"; git -C "$U" init -q
OUT="$(hook "{\"cwd\":\"$U\"}")"; rc=$?
[ -z "$OUT" ] && [ "$rc" -eq 0 ] && ok "silent in a repository without a map" || bad "spoke without a map: $OUT"
OUT="$(hook "{\"cwd\":\"$TMP\"}")"
[ -z "$OUT" ] && ok "silent outside a repository" || bad "spoke outside a repository"
git -C "$TMP/home" init -q; cp "$R/CODEMAP.md" "$TMP/home/CODEMAP.md"
OUT="$(hook "{\"cwd\":\"$TMP/home\"}")"
[ -z "$OUT" ] && ok "silent at HOME, even with a map there" || bad "spoke at HOME"
L="$TMP/linked"; cp -R "$R" "$L"; mv "$L/CODEMAP.md" "$TMP/real-map.md"; ln -s "$TMP/real-map.md" "$L/CODEMAP.md"
OUT="$(hook "{\"cwd\":\"$L\"}")"
[ -z "$OUT" ] && ok "silent when CODEMAP.md is a symlink" || bad "followed a symlinked map"
OUT="$(cd "$R" && printf 'not json' | HOME="$TMP/home" DOTFILES_DIR="$DOT_REAL" python3 "$HOOK" | ctx)"; rc=$?
[ "$rc" -eq 0 ] && [ -z "$OUT" ] && ok "garbage input exits 0 silently, even from a mapped directory" || bad "garbage input: rc=$rc $OUT"
OUT="$(cd "$R" && printf '{"source":"startup"}' | HOME="$TMP/home" DOTFILES_DIR="$DOT_REAL" python3 "$HOOK" | ctx)"
[ -z "$OUT" ] && ok "a payload without cwd is silent, even from a mapped directory" || bad "guessed the session from the hook's cwd: $OUT"
S="$TMP/sib"; cp -R "$R" "$S"; mkdir -p "$S "; git -C "$S " init -q
OUT="$(hook "{\"cwd\":\"$S \"}")"
[ -z "$OUT" ] && ok "an unmapped root ending in a space does not borrow its mapped sibling's map" || bad "sibling map used: $OUT"
OUT="$(hook '["a list"]')"; rc=$?
[ "$rc" -eq 0 ] && [ -z "$OUT" ] && ok "a non-object payload exits 0 silently" || bad "non-object payload exit $rc"

# A failing, missing, or hanging codemap is silent and bounded.
DOT="$TMP/dot"; mkdir -p "$DOT/bin"
printf '#!/usr/bin/env python3\nimport sys; print("partial"); sys.exit(1)\n' > "$DOT/bin/codemap"
OUT="$(DOT="$DOT" hook "{\"cwd\":\"$R\"}")"
[ -z "$OUT" ] && ok "a failing codemap prints nothing" || bad "printed a failed brief: $OUT"
OUT="$(DOT="$TMP/nodot" hook "{\"cwd\":\"$R\"}")"
[ -z "$OUT" ] && ok "a missing codemap prints nothing" || bad "spoke without codemap"
printf '#!/usr/bin/env python3\nimport time; time.sleep(30)\n' > "$DOT/bin/codemap"
start=$(date +%s); OUT="$(DOT="$DOT" hook "{\"cwd\":\"$R\"}")"; took=$(( $(date +%s) - start ))
[ -z "$OUT" ] && [ "$took" -lt 10 ] && ok "a hanging codemap is bounded (${took}s)" || bad "hang: ${took}s $OUT"

[ "$fails" -eq 0 ] && { echo "codemap-brief.test: PASS"; exit 0; }
echo "codemap-brief.test: $fails failed"; exit 1
