# Memory: Security enforcement for development tasks

> On-demand secret-isolation, Git-guard, and non-destructive safety protocol split from [long-task-system.md](long-task-system.md). Repository policy and explicit approval gates remain authoritative.

## 4. Security enforcement

### Secret isolation

- Detect secret-bearing files by name or metadata only; do not read `.env*`, private keys, tokens, auth sessions, payment/customer exports, or secret backups without explicit approval.
- Never place secret values in prompts, task payloads, logs, memory, screenshots, fixtures, commits, or generated documentation. Use placeholders and existing secret bindings.
- Keep private keys and secret archives outside dotfiles. Global ignore rules are defense in depth, not proof that a credential is absent from Git history.
- Before an authorized commit, run [`security-check`](../../../bin/security-check) against the intended repository/staged content. A removed leaked credential still requires rotation and history assessment.

### Deny rules and Git guard

- Permission allowlists express capability, not approval. The approval gates in [CORE.md](../CORE.md) still govern secrets, destructive operations, system-wide changes, production, and scope expansion.
- Keep sensitive directories denied as whole paths. Claude permission denies take precedence over allows and cannot safely carve exceptions from a protected directory; use a non-secret interface such as `ssh -G <host>` instead of reading `~/.ssh/**`.
- Prefix allow rules cannot distinguish dangerous Git flags. [`git-guard.sh`](../hooks/git-guard.sh) is the `PreToolUse` boundary on wired CLIs (Claude, Codex, agy): it denies force-push, amend and AI-attribution trailers, and asks (Codex cannot ask, so it blocks) before mirror/prune, ref deletion, forced refspecs, `reset --hard`, `clean -f`, `stash drop/clear`, and `add -A/.` from `HOME`.
- The hook does not inspect Git subprocesses launched inside Lazygit and does not run on unwired CLIs (OMP, Pi). All agents must still obey additive-history and approval policy. Run [`git-guard.test.sh`](../hooks/git-guard.test.sh) after changing the hook.

### Non-destructive safety gates

1. Begin with read-only inspection and the smallest target scope.
2. Show or inspect the affected set before bulk mutation; prefer dry-run or reversible operations when the platform provides them.
3. Preserve unrelated worktree changes. Never use destructive Git reset/clean, mass deletion, or history rewrite as cleanup.
4. Require explicit user approval immediately before secrets access, destructive action, system-wide change, production/live mutation, or expanded scope. Prior broad permission does not satisfy this gate.
5. Verify backup/rollback viability before an approved destructive migration; a command that merely claims to create a backup is not proof it can be restored.
6. After the change, run the focused security/integrity check and report the exact observed result. Do not weaken a gate to make the check green.


---


## Lesson: Never route a safety-net-blocked command through a wrapper

### Symptom
cc-safety-net blocked git worktree remove --force in bash, but the same call inside a Python subprocess ran unchecked

### Root cause
The safety net inspects the shell command the agent issues, not commands a script spawns; wrapping it silently bypasses an approval gate

### Durable invariant
A command the safety net forbids is not run by any route (bash -c, python, scripts); use the safer alternative it names

### Fix
To remove a dirty worktree after archiving: git stash push --include-untracked -m '<label> archived <file>', verify the worktree is clean and the stash exists, then git worktree remove without --force

### Regression check
2026-12-15 rich cleanup: 41 dirty worktrees removed via stash + plain remove; git stash list shows each cleanup-20261215 entry

> Promoted from a reviewed local candidate on 2026-12-20.


---


## Lesson: A client-side session revoke can mask server-side session guarantees in browser e2e

### Symptom
An e2e meant to pin server-side session rotation and a session-bound MFA gate kept passing when either guarantee was removed on purpose (mutation check).

### Root cause
The page under test called a revoke-other-sessions endpoint right after the code was accepted, so every pre-existing session was already gone whether or not the server rotated the session or enforced the gate.

### Durable invariant
Each security guarantee in a browser test must be observable on its own; a broader client-side action that achieves the same end state hides the narrower server-side mechanisms.

### Fix
Assert that the page sends the client request (page.waitForRequest), then stop it with page.route(...).abort() as a tab closed too early would; then assert each server-side guarantee separately, with positive controls before the action.

### Regression check
Mutate each mechanism once (server rotation, server gate, client call) and confirm a named assertion fails for each; baseline and clean rebuild pass.

> Promoted from a reviewed local candidate on 2026-12-20.
