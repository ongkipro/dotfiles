# Tasks — dotfiles

Updated: 2026-12-06

Queue rules: `config/templates/TASKS.md`; history: `docs/archive/`. Disk/tests win.

Done: [TASKS-index-2026-11-07](docs/archive/TASKS-index-2026-11-07.md) (TASK-194–199, 203–205) and [TASKS-index-2026-11-10](docs/archive/TASKS-index-2026-11-10.md) (TASK-200, TASK-206, TASK-207, TASK-208, TASK-209, TASK-212) and [TASKS-index-2026-11-12](docs/archive/TASKS-index-2026-11-12.md) (TASK-213, TASK-214, TASK-215) and [TASKS-index-2026-11-15](docs/archive/TASKS-index-2026-11-15.md) (TASK-210, TASK-211) and [TASKS-index-2026-12-04](docs/archive/TASKS-index-2026-12-04.md) (TASK-096, TASK-143, TASK-156, TASK-158, TASK-175, TASK-229, TASK-216 to TASK-228).

## In progress

### TASK-230: Encrypted off-device backup of `~/.config/ai-local`
- **Requirement:** REQ-DEVICE-LOCAL-RECOVERY (owner 2026-12-07: the device-local store holds secrets and access notes with no copy off this disk).
- **Risk Level:** R2 — handles secrets.
- **Allowed Paths:** `bin/ai-local-backup`, `bin/ai-local-backup-test`, `config/ai/runtime-commands.txt`, `docs/DOTFILES_SITEMAP.md`, `config/ai/README.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-local-backup`.
- **Accepted Invariants:** the archive is `age`-encrypted to a public key, so creating one needs no password and nothing secret on the command line; plaintext never touches disk; rebuildable caches (`recall`, `memory-usage`, `venvs`, `backups`) are excluded; archive and key files are mode 0600; `verify` decrypts and lists the archive without extracting; the private key is written once, outside `ai-local` and never into a repository; no network or cloud call.
- **Regression Checks:** `ai-local-backup-test`, `ai-policy-lint`, `system-map-check`.
- **Reopen Conditions:** an archive holds plaintext, an excluded cache, or a file readable by others.
- **Non-Scope:** automatic upload, scheduling, cloud storage.
- **Escalation Conditions:** recovery would need the private key to live on this disk permanently.
- **State (2026-12-07):** implemented and used on this device; all checks pass. Run BLOCKED: review still finds a key directory inside a bare Git repository undetected. Owner acceptance needed.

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

