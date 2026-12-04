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
