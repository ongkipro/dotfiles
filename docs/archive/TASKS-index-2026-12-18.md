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

### TASK-260: Thin mind-map memory layer and CODEMAP ranking fix

- **Requirement:** REQ-MEMORY-MINDMAP (strict lane `R3`, touches `bin/ai-policy-lint`).
- **Risk Level:** R3. **Status:** done (2026-12-18).
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `bin/ai-memory-map*`, `bin/ai-memory-route*`, `bin/ai-memory-access*`, `bin/ai-learn*`, `bin/ai-policy-lint`, `config/ai/MEMORY-MAP.md`, `config/ai/runtime-commands.txt`, `config/ai/README.md`, `skills/local/continuous-learning/references/tooling.md`.
- **Protected Paths:** `bin/ai-policy-lint`, `config/ai/locked-rules.json`.
- **Canonical Contract Owners:** `memory.content`, `runtime.readiness`.
- **Accepted Invariants:** deterministic `config/ai/MEMORY-MAP.md` (`107` nodes, `95` edges; atomic write + symlink/containment refusal), `memory-router.json` `maxBytes=12000`, `MEMORY.md` excluded as 1-hop bridge, strict `allowed_projects` isolation (`project-memory-kelola/*` -> `kelola`, in/out/supersede, `--scope shared`), `Supersedes:` chain/cycle safety, self-contained `ai-memory-route`, `ai-learn digest` read-only with `O_NOFOLLOW`, `check_memory_map()` in `ai-policy-lint`, `CODEMAP.md` diff-risk note fixed (`67/74` top-1).
- **Non-Scope:** vector DB/embeddings, auto-promotion, `CORE.md`/adapters, `ai-memory-mcp` tool list, live device `rich` edits, Git commit/push.
- **Regression Checks:** 15/15 PASS (`ai-memory-map-test`, `ai-memory-map-check`, `ai-memory-route-test`, `ai-memory-access-test`, `ai-memory-mcp-test`, `memory-usage-hook-test`, `ai-learn-test`, `ai-memory-check`, `ai-memory-hygiene`, `ai-memory-link-check`, `ai-policy-lint`, `ai-policy-lint-test`, `codemap-test`, `tasks-routable`, `git-diff-check`).
- **Reopen Conditions:** cross-project leak, broken standalone router copy, silent map drift, or `codemap-test` below 90% top-1.
- **Escalation Conditions:** weakening project isolation, raising `maxBytes`, or editing `locked-rules.json`.
- **Result:** PASS, run `RUN-20261217T190549Z-3b7404a1` (commit `b093a92e`; independent review `subagent-b7c32bea-de90-4a95-9776-333fa391c321` approved).
