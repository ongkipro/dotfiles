# Tasks — dotfiles

Updated: 2026-12-17

Queue rules: `config/templates/TASKS.md`; history: `docs/archive/`. Disk/tests win.

Done: `docs/archive/TASKS-index-*.md` (latest [2026-12-17](docs/archive/TASKS-index-2026-12-17.md): TASK-249 through TASK-252, TASK-254 and TASK-256).

## In progress

### TASK-258: CI test database image source

- **Requirement:** REQ-CI-TESTDB-PULL: avoid Docker Hub limits in CI.
- **Risk Level:** R2.
- **Allowed Paths:** `TASKS.md`, `.github/workflows/core-runtime.yml`, `.delivery/**`.
- **Accepted Invariants:** same `postgres:17` index digest (`453e9d90`, 2026-12-17); no secret, permission, action or local default change.
- **Non-Scope:** local defaults, other workflows, weakening `ai-testdb-test`.
- **Regression Checks:** `actionlint`, mirrored `ai-testdb-test`, policy lint, hosted CI.
- **Canonical Contract Owners:** `github-actions`, `ai-testdb`.
- **Reopen Conditions:** mirror digest drift or hosted rate limits.
- **Escalation Conditions:** credentials or a registry account.

### TASK-255: Offline chat and navigation evidence

- **Requirement:** REQ-PROOF: exercise a real scripted chat lifecycle, compare three source indexes and measure decision routing.
- **Protected Surface:** no scoring relaxation, production provider integration, device settings or campaign writes.
- **Integration:** `bin/ai-policy-lint` binds the original TASK-253 admin ledger record by exact run and requirement after a cross-device ID collision.
- **Risk Level:** R3.
- **Allowed Paths:** `TASKS.md`, `docs/archive/TASKS-index-2026-12-17.md`, `CODEMAP.md`, `config/ai/evals/chat/**`, `config/ai/evals/navigation-benchmark.py`, `bin/ai-workflow-eval`, `bin/ai-workflow-eval-test`.
- **Canonical Contract Owners:** `ai-workflow-eval`, `codemap`, external worktree indexes.
- **Accepted Invariants:** no tools in model batches; no network in the browser fixture. Keep model answers outside Git.
- **Non-Scope:** production UI, ads mutations, account data, global dependencies.
- **Regression Checks:** `ai-policy-lint`, `codemap --check`, navigation benchmark, local browser chat, `git diff --check`.
- **Reopen Conditions:** mismatched route ownership, duplicate reply, failed recovery.
- **Escalation Conditions:** additional model quota or release actions.
- **Baseline (before wording change):** 2026-12-17, suite `00cdc15c`, instruction `a166b563`, one blind 34-case batch each via 9Router chat completions. Both `cc/claude-sonnet-5-5` and `cx/gpt-6.2-sol` passed 9/34, with 20 shared failures. Neither read skills. Some structured selections contradicted explicit refusals in prose. No change to scoring, no regrade or claim of improvement. This is not a native CLI comparison.

### TASK-233: Memory staleness audit and refresh

