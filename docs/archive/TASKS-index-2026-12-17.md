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

### TASK-251: Cross-runtime navigation and recovery proof

- **Requirement:** REQ-WORKFLOW-EVIDENCE: verify the full-stack example in CI, improve provenance, share map guidance and remove a stale device claim.
- **Risk Level:** R3.
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `docs/archive/TASKS-index-2026-12-17.md`, `config/ai/CORE.md`, `config/ai/context/*.md`, `config/ai/memory/environment-ai-runtimes.md`, `docs/adaptive-ai-system.md`, `docs/ai-execution-evaluation.md`, `bin/_workflow-execution.py`, `bin/ai-workflow-eval`, `bin/ai-workflow-eval-test`, `config/ai/evals/execution/browser.mjs`, `.github/workflows/core-runtime.yml`.
- **Protected Paths:** `config/ai/CORE.md`, `.github/workflows/core-runtime.yml`.
- **Canonical Contract Owners:** CORE, `ai-workflow-eval`, `ai-memory-link`.
- **Accepted Invariants:** project-local lookup; synthetic loopback proof; no inference claims from reference tests.
- **Non-Scope:** live providers, release, locked rules, global hooks.
- **Regression Checks:** `ai-workflow-eval-test --browser`, `ai-memory-link --check`, `ai-memory-hygiene`, `ai-rule-lock check`, `ai-policy-lint`, `actionlint`, `codemap --check`, `git diff --check`.
- **Reopen Conditions:** missing HTML, lost recovery or placeholder provenance passes.
- **Escalation Conditions:** external calls, privileged runner or locked instruction changes.
- **Result:** PASS, run `RUN-20261216T170341Z-82341316`.

### TASK-252: Chamjo retirement

- **Requirement:** REQ-CHAMJO: clear stale Chamjo and prevent false sync success.
- **Risk Level:** R2.
- **Allowed Paths:** `TASKS.md`, `bin/ai-mcp-sync-test`, `config/ai/mcp-servers.json`.
- **Canonical Contract Owners:** `ai-mcp-sync`, MCP manifest.
- **Accepted Invariants:** preserve active servers and unrelated settings.
- **Non-Scope:** other devices, dashboard edits, credentials.
- **Regression Checks:** `ai-mcp-sync --check`, `ai-mcp-sync-test`, `ai-policy-lint`, `codemap --check`, `git diff --check`.
- **Reopen Conditions:** stale registration passes.
- **Escalation Conditions:** other runtime drift or credential changes.
- **Result:** PASS, run `RUN-20261216T183712Z-d45640a3`.

### TASK-256: Reusable admin reference patterns

The immutable run used TASK-253 before the device-module change on origin/main claimed that ID.

- **Requirement:** REQ-ADMIN-PATTERNS: select presentation by operator job, keep evolving references scoped, and require observable interaction and visual evidence.
- **Risk Level:** R3.
- **Allowed Paths:** `TASKS.md`, `docs/archive/TASKS-index-2026-12-17.md`, `skills/local/admin-dashboard/SKILL.md`, `skills/local/admin-dashboard/references/dataviz-and-print-specs.md`, `skills/local/admin-dashboard/references/reference-parity-patterns.md`, `config/ai/evals/workflow-scenarios.json`.
- **Protected Paths:** `skills/local/admin-dashboard/**`.
- **Canonical Contract Owners:** `admin-dashboard`, `ai-workflow-eval`.
- **Accepted Invariants:** one target contract; no invented actions or backend claims; no duplicate page index.
- **Non-Scope:** application changes, provider calls, release. Volum documentation handoff is separate.
- **Regression Checks:** `ai-workflow-eval-test`, `skill-check`, `skill-map --check`, `ai-policy-lint`, `codemap-test`, `codemap --check`, `git diff --check`.
- **Reopen Conditions:** reference changes silently override target contracts or sampled routes imply whole-suite coverage.
- **Escalation Conditions:** source changes in the reference repository or new dependencies.
- **Result:** PASS, run `RUN-20261216T184547Z-15e7690c`.

### TASK-254: shadcn chat and companion discovery

- **Requirement:** REQ-SHADCN-CHAT: find chat helpers and installed dotads by name.
- **Risk Level:** R3.
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `bin/codemap`, `bin/codemap-test`, `skills/local/shadcn-ui/**`, `skills/local/README.md`, `config/ai/evals/workflow-scenarios.json`.
- **Protected Paths:** `bin/codemap`.
- **Canonical Contract Owners:** `shadcn-ui`, `codemap`.
- **Accepted Invariants:** local fixtures only; sync queries keep their owner.
- **Non-Scope:** global upgrades, live calls, application changes.
- **Regression Checks:** `codemap-test`, `codemap --check`, `skill-check`, `ai-workflow-eval-test`, `ai-policy-lint`, `git diff --check`.
- **Reopen Conditions:** routing or transport regression.
- **Escalation Conditions:** provider access or persistent installs.
- **Result:** PASS, run `RUN-20261216T190137Z-18864b16`.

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
- **Result:** PASS, run `RUN-20261216T193054Z-66ac7202` (independent review approved).

### TASK-257: Device-local runtime MCP exceptions

- **Requirement:** REQ-MCP-LOCAL-KEEP: reconcile a device-scoped exception file with upstream module gating without weakening retirement elsewhere.
- **Risk Level:** R3.
- **Allowed Paths:** `TASKS.md`, `docs/archive/TASKS-index-2026-12-17.md`, `bin/ai-mcp-sync`, `bin/ai-mcp-sync-test`, `.delivery/current.json`, `.delivery/runs/`.
- **Protected Paths:** `bin/ai-mcp-sync`.
- **Canonical Contract Owners:** `ai-mcp-sync`, `application-security`.
- **Accepted Invariants:** `~/.config/ai-local/mcp-keep.json` is device-local and applies only to retired server names in the runtimes it explicitly names; malformed keep files fail closed; retired paths are still removed; module-gated active servers, foreign same-name entries, and other runtimes are unchanged.
- **Non-Scope:** running sync against the real home, changing active MCP manifests or credentials, deleting Chamjo, synchronizing other devices, or changing runtime settings outside the disposable test home.
- **Regression Checks:** `ai-mcp-sync-test`, `ai-policy-lint`, `git diff --check`.
- **Reopen Conditions:** a keep exception leaks to another runtime, blocks retired-path cleanup, or masks module-state failure.
- **Escalation Conditions:** real-device synchronization or changes to secrets, MCP endpoints, hook installation, or runtime registration.
- **Result:** PASS, run `RUN-20261216T205709Z-6a4a5b8a` (independent review approved).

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
- **Result:** PASS, run `RUN-20261217T055928Z-efd2ae3b`; hosted Core runtime green on PR #5 and #6 (2026-12-17).
