# Archived tasks — 2026-12-18

Moved from `TASKS.md` after completion. Disk and tests win over this record.

### TASK-259: Fast, precise delivery that meets expectations

- **Requirement:** REQ-FAST-LANE (2026-12-18): fast, accurate delivery matching expectations without metrics; cut routine overhead, keep strict gates on sensitive paths.
- **Risk Level:** R3 (gates, hooks, policy). **Status:** done (2026-12-18).
- **Phases:** (1) expectation lock before non-trivial edits + done-when proof; (2) fast lane R0-R2 (dotfiles): check once, no ledger/review, commit only when asked; (3) strict lane: auth, money, migrations, secrets, CI/deploy, hooks, data-loss ops, control-plane files; (4) `diff-risk` R2 size cap, prose docs never R3, routine expansion/dirty/R2 recorded without review; (5) 1 diff-only review pass; (6) 1 render/runtime, trim `CORE.md`, hook Git gates; (7) `heavy-run` per-repo cap.
- **Allowed Paths:** `TASKS.md`, `bin/diff-risk*`, `bin/delivery-ledger*`, `bin/heavy-run*`, `bin/ai-memory-link*`, `config/ai/**`, `docs/task-change-boundary.md`, `skills/local/cross-cli/**`, `skills/local/development-kit/**`, `skills/local/writer/references/working-brief.md`.
- **Protected Paths:** `bin/delivery-ledger`, `bin/diff-risk`, `config/ai/hooks/**`, `config/ai/CORE.md`.
- **Canonical Contract Owners:** `delivery-ledger`, `diff-risk`, `ai-memory-link`.
- **Accepted Invariants:** sensitive classes stay R3+ with independent review; git-guard and secret rules unchanged; no global installs without approval.
- **Non-Scope:** other project repos, model provider changes, dotads, metrics programs.
- **Regression Checks:** `diff-risk-test`, `delivery-ledger-test`, `heavy-run-test`, `ai-memory-link-test`, `ai-memory-link --check`, `git-guard.test.sh`, `ai-policy-lint`, `git diff --check`, `ai-memory-route` (TASKS.md routable).
- **Reopen Conditions:** sensitive change ships unreviewed, routine change blocked, or done-when missed.
- **Escalation Conditions:** weakening hooks/secret/destructive gates, or system-wide installs.
- **Result:** PASS, run `RUN-20261217T175111Z-e6213a67` (commit `97026322`; independent review approved).
