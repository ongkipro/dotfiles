#!/usr/bin/env python3
"""codemap-brief — SessionStart hook (matcher: startup|clear). TASK-245.

A fresh or cleared session in a repository that keeps a CODEMAP.md starts with
`codemap --brief`: how to find code before scanning the tree, the map's Quick
find, whether it is current, and what changed since HEAD. Compact and resume
get the map's check status and changes through session-restore, which prints
resume-brief (no Quick find, and only when codemap answers within a second).

Read-only and FAIL-OPEN: silent outside a mapped repository, at $HOME, when
the map is a symlink, when codemap is missing, slow, or failing, and on any
error. The brief is capped by codemap at 2,000 characters; this hook caps it
again, well under the host's 10,000-character limit.
"""
import json
import os
import subprocess
import sys

CAP = 2500       # characters injected into context
TIMEOUT = 6      # seconds for codemap; the manifest kills the hook at 10


def main():
    try:
        payload = json.loads(sys.stdin.read() or "{}")
    except (ValueError, OSError):
        return  # an unreadable payload names no session; never guess one from our cwd
    if not isinstance(payload, dict):
        return
    cwd = payload.get("cwd")  # Claude Code and Codex both send it; without it, stay silent
    if not isinstance(cwd, str) or not os.path.isdir(cwd):
        return
    try:
        out = subprocess.run(["git", "-C", cwd, "rev-parse", "--show-toplevel"],
                             capture_output=True, text=True, timeout=3,
                             stdin=subprocess.DEVNULL).stdout
    except (OSError, subprocess.SubprocessError):
        return
    # Only Git's newline goes: a root ending in a space must not become its sibling.
    top = out[:-1] if out.endswith("\n") else out
    if not top or os.path.realpath(top) == os.path.realpath(os.path.expanduser("~")):
        return
    codemap_md = os.path.join(top, "CODEMAP.md")
    if os.path.islink(codemap_md) or not os.path.isfile(codemap_md):
        return
    dot = os.environ.get("DOTFILES_DIR", os.path.expanduser("~/dotfiles"))
    tool = os.path.join(dot, "bin", "codemap")
    if not os.path.isfile(tool):
        return
    try:
        out = subprocess.run([sys.executable, tool, "--root", top, "--brief"],
                             capture_output=True, text=True, timeout=TIMEOUT,
                             stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return
    brief = out.stdout.strip() if out.returncode == 0 else ""
    if not brief:
        return
    # JSON additionalContext: Claude Code and Codex both read it; Codex ignores
    # plain stdout from hooks (TASK-106).
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart",
                                             "additionalContext": "[codemap-brief] " + brief[:CAP]}}))


if __name__ == "__main__":
    try:
        main()
    except Exception:  # fail-open: a broken brief must never break a session
        pass
    sys.exit(0)
