# TASKS index — archived 2026-12-04

Moved verbatim from `TASKS.md` to keep the hot file under its budget; earlier archives stay as they were.

## TASK-216: Writer as the owner-facing communication contract (terms, foreign text, closing, model handoff)
- **Requirement:** REQ-WRITER-MEDIATOR (owner 2026-11-15: replies in Indonesian that is not Malay with technical/marketing terms in English; Chinese text translated; analyses end with the point, next step and recommendation; writer mediates prompts to other models incl. Chinese-first ones; adopt what is useful from `mattpocock/skills`).
- **Risk Level:** R2.
- **Allowed Paths:** `config/ai/CORE.md`, `config/ai/context/*.md`, `config/ai/memory/preferences.md`, `skills/local/writer/**`, `skills/local/development-kit/references/ecosystem-adoption.md`, `config/ai/evals/workflow-scenarios.json`, `CHANGELOG.md`, `TASKS.md`; ledger scope expansions (owner 2026-11-16: tidy and apply verified scout findings): `skills/local/{full-stack-development,testing-engineering,cross-cli}/SKILL.md`, `skills/local/codebase-navigation/**`, `skills/local/github-actions/references/security-boundaries.md`, `config/ai/memory/meta-ads{,-lessons}.md`, `config/ai/memory-router.json`, `config/ai/project-memory/linux-rich-maintenance.md`, `docs/DOTFILES_SITEMAP.md`, `docs/archive/TASKS-index-2026-11-15.md`, `bin/ai-memory-route-test`.
- **Canonical Contract Owners:** CORE (always-loaded language rule); `writer` skill (term table, Malay traps, foreign-text handling, closing, handoff prompt).
- **Accepted Invariants:** CORE stays within 8 KB and every rendered context within 10 KB; the locked form of address is unchanged; the English-term table governs conversation with the owner, not customer-facing UI; prompts to other models are English, never translated to Chinese; no new skill, hook, installer or always-loaded file; no upstream code is executed.
- **Regression Checks:** `ai-policy-lint`, `ai-memory-link --check`, `skill-check`, `ai-workflow-eval-test`, `ai-memory-route-test`, `ai-rule-lock-test`, `security-check`, `codebase-navigation/scripts/check-pilot.py`.
- **Runtime Evidence:** two prompts x two runs through 9Router with the old and new rendered Pi context on `oc/glm-5.3-flash-free`, `oc/mimo-v2.6-flash-free`, `oc/deepseek-v4.1-flash-free` (results in CHANGELOG).
- **Reopen Conditions:** a model replies to the owner in Chinese or Malay, or translates campaign/pause/tracking, with the new context loaded.
- **Non-Scope:** per-project `GLOSSARY.md`, a translation proxy, model routing, project repositories.
- **Escalation Conditions:** a change to `locked-rules.json`, or a CORE rule that cannot fit the byte budget.
- **Outcome (2026-11-16):** see CHANGELOG 2026-11-15 (TASK-216). Run `RUN-20261115T200134Z-356b1a3b` PASS; independent review Gemini 4 Carbon high, two rounds (round 1: seven findings, all fixed; round 2: APPROVE).

## TASK-218: `ai-deliver` persistent objective supervisor
- **Requirement:** REQ-PERSISTENT-OBJECTIVE (owner 2026-12-04: one authorized objective runs its task graph to verified completion without repeated "continue").
- **Risk Level:** R3 — delivery governance, unattended workers.
- **Allowed Paths:** `bin/ai-deliver`, `bin/ai-deliver-test`, `bin/ai-ask`, `bin/ai-ask-test`, `config/ai/runtime-commands.txt`, `docs/ai-deliver.md`, `docs/DOTFILES_SITEMAP.md`, `README.md`, `CHANGELOG.md`, `TASKS.md`.
- **Protected Paths:** `bin/delivery-ledger`, `bin/resume-brief`, `config/ai/CORE.md`, `config/ai/context/**`.
- **Depends On:** TASK-217.
- **Canonical Contract Owners:** `ai-deliver` (process lifecycle, objective binding, retries, recovery); `delivery-ledger` (evidence, boundary, PASS); `TASKS.md` (queue); `resume-brief` (task states).
- **Accepted Invariants:** no second task database; a task completes only by ledger `PASS` with executed required checks; exit codes and summaries are never completion; workers run only in a linked worktree; no stage/commit/push/deploy/secrets; never discards user changes; contract or governance change blocks until re-authorized; one supervisor per repository; bounded attempts, time and cost; sequential, one worker.
- **Regression Checks:** `ai-deliver-test`, `ai-ask-test`, `delivery-ledger-test`, `resume-brief-test`, `ai-policy-lint`, `system-map --check`.
- **Runtime Evidence:** a disposable two-task objective completed by a live Claude Code worker, and by Codex where available; parity is claimed only for runtimes actually run.
- **Reopen Conditions:** a task reaches completion without ledger `PASS`, a crash re-runs a finished task or loses a worker, or two supervisors claim one repository.
- **Non-Scope:** parallel workers, runtimes other than Claude Code and Codex, ledger semantics, CORE, commit/push.
- **Escalation Conditions:** a change to ledger PASS semantics, CORE, or an approval gate.
- **Outcome (2026-12-04):** see CHANGELOG 2026-12-04. Run `RUN-20261204T131142Z-b1f0356e` PASS; independent review four rounds, final APPROVE; commit `01da9b42`.

