#!/usr/bin/env python3
"""post-edit-lint — PostToolUse(Edit|Write|apply_patch) fast feedback hook.

Feeds real deterministic syntax/lint/security findings on the file(s) just
edited back into the agent's context in the same turn, catching hallucinated
variables/imports, broken JSON, shell traps, and workflow issues immediately.

Read-only and FAIL-OPEN: never modifies files, skips unsupported extensions,
skips missing linters, caps output at 2,000 chars, and always exits 0.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

CAP = 2000
STEP_TIMEOUT = 4.0
BUDGET = 7.0
DEADLINE = time.monotonic() + BUDGET


def run_cmd(args: list[str], cwd: str | None) -> tuple[int, str]:
    left = min(STEP_TIMEOUT, DEADLINE - time.monotonic())
    if left <= 0.2:
        return 0, ""
    try:
        proc = subprocess.run(
            args,
            cwd=cwd if cwd and os.path.isdir(cwd) else None,
            check=False,
            capture_output=True,
            text=True,
            timeout=left,
            stdin=subprocess.DEVNULL,
        )
        combined = "\n".join(p.strip() for p in (proc.stdout, proc.stderr) if p and p.strip())
        return proc.returncode, combined
    except (OSError, subprocess.SubprocessError):
        return 0, ""


def read_shebang(path: Path) -> str:
    try:
        with path.open("rb") as fh:
            first = fh.readline(128)
        if first.startswith(b"#!"):
            return first.decode("utf-8", errors="ignore").strip()
    except OSError:
        pass
    return ""


def is_workflow_yaml(path: Path) -> bool:
    if path.suffix.lower() not in (".yml", ".yaml"):
        return False
    parts = path.parts
    for i in range(len(parts) - 2):
        if parts[i] == ".github" and parts[i + 1] == "workflows":
            return True
    return False


def lint_file(path: Path, cwd: str | None) -> list[tuple[str, str]]:
    findings: list[tuple[str, str]] = []
    suffix = path.suffix.lower()
    name_lower = path.name.lower()

    # 1. Strict JSON files (skip JSONC / tsconfig where comments are valid).
    if suffix == ".json" and not name_lower.startswith(("tsconfig", "jsconfig")):
        try:
            json.loads(path.read_text(encoding="utf-8"))
        except ValueError as exc:
            findings.append(("json", f"{path.name}: {exc}"))
        except OSError:
            pass
        return findings

    # 2. GitHub Actions workflow files: actionlint + zizmor (offline).
    if is_workflow_yaml(path):
        if shutil.which("actionlint"):
            rc, out = run_cmd(["actionlint", "-no-color", "-oneline", str(path)], cwd)
            if rc != 0 and out:
                findings.append(("actionlint", out))
        if shutil.which("zizmor"):
            rc, out = run_cmd(
                ["zizmor", "--no-online-audits", "--no-progress", "--color", "never", "-q", str(path)],
                cwd,
            )
            if rc != 0 and out:
                findings.append(("zizmor", out))
        return findings

    shebang = read_shebang(path) if suffix in ("", ".sh", ".bash", ".py") else ""

    # 3. Python files (including Python-shebang .sh hooks): ruff check catches F821 undefined names, syntax, etc.
    is_python = suffix == ".py" or (suffix in ("", ".sh") and "python" in shebang)
    if is_python:
        if shutil.which("ruff"):
            rc, out = run_cmd(
                ["ruff", "check", "--no-fix", "--output-format", "concise", str(path)],
                cwd,
            )
            if rc != 0 and out:
                findings.append(("ruff", out))
        return findings

    # 4. Shell scripts: shellcheck --severity=warning (real bugs/quoting/undefined vars, no info noise).
    is_shell = suffix in (".sh", ".bash") or (
        suffix == "" and any(tok in shebang for tok in ("/sh", "/bash", " sh", " bash"))
    )
    if is_shell:
        if shutil.which("shellcheck"):
            rc, out = run_cmd(
                ["shellcheck", "--severity=warning", "-f", "gcc", str(path)],
                cwd,
            )
            if rc != 0 and out:
                findings.append(("shellcheck", out))
        return findings

    return findings


def main() -> int:
    try:
        payload = json.loads(sys.stdin.read() or "{}")
    except (ValueError, OSError):
        return 0
    if not isinstance(payload, dict):
        return 0

    tool_input = payload.get("tool_input") or {}
    if not isinstance(tool_input, dict):
        return 0
    raw_path = tool_input.get("file_path") or tool_input.get("path") or ""
    if not isinstance(raw_path, str):
        return 0
    command = tool_input.get("command")
    raw_paths = [raw_path]
    from_patch = not raw_path and payload.get("tool_name") == "apply_patch" and isinstance(command, str)
    if from_patch:  # Codex sends the patch text instead of a path.
        found = re.findall(r"^\*\*\* (?:Add File|Update File|Move to): (.+)$", command, re.MULTILINE)
        raw_paths = [p.strip() for p in found]

    cwd = payload.get("cwd")
    blocks = []
    flagged = []
    for raw in dict.fromkeys(raw_paths):
        if not raw.strip():
            continue
        path = Path(raw)
        if not path.is_absolute() and isinstance(cwd, str) and cwd:
            path = Path(cwd) / path
        if path.is_symlink() or not path.is_file():
            continue
        findings = lint_file(path, cwd if isinstance(cwd, str) else None)
        if findings:
            flagged.append(path.name)
        label = f" {raw}" if from_patch else ""
        blocks += [f"[{tool}]{label}\n{text}" for tool, text in findings]
    if not blocks:
        return 0

    where = flagged[0] if len(flagged) == 1 else f"{len(flagged)} files"
    body = "\n\n".join(blocks)
    if len(body) > CAP:
        body = body[:CAP] + "\n... (truncated)"
    msg = (
        f"[post-edit-lint] Deterministic check found issue(s) in {where}:\n"
        f"{body}\n"
        "Fix real errors before claiming completion."
    )
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "PostToolUse",
            "additionalContext": msg,
        }
    }))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:  # noqa: BLE001 — fail-open hook must never block editing
        sys.exit(0)
