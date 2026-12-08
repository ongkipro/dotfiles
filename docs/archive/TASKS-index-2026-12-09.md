# TASKS index — archived 2026-12-09

Moved verbatim from `TASKS.md` to keep the hot file under its budget; earlier archives stay as they were. Run `RUN-20261208T193245Z-0bfc8ad5` finished PASS.

## TASK-234: Owner–AI sync in the shared policy

- **Requirement:** REQ-OWNER-AI-SYNC (owner request 2026-12-09): the working brief and reply shape from the `writer` skill apply in every runtime before any skill loads, measured on Chinese-developed and Western models.
- **Risk Level:** R2. **Job:** policy. **Execution Class:** precision.
- **Allowed Paths:** `TASKS.md`, `config/ai/CORE.md`, `config/ai/context/*.md`, `skills/local/writer/**`, `config/ai/project-memory/**`, `config/ai/memory-router.json`, `docs/DOTFILES_SITEMAP.md`.
- **Protected Paths:** `config/ai/locked-rules.json`.
- **Canonical Contract Owners:** `policy.core`, `skills.writer`.
- **Accepted Invariants:** the locked address rule stays byte-for-byte; `CORE.md` stays within 8,192 bytes and every rendered context within 10,240; the bullet points to `writer` for detail instead of copying it; measured claims in `writer/references/sync-evidence.md` match the recorded runs.
- **Regression Checks:** `ai-rule-lock check`, `ai-memory-link --check`, `ai-policy-lint`, `skill-check`, `ai-memory-check`, `system-map --check`.
- **Reopen Conditions:** a model run shows the bullet causing a regression (dropped warnings, guessed targets, a different reply language).
- **Non-Scope:** adapters, hooks, other skills.
- **Verification:** the regression checks pass; the same cases on the same models before and after the render are recorded in `sync-evidence.md`.
- **Escalation Conditions:** the bullet does not fit the byte budget without removing another rule.
- **Also in this change (owner, 2026-12-09):** retire the SF-Theme project memory note (store handle and theme IDs in a public repository; project no longer on disk).
