# Archived tasks — 2026-12-17

Moved from `TASKS.md` after completion. Disk and tests win over this record.

### TASK-249: Admin starter discovery and CI verification

- **Requirement:** REQ-ADMIN-STARTER-CI: route new admin dashboards to the volum-admin reference and repair the observed CI test ordering failure.
- **Risk Level:** R2.
- **Allowed Paths:** `TASKS.md`, `docs/archive/TASKS-index-2026-12-16.md`, `CODEMAP.md`, `bin/codemap-test`, `bin/ai-deliver-test`, `skills/local/admin-dashboard/references/admin-visual-contract.md`, `skills/local/development-kit/SKILL.md`.
- **Canonical Contract Owners:** `admin-dashboard`, `development-kit`, `ai-deliver-test`.
- **Accepted Invariants:** target conventions win; the starter is UI only. Verify blocked then approved runs without ordering random IDs.
- **Non-Scope:** template edits, provisioning, workflow or ledger semantics.
- **Regression Checks:** `codemap-test`, `ai-deliver-test`, `ai-policy-lint`, `codemap --check`, `git diff --check`.
- **Reopen Conditions:** starter misroutes or review recovery fails.
- **Escalation Conditions:** changes to another repository or release gates.
- **Result:** PASS, run `RUN-20261216T130546Z-693a0680`.

### TASK-250: Full-stack navigation and defensive evidence

- **Requirement:** REQ-MAP-PROOF: find the map and security test owners; reject empty memory scans.
- **Risk Level:** R2.
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `bin/{codemap-test,ai-memory-check*,ai-workflow-eval*}`, `config/ai/evals/workflow-scenarios.json`, `skills/local/{application-security,codebase-navigation,full-stack-development}/SKILL.md`, `docs/research/codemap-auto-2026-12-16.md`.
- **Canonical Contract Owners:** `codemap`, `ai-memory-check`, `ai-workflow-eval`.
- **Accepted Invariants:** literal project lookup; local synthetic proof; no empty scan passes.
- **Non-Scope:** external installs, hooks, live testing, release.
- **Regression Checks:** `codemap-test`, `ai-memory-check-test`, `ai-workflow-eval-test`, `ai-policy-lint`, `codemap --check`, `git diff --check`.
- **Reopen Conditions:** lost owner, empty proof or incorrect project routing.
- **Escalation Conditions:** production data or global configuration.
- **Result:** PASS, run `RUN-20261216T133753Z-a59466b0`.