## TASK-217: Machine-readable task states from `resume-brief`
- **Requirement:** REQ-PERSISTENT-OBJECTIVE.
- **Risk Level:** R2.
- **Allowed Paths:** `bin/resume-brief`, `bin/resume-brief-test`, `TASKS.md`.
- **Canonical Contract Owners:** `resume-brief` (derived task state); `ai-policy-lint` (contract field parser, reused read-only).
- **Accepted Invariants:** text output unchanged; `--json` derives from the same code path as the text; contract fields come from the lint's parser, never a third parser.
- **Regression Checks:** `resume-brief-test`, `ai-policy-lint`.
- **Reopen Conditions:** text and JSON disagree on a task's state.
- **Non-Scope:** new state, writes, ledger changes.
- **Escalation Conditions:** the lint parser must change shape.
- **Outcome (2026-12-04):** run `RUN-20261204T130826Z-5635a602` PASS; commit `01da9b42`.

## TASK-219: Codex sandbox under Ubuntu's user-namespace restriction
- **Requirement:** REQ-PERSISTENT-OBJECTIVE (owner 2026-12-04: approve the narrow AppArmor profile so Codex workers run under ai-deliver).
- **Risk Level:** R2 — system security profile.
- **Allowed Paths:** `config/apparmor/codex-sandbox`, `docs/ai-deliver.md`, `docs/DOTFILES_SITEMAP.md`, `docs/archive/TASKS-index-2026-12-04.md`, `CHANGELOG.md`, `TASKS.md`.
- **Canonical Contract Owners:** `config/apparmor/codex-sandbox` (the profile); `docs/ai-deliver.md` (install and runtime limits).
- **Accepted Invariants:** `userns` is granted only to the Codex CLI binary, never via the global sysctl; installing it stays a manual sudo step; the Codex sandbox still refuses writes outside the workspace.
- **Regression Checks:** `ai-policy-lint`, `system-map --check`.
- **Runtime Evidence:** live two-task ai-deliver objective with `--runtime codex` completed; sandbox write outside the workspace denied.
- **Reopen Conditions:** a Codex or npm layout change makes the profile miss the binary.
- **Non-Scope:** automatic installation, other distributions, ai-deliver code.
- **Escalation Conditions:** a broader userns grant is needed.
- **Outcome (2026-12-04):** run `RUN-20261204T144843Z-967e5d96` PASS; live Codex objective COMPLETED.