- **Requirement:** REQ-MEMORY-STALENESS-AUDIT (owner request 2026-12-09): review all durable memory and correct or retire what no longer matches disk.
- **Risk Level:** R2. **Job:** migration. **Execution Class:** precision.
- **Allowed Paths:** `TASKS.md`, `config/ai/memory/**`, `config/ai/project-memory/**`, `config/ai/project-memory-kelola/**`, `config/ai/memory-router.json`, `CODEMAP.md` (was `docs/DOTFILES_SITEMAP.md`).
- **Protected Paths:** `config/ai/locked-rules.json`.
- **Canonical Contract Owners:** `memory.content`, `skills.shopify`.
- **Accepted Invariants:** every change is backed by a check on disk or by the owning repository's contract; locked rule text is untouched; retired files stay recoverable from Git history; no status, credentials, addresses, or account IDs are added to tracked memory; index and router stay consistent with the files.
- **Regression Checks:** `ai-memory-hygiene`, `ai-memory-check --all`, `ai-rule-lock check`, `ai-policy-lint`, `codemap --check`, `ai-memory-route-test`.
- **Scope expansion (owner, 2026-12-09):** retire `skills/local/headless-shopify` into `hydrogen-development` (Shopify work is Hydrogen-only) and fix the two skill facts the audit contradicted (`mengantar-api` pickup slot format, `hydrogen-development` token scan); paths `skills/local/**`, `bin/skill-map`, `bin/codemap-test` (was `bin/system-map-test`), `README.md`.
- **Scope expansion (owner, 2026-12-09, second):** remove duplicated skill content found by a skills audit (Shopify platform facts, admin framework reference, archived tracking references, IndexNow sender, third owner table, batch dispatch steps), and extend `writer` into owner–AI sync for every model family (`references/working-brief.md`, `reply-shape.md`, `portable-block.md`, `sync-evidence.md`), researched and measured on Chinese-developed models through the Devin CLI; paths within `skills/local/**`.
- **Review and second round (2026-12-09):** the owner ordered an independent review of checkpoint commit `0691239f` by `gemini-4-neon-xhigh` through the Devin CLI (read-only, self-contained diff packet): CHANGES_REQUIRED with 13 findings (three memory claims contradicted by their repositories, a writer ambiguity rule that allowed guessing a target path, evidence wording, circular pointers, dropped items); all 13 were fixed. The owner also retired seven skills whose stack no project uses (`sandbox-stable`, `sandbox-migrate-to-next`, `gsap-frameworks`, `cloudflare-one-migrations`, `stripe-best-practices`, `agents-sdk`, `stitch`; folders in `~/.local/share/dotfiles-trash/skills/`) and the Liquid theme references (68 skills remain). Run `RUN-20261208T175310Z-66eddb7e` finished BLOCKED because the checkpoint commit moved HEAD past its baseline; no PASS is claimed. Pending owner decision: `config/ai/project-memory/sf-theme-shopify-store.md` (a Liquid theme project with store handle and theme IDs in this public repository).
- **Checkpoint (2026-12-09):** committed at the owner's request before the remaining work. Open: the `CORE.md` bullet that makes the working brief and reply shape apply before any skill loads (needs its own contract: `CORE.md` is Non-Scope here, 726 bytes of headroom); `portable-block.md` unmeasured because the free gateway quota was exhausted; cross-model baseline on Western models incomplete; owner decisions on the sandbox skills, `gsap-frameworks`, `cloudflare-one-migrations`, `stripe-best-practices`, `agents-sdk`, `stitch`, and the Liquid theme references.
- **Reopen Conditions:** a retired file turns out to hold a fact recorded nowhere else, or a corrected claim is contradicted by its repository.
- **Non-Scope:** adapters, `CORE.md`, other tooling under `bin/`, entries that need an owner decision (scraping defaults, Git identity per device, the Kelola pack layout).
- **Verification:** the regression checks above pass on the final surface.
- **Escalation Conditions:** a fix needs a locked-rule change or a skill edit.

### TASK-148: Scope remaining owner priorities

- **Requirement:** REQ-RUNTIME-EVIDENCE-FOLLOWUP (2026-10-26 audit).
- **Risk Level:** R0 planning.
- **Allowed Paths:** `TASKS.md`, `docs/research/development-kit-audit-2026-10-25.md`.
- **Verification:** select device/project targets and bind required checks before implementation; preserve deferred tasks.
- **State (2026-12-07):** of the audit's pending verification row, TASK-096 is closed on hosted macOS evidence; TASK-089 needs a device with a populated OMP registry, TASK-097 a macOS mutation sweep, TASK-143 an owner close/keep decision. TASK-140/142 stay deferred.

### Deferred: TASK-140 (from 2026-10-31), TASK-142
- Full records: [docs/archive/TASKS-140-142-deferred.md](docs/archive/TASKS-140-142-deferred.md). Both stay open; copy a record back into Pending before starting its run.

### TASK-097: Mutation gaps left after TASK-080

