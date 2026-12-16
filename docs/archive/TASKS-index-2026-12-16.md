# Archived tasks — 2026-12-16

Moved from root `TASKS.md` after completion. Disk and tests win over this record.

### TASK-247: Find skill owners and scope UI evidence

- **Requirement:** REQ-CODEMAP-SKILL-ROUTES: skill discovery and UI proof.
- **Risk Level:** R3.
- **Protected Paths:** None; independent review required for the accepted dirty baseline.
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `bin/codemap`, `bin/codemap-test`, `skills/local/README.md`, `skills/local/development-kit/SKILL.md`, `skills/local/codebase-navigation/SKILL.md`, `skills/local/design-taste/SKILL.md`, `skills/local/ui-validation/SKILL.md`, `bin/ai-workflow-eval`, `bin/ai-workflow-eval-test`, `config/ai/evals/workflow-scenarios.json`, `bin/design-tools-test`, `skills/local/admin-dashboard/assets/clean-light-cms/index.html`.
- **Canonical Contract Owners:** `codemap`, `development-kit`, `ui-validation`.
- **Accepted Invariants:** compact names rank owners first; handle Indonesian and mixed jobs. Browser proof for edits, independent visual review for redesigns.
- **Visual Contract:** compact CMS article list: 390px stacked rows and keyboard drawer, 768-1024px rail, desktop table. Reject clipping or hidden focus.
- **Non-Scope:** rollout beyond pilot, hooks.
- **Regression Checks:** `codemap-test`, `codemap --check`, `skill-map --check`, `skill-check`, `git diff --check`, `ai-workflow-eval-test`, `design-tools-test`, `ui-audit check`, `ai-policy-lint`.
- **Reopen Conditions:** ranking or browser proof regresses.
- **Escalation Conditions:** cross-repo edits.
- **Result:** PASS, run `RUN-20261216T102056Z-42408d00`.

### TASK-248: Diagnose local runtime gates

- **Requirement:** REQ-RUNTIME-GATE-HEALTH: diagnose nested tests and native routing.
- **Risk Level:** R2.
- **Allowed Paths:** `bin/heavy-run-test`, `bin/omp-runtime-report`, `bin/omp-runtime-report-test`.
- **Canonical Contract Owners:** `heavy-run`, `omp-runtime-report`.
- **Accepted Invariants:** inherit cgroup when unscoped; fail missing providers separately from models.
- **Non-Scope:** config, credentials, inference, services.
- **Regression Checks:** `heavy-run-test`, `omp-runtime-report-test`, `omp-effective-routing-test`, `git diff --check`.
- **Reopen Conditions:** false scope failure or routing pass.
- **Escalation Conditions:** changing providers.
- **Result:** PASS, run `RUN-20261216T115721Z-16ea9daf`.