## TASK-220: Markdown kit — change deltas, cold document review, drift pass
- **Requirement:** REQ-MD-DEV-KIT (owner 2026-12-04: requirements and decisions of complex builds resolve inside the repository's Markdown; adopt verified gaps from GitHub research `~/Documents/work/research/md-development-kit-2026-12-04.md`).
- **Risk Level:** R2 — planning methodology and its validator.
- **Allowed Paths:** `skills/local/prd-taskbreaker/**`, `skills/local/adr-record/SKILL.md`, `skills/local/adr-record/.upstream`, `skills/local/development-spec-suite/scripts/check-traceability.py`, `skills/local/development-spec-suite/scripts/test-suite.py`, `config/templates/PRD.md`, `skills/local/development-kit/references/ecosystem-adoption.md`, `docs/DOTFILES_SITEMAP.md`, `docs/archive/TASKS-index-2026-12-04.md`, `CHANGELOG.md`, `TASKS.md`; ledger scope expansion: `skills/local/README.md` (derived skill map).
- **Canonical Contract Owners:** `prd-taskbreaker` (PRD lifecycle); `adr-record` (decisions); `check-traceability.py` (structural checks).
- **Accepted Invariants:** `PRD.md` states current behavior; accepted IDs are never renumbered or reused; no `openspec/`, `.specify/` or other rival tree; no new skill or tool; cold review reuses `ai-ask` read-only; existing valid PRDs still pass.
- **Regression Checks:** `spec-suite-test`, `skill-check`, `ai-policy-lint`, `ai-workflow-eval-test`, `system-map --check`.
- **Reopen Conditions:** a valid existing PRD fails the validator, or a superseded requirement can point at nothing.
- **Non-Scope:** suite-pack (`docs/spec`) lifecycle, design tokens, code-level requirement tags.
- **Escalation Conditions:** CORE or an approval gate must change.
- **Outcome (2026-12-04):** run `RUN-20261204T150057Z-dec7da7f` PASS (R3 after scope expansion; Codex cold review via 9Router, 20 rounds, APPROVE).

## TASK-221: DTCG design tokens for multi-surface projects
- **Requirement:** REQ-MD-DEV-KIT.
- **Risk Level:** R1.
- **Allowed Paths:** `skills/local/design-taste/references/theme-implementation.md`, `skills/local/design-taste/.upstream`, `CHANGELOG.md`, `TASKS.md`.
- **Depends On:** TASK-220.
- **Canonical Contract Owners:** `design-taste` (`DESIGN.md`, theming).
- **Accepted Invariants:** single-surface sites keep CSS custom properties; DTCG JSON only when two or more platforms or themes share tokens; no new dependency by default.
- **Regression Checks:** `skill-check`, `ai-policy-lint`.
- **Reopen Conditions:** a single-site project is told to add a token pipeline.
- **Non-Scope:** token build tooling installation, Figma sync.
- **Escalation Conditions:** none expected.
- **Outcome (2026-12-04):** run `RUN-20261204T161651Z-42d1e1af` PASS (Codex cold review via 9Router, 8 rounds, APPROVE).

## TASK-222: ai-deliver records the Codex route provider
- **Requirement:** REQ-PERSISTENT-OBJECTIVE (owner 2026-12-05: Codex runs through 9Router; ledger evidence must name the real provider).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/ai-deliver`, `bin/ai-deliver-test`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-deliver` (worker and reviewer identity in ledger events).
- **Accepted Invariants:** Codex provider is the top-level `model_provider` of `$CODEX_HOME/config.toml` (default `~/.codex`), else `openai`; an unreadable config never stops an objective; Claude stays `anthropic`.
- **Regression Checks:** `ai-deliver-test`, `ai-policy-lint`.
- **Reopen Conditions:** a Codex worker or reviewer run records a provider Codex is not configured to use.
- **Non-Scope:** model and reasoning detection, rewriting finished ledger runs, detecting a Codex route change in the middle of an objective (the provider is read when the run starts and when the reviewer launches).
- **Escalation Conditions:** none expected.
- **Outcome (2026-12-05):** run `RUN-20261205T040939Z-a765d316` PASS (Codex review via 9Router, 12 rounds, APPROVE).

## TASK-223: ai-deliver independent of the locale's text encoding
- **Requirement:** REQ-PERSISTENT-OBJECTIVE (owner 2026-12-05: fix the locale failure found after TASK-222).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/ai-deliver`, `bin/ai-deliver-test`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-deliver`.
- **Accepted Invariants:** with a non-UTF-8 locale or `PYTHONUTF8=0`, an objective runs exactly as under UTF-8; the supervisor keeps its pid (re-exec, not a child); plain `LC_ALL=C` already works via PEP 540.
- **Regression Checks:** `ai-deliver-test`, `ai-deliver-test-legacy-locale`, `ai-policy-lint`.
- **Reopen Conditions:** an ai-deliver run fails with `UnicodeEncodeError`/`UnicodeDecodeError`.
- **Non-Scope:** other tools' behaviour in legacy locales.
- **Escalation Conditions:** none expected.
- **Outcome (2026-12-05):** run `RUN-20261205T080214Z-bc34049c` PASS (Codex review via 9Router, 4 rounds, APPROVE).