- **Requirement:** REQ-MUTATION-COVERAGE (TASK-080 final sweep 2026-09-24, `RUN-20260924T134257Z-432ea5cf`).
- **Risk Level:** R2.
- **Allowed Paths:** `bin/*-test`, `TASKS.md`, `.delivery/**`.
- **Protected Paths:** every non-test path under `bin/`.
- **Canonical Contract Owners:** `runtime.readiness`.
- **Accepted Invariants:** as TASK-080. Accepted open gap: `bin/vps-pgdump:45` guard-off survives on Linux because bash >= 4.4 expands an empty array under nounset; it is killed only under bash < 4.4 (macOS `/bin/bash`) and is NOT an equivalent mutant.
- **Regression Checks:** `mutation-sweep --subject <name>`, touched `bin/*-test`.
- **Runtime Evidence:** open: `vps-pgdump:45` (confirm the kill with a macOS sweep); `secrets-env:174` was closed by TASK-095 (2026-10-01); `dotsync` 3 and `mutation-sweep` 18 statements beyond the cap; `pi-9router-restore` deferred by the owner (`9router-credential-migrate` removed 2026-11-02).
- **Reopen Conditions:** a subject claimed fully covered regresses.
- **Non-Scope:** raising the cap; changing subjects.
- **Verification:** each claimed subject reports zero survivors and no CAPPED row.
- **Escalation Conditions:** a gap needs a subject change or a live side effect.
- **State (2026-12-07):** `vps-pgdump` closed: the first macOS bash 3.2 sweep (TASK-229 dispatch `47744425970`) confirmed the former `:45` guard (now `:48`) is killed there, and found four guards added since TASK-080 that no test exercised; `ab995ae5` kills them, and the re-sweep (`47744786154`) reports the subject fully covered. Still open: `dotsync` 3 and `mutation-sweep` 18 statements beyond the cap; `pi-9router-restore` deferred by the owner. Re-sweep any subject on macOS with `gh workflow run core-runtime.yml -f mutation_subject=<name>` after adding it to the input's options.

### TASK-089: Control-plane integrity and adaptive routing

- **Requirement:** REQ-DOTFILES-CONTROL-PLANE-HARDENING (2026-09-18).
- **Risk Level:** R3 — protected runtime, delivery, and security-methodology surfaces.
- **Allowed Paths:** `STATUS.md`, `.delivery/current.json`, `TASKS.md`, `docs/archive/TASKS-077-087-completed.md`, `bin/delivery-ledger`, `bin/delivery-ledger-test`, `bin/dev-ready`, `bin/dev-ready-test`, `bin/project-init-test`, `bin/resume-brief-test`, `bin/ai-memory-hygiene`, `bin/ai-memory-hygiene-test`, `bin/ai-learn`, `bin/ai-learn-test`, `config/ai/README.md`, `config/ai/memory/identity.md`, `config/ai/memory-hygiene.json`, `config/ai/adapters/omp.md`, `config/ai/context/omp.md`, `config/omp/GOAL-ORCHESTRATION.md`, `config/omp/STATUS.md`, `skills/local/better-auth-security/SKILL.md`.
- **Protected Paths:** `bin/delivery-ledger`, `config/ai/adapters/omp.md`, `skills/local/better-auth-security/SKILL.md`.
- **Canonical Contract Owners:** STATUS/ledger; OMP adapter; memory hygiene/learn; better-auth-security.
- **Accepted Invariants:** no new agent/orchestrator; small accepted-system UI maintenance may stay local but browser-visible work remains validated; material/reference UI still uses designer/vision capability; ledger authority fails visibly when `STATUS.md` is absent/invalid; finished runs do not leak stale checkpoints into current projection; tracked memory must be safe under public visibility; Better Auth guidance fails closed on unknown hosts and treats cached sessions/proxy headers according to current documented behavior.
- **Regression Checks:** `delivery-ledger-test`, `dev-ready-test`, `project-init-test`, `resume-brief-test`, `ai-memory-hygiene-test`, `ai-learn-test`, `omp-routing-test`, `omp-effective-routing-test`, `skill-check better-auth-security`, `ai-policy-lint`, `ai-doctor --self-test`, `git diff --check`.
- **Runtime Evidence:** exact-head Core runtime CI remains required before this task may be archived. Exact-head CI is green (run `47738688440`, 2026-12-07) and every other regression check passes, but `omp-effective-routing-test` skips selector validation whenever no OMP model registry exists (CI and this device), so it has never run for real. Close only after running it on a device whose OMP registry is populated.
- **Reopen Conditions:** stale state passes, UI routing over-orchestrates, private facts enter memory, or Better Auth multi-domain/session/proxy guidance regresses.
- **Non-Scope:** model/provider selection, new agents/skills, repository visibility mutation, history rewrite, broad historical memory scrubbing, live deployment.
- **Escalation Conditions:** a fix requires rewriting Git history, changing repository visibility, weakening independent review, or removing operational history beyond the targeted public-safety cleanup.
