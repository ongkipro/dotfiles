# TASKS index — archived 2026-12-09

Moved verbatim from `TASKS.md` to keep the hot file under its budget; earlier archives stay as they were. TASK-234 run `RUN-20261208T193245Z-0bfc8ad5` and TASK-235 run `RUN-20261208T202530Z-718e3589` finished PASS.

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

## TASK-235: Agents never change global Git configuration

- **Requirement:** REQ-GIT-CONFIG-GATE (owner request 2026-12-09): changing global Git configuration or identity needs the owner's approval; repositories follow the single global identity without local overrides.
- **Risk Level:** R1. **Job:** policy. **Execution Class:** precision.
- **Allowed Paths:** `TASKS.md`, `config/ai/CORE.md`, `config/ai/context/*.md`, `config/ai/memory/environment-devices-git.md`.
- **Protected Paths:** `config/ai/locked-rules.json`.
- **Canonical Contract Owners:** `policy.core` (approval gates), `memory.environment`.
- **Accepted Invariants:** `CORE.md` within 8,192 bytes; locked rule intact; the global identity in `home/gitconfig` is unchanged.
- **Regression Checks:** `ai-rule-lock check`, `ai-memory-link --check`, `ai-policy-lint`, `ai-memory-check`.
- **Non-Scope:** repository content of other projects (only their local `user.name`/`user.email` overrides, which equal the global identity, are removed).
- **Reopen Conditions:** a local identity override reappears and its source is found to be a dotfiles tool.
- **Verification:** the regression checks pass; `git config --local --get-regexp '^user\.(name|email)$'` is empty in every audited repository on `rich`.
- **Escalation Conditions:** the clause does not fit the CORE byte budget.

### TASK-236: ai-doctor reports local Git identity overrides

- **Requirement:** REQ-GIT-IDENTITY-DOCTOR (owner request 2026-12-09): a device check shows any repo-local `user.name`/`user.email` in `~/dotfiles` and `~/Projects`, so an override never goes unnoticed.
- **Risk Level:** R1. **Job:** tooling. **Execution Class:** precision.
- **Allowed Paths:** `TASKS.md`, `bin/ai-doctor`, `bin/ai-doctor-test`, `config/ai/memory/environment-devices-git.md`.
- **Canonical Contract Owners:** `tooling.doctor`.
- **Accepted Invariants:** the doctor reads only and never changes Git configuration; an override equal to the global identity and one that differs are reported separately, the second with "ask the owner".
- **Regression Checks:** `ai-doctor-test`, `ai-policy-lint`, `ai-memory-check`.
- **Reopen Conditions:** an override is reported for a repo without one, or one is missed.
- **Non-Scope:** unsetting overrides automatically; other directories than `~/dotfiles` and `~/Projects/*`.
- **Verification:** `ai-doctor-test` covers equal, differing, and absent overrides and that nothing is changed.
- **Escalation Conditions:** the check needs to write Git configuration.
- **Result (2026-12-09):** PASS, run `RUN-20261208T205214Z-888f8156`, commit `67ba4fee`; five read-only review rounds by gemini-4-neon-xhigh, final PASS. Archived 2026-12-16 (TASK-244 needed the hot-context room).
