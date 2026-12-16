# Archived tasks — 2026-12-15

Moved from root `TASKS.md` after completion. Disk and tests win over this record.

### TASK-237: Skill index and router repair

- **Requirement:** REQ-SKILL-INDEX; contract in [review](../research/skill-index-review-2026-12-15.md#task-237-contract).
- **Risk Level:** R1.
- **Allowed Paths:** `TASKS.md`, `docs/**`, `bin/{system,skill}-map*`, `skills/local/README.md`, `skills/local/development-kit/**`, `skills/agents-bin/skill-check`, `bin/skill-check-test`.
- **Canonical Contract Owners:** `development-kit`, `bin/skill-map`, `bin/system-map`.
- **Accepted Invariants:** one index per collection; vendored skill text unedited.
- **Non-Scope:** skill renames or merges.
- **Regression Checks:** `ai-policy-lint`, `system-map-test`, `skill-map-test`, `skill-check-test`.
- **Reopen Conditions:** an index entry contradicts its skill.
- **Verification:** per review.
- **Escalation Conditions:** renaming a skill or editing vendored text.
- **Result (2026-12-15):** PASS, run `RUN-20261215T070007Z-da49fc49`; six independent review rounds (GPT-6.2 Sol), final APPROVE WITH NITS, nit applied.

### TASK-238: CODEMAP for project repositories

- **Requirement:** REQ-CODEMAP (owner 2026-12-15): a curated, drift-checked table of contents of a project's code that agents search before scanning and update during each task; design in [review](../research/skill-index-review-2026-12-15.md#codemap).
- **Risk Level:** R1.
- **Allowed Paths:** `TASKS.md`, `docs/**`, `bin/system-map*`, `bin/project-init*`, `config/templates/**`, `skills/local/{full-stack-development,codebase-navigation,development-kit}/**`, `skills/local/README.md`.
- **Canonical Contract Owners:** `bin/system-map`, `bin/project-init`.
- **Accepted Invariants:** dotfiles map behavior unchanged; contracts stay indexed by `AGENTS.md`; no program from an inspected repo is run.
- **Non-Scope:** adding CODEMAP to existing projects; generated symbol graphs.
- **Regression Checks:** `system-map-test`, `project-init-test`, `ai-policy-lint`.
- **Reopen Conditions:** a project file outside the map passes `--check`.
- **Verification:** fixture project: unlinked module fails `--check`; `--changed` names the entries to update.
- **Escalation Conditions:** a change needs a new dependency.
- **Result (2026-12-15):** PASS, run `RUN-20261215T075646Z-b1a9ff07`; four independent review rounds (GPT-6.2 Sol), final APPROVE WITH NITS, nits applied. Trial on a local clone of a 1,195-file project: 19 top-level members, `--changed HEAD~10` in 0.45 s.

### TASK-239: Polish the dotfiles map after TASK-237/238

- **Requirement:** REQ-SKILL-INDEX follow-up (owner 2026-12-15: focus on dotfiles and perfect it). Dogfooding `system-map --changed HEAD` listed every ancestor entry per change and stale notes.
- **Risk Level:** R1.
- **Allowed Paths:** `TASKS.md`, `docs/**`, `README.md`, `bin/system-map*`, `bin/ai-doctor*`.
- **Canonical Contract Owners:** `bin/system-map`, `bin/ai-doctor`.
- **Accepted Invariants:** `--check` results unchanged; ai-doctor stays read-only.
- **Non-Scope:** project CODEMAPs; changing Codex config from ai-doctor.
- **Regression Checks:** `system-map-test`, `ai-doctor-test`, `ai-policy-lint`.
- **Reopen Conditions:** `--changed` lists an ancestor entry when a deeper one covers the path.
- **Verification:** fixture: a change under a linked subdirectory reviews only that entry; ai-doctor warns on a Codex config without `omit_skill_descriptions = false`.
- **Escalation Conditions:** a fix needs to write runtime config.
- **Result (2026-12-15):** PASS, run `RUN-20261215T085029Z-fa5e88bb`; independent review (GPT-6.2 Sol) APPROVE WITH NITS, nits applied.

### TASK-240: One name: codemap

- **Requirement:** REQ-CODEMAP-NAME (owner 2026-12-15): one name for the map in every repository: command `codemap`, file `CODEMAP.md` at the root, dotfiles included.
- **Risk Level:** R2 (renames a gated command and the dotfiles map).
- **Allowed Paths:** `TASKS.md`, `CODEMAP.md`, `docs/**`, `README.md`, `STATUS.md`, `CHANGELOG.md`, `bin/**`, `config/ai/runtime-commands.txt`, `config/templates/**`, `skills/local/**`.
- **Canonical Contract Owners:** `bin/codemap`.
- **Accepted Invariants:** `system-map` keeps working as an alias until every device has synced; archive and research records keep their historical names; gate results and live ranking unchanged.
- **Non-Scope:** removing the alias; project CODEMAPs.
- **Regression Checks:** `codemap-test`, `project-init-test`, `ai-memory-link-test`, `ai-policy-lint`.
- **Reopen Conditions:** an active reference to `docs/DOTFILES_SITEMAP.md` or a broken `system-map` call.
- **Verification:** `codemap --check` and `system-map --check` both pass; `codemap --find` from a project root uses its `CODEMAP.md`.
- **Escalation Conditions:** a rename breaks another runtime's linking.
- **Result (2026-12-15):** PASS, run `RUN-20261215T090538Z-db2f0f3b`; three independent review rounds (GPT-6.2 Sol), final APPROVE WITH NITS, nit applied. Follow-up: delete the `bin/system-map` alias once every device has run `dotsync`.

### TASK-241: Device pages record the dotfiles version

- **Requirement:** REQ-CODEMAP-NAME follow-up: deleting the `bin/system-map` alias needs proof that every device synced past `cdec077b`; device pages record no version.
- **Risk Level:** R1.
- **Allowed Paths:** `TASKS.md`, `bin/device-register`, `bin/device-register-test`, `CODEMAP.md`.
- **Canonical Contract Owners:** `bin/device-register`.
- **Accepted Invariants:** no secret or private path in the committed page; `--dry-run` writes nothing.
- **Non-Scope:** deleting the alias; registering other devices.
- **Regression Checks:** `device-register-test`, `ai-policy-lint`.
- **Reopen Conditions:** a page shows a version the device did not have.
- **Verification:** the Identitas table has a `Dotfiles` row with the short commit and date, or says the checkout is not a Git repository.
- **Escalation Conditions:** the row would need network access.
- **Result (2026-12-15):** PASS, run `RUN-20261215T095107Z-fb1e2e85`; four independent review rounds (GPT-6.2 Sol), final APPROVE WITH NITS, nit applied. Device pages also carry a `command codemap` row; the alias-removal rule in `CODEMAP.md` fails closed.

### TASK-242: codemap-test holds as root

- **Requirement:** REQ-CODEMAP follow-up: `ci-local` runs the suite as root, where `chmod 555` blocks nothing, so the unwritable-directory case failed.
- **Risk Level:** R1.
- **Allowed Paths:** `TASKS.md`, `bin/codemap-test`.
- **Canonical Contract Owners:** `bin/codemap`.
- **Accepted Invariants:** `bin/codemap` unchanged; the case still proves a clean exit 2 with no temp left.
- **Non-Scope:** the four pre-existing root/container failures in other suites.
- **Regression Checks:** `codemap-test` as a user and as root (`ci-local`).
- **Reopen Conditions:** the case depends on file permissions again.
- **Verification:** the write failure is injected, so the case passes for any uid.
- **Escalation Conditions:** a fix needs `bin/codemap` changes.
- **Result (2026-12-15):** PASS, run `RUN-20261215T104234Z-64a35b2b`; verified as uid 0 in the `ci-local` image. The four other suites failing under `ci-local` (root container: `ai-hooks-install`, `ai-memory-link`, `heavy-run`, `ci-local`) are unchanged since `50cb81ed` and pass on hosted CI.

### TASK-243: ci-local passes on dotfiles

- **Requirement:** REQ-LOCAL-CI-PARITY (owner 2026-12-15: perfect what is not done): `ci-local` never passed here; pushes still depend on hosted CI.
- **Risk Level:** R2 (shared tooling: `heavy-run`, `ci-local`).
- **Allowed Paths:** `TASKS.md`, `CHANGELOG.md`, `CODEMAP.md`, `bin/heavy-run`, `bin/heavy-run-test`, `bin/ci-local`, `bin/ci-local-test`, `bin/ai-memory-link-test`, `bin/ai-hooks-install-test`.
- **Canonical Contract Owners:** `bin/ci-local`, `bin/heavy-run`.
- **Accepted Invariants:** hosted CI stays green; a root-only skip is reported as PARTIAL, never as a pass.
- **Non-Scope:** running act jobs as a non-root user.
- **Regression Checks:** each touched suite, `ai-policy-lint`, hosted CI.
- **Reopen Conditions:** `ci-local` fails on a clean HEAD for an environment reason.
- **Verification:** `ci-local` writes a pass stamp for dotfiles HEAD.
- **Escalation Conditions:** a fix needs a workflow change that alters hosted behaviour.
- **Result (2026-12-16):** PASS, run `RUN-20261215T153247Z-ce4c5917` (the implementation run `RUN-20261215T132759Z-750ae2a0` ended FAIL only because HEAD moved while `ci-local` needed committed SHAs). First `ci-local` pass stamp on `1ca0f346`; `ea21ab37`, the commit that archives this task, carries its own (2026-12-16 00:12 WIB). Scope also covered `bin/_ui-cdp.mjs` and `bin/resume-brief-test`. Independent review (GPT-6.2 Sol) of `296c2fee..1ca0f346` and of the closing surface hardened `ci-local`: a matrix slice that runs no job fails, `--job` only narrows the CI jobs discovery kept, a caller's `--matrix` disables auto-splitting, a value an `include` restores keeps its own run (development-spec-suite's Python 3.9 row), only act's exact cleanup-timeout line is forgiven, and `bin/_ui-cdp.mjs` drops Chrome's sandbox only as root with `UI_CDP_NO_SANDBOX=1`, which the `ci-local` image sets (`ci-local` passes it to no host job). Unverified: Playwright Chromium on a native ARM64 host.

### TASK-244: codemap is correct and cheap to consult

- **Requirement:** REQ-CODEMAP-AUTO (owner 2026-12-16: perfect `codemap` and make it active while development runs; research comparable tools on GitHub). Research and decisions: [codemap-auto-2026-12-16](../research/codemap-auto-2026-12-16.md).
- **Risk Level:** R2 (shared tooling: `bin/codemap` serves the dotfiles map and every project map).
- **Allowed Paths:** `TASKS.md`, `CHANGELOG.md`, `CODEMAP.md`, `docs/**`, `bin/codemap`, `bin/codemap-test`, `config/templates/CODEMAP.md`, `bin/project-init`, `bin/project-init-test`.
- **Canonical Contract Owners:** `bin/codemap`.
- **Accepted Invariants:** curated notes stay hand-written and only counts are rendered; `--check` stays the gate and writes nothing; no new dependency; a command reads or writes only the repository it resolved; `--brief` stays under 2,000 characters.
- **Non-Scope:** hooks and lifecycle wiring (TASK-245); writing a `CODEMAP.md` into a `~/Projects` repository (the owner decides per repository); Indonesian queries in `--find`.
- **Regression Checks:** `codemap-test`, `codemap --check --expect-profile dotfiles`, `project-init-test`, `ai-policy-lint`.
- **Reopen Conditions:** a ledger run, a fenced example, or a file outside every coverage pattern makes a current map fail; a command run inside an unmapped repository reads another repository's map.
- **Verification:** `codemap-test` covers each fixed defect and the two new modes (`--brief`, `--audit`), each case proven by a mutation.
- **Escalation Conditions:** a fix needs a change to the dotfiles profile rules or to a runtime's configuration.
- **Result (2026-12-16):** PASS, run `RUN-20261215T171928Z-c7ec123e`, which holds the independent review records (GPT-6.2 Sol); ten mutations of `bin/codemap` each fail `codemap-test`. `codemap --audit ~/Projects` found 57 repositories, none with a map. TASK-236 (finished 2026-12-09) was archived to make room in `TASKS.md`. Follow-up: TASK-245 wires `--brief` into session starts, `resume-brief`, and `delivery-ledger start`.

### TASK-245: codemap is active while development runs

- **Requirement:** REQ-CODEMAP-AUTO (owner 2026-12-16; research in [codemap-auto-2026-12-16](../research/codemap-auto-2026-12-16.md)). TASK-244 made `codemap --brief` the source.
- **Risk Level:** R2 (every session's hooks, the Pi extensions, and the task ledger).
- **Allowed Paths:** `TASKS.md`, `CHANGELOG.md`, `CODEMAP.md`, `docs/**`, `bin/resume-brief`, `bin/resume-brief-test`, `config/ai/hooks/**`, `config/ai/claude-hooks.json`, `config/ai/README.md`, `bin/ai-hooks-install-test`, `bin/delivery-ledger`, `bin/delivery-ledger-test`, `config/pi/extensions/**`, `config/pi/settings.json`, `config/pi/README.md`, `bin/pi-extensions-test`.
- **Canonical Contract Owners:** `bin/codemap` (content), `config/ai/claude-hooks.json` (session wiring), `bin/delivery-ledger` (task start).
- **Accepted Invariants:** read-only, capped, and fail-open: a missing, failing, or slow `codemap` never breaks a session, a brief, or a run; silent in a repository without a map and at `$HOME`; `delivery-ledger` stdout, exit codes, and evidence unchanged; `resume-brief --json` unchanged.
- **Non-Scope:** session hooks for Antigravity and OMP (they reach the map through `AGENTS.md`, `resume-brief`, and the ledger); making a map check mandatory; adding a map to any `~/Projects` repository.
- **Regression Checks:** `resume-brief-test`, `codemap-brief.test.sh`, `session-restore.test.sh`, `ai-hooks-install-test`, `delivery-ledger-test`, `pi-extensions-test`, `codemap --check`, `ai-policy-lint`.
- **Reopen Conditions:** a session or run fails or stalls because of the brief, or the brief appears in a repository without a map.
- **Verification:** a fresh Claude Code or Codex session (hook), a compact or resume (`resume-brief`), a Pi session (extension), and `delivery-ledger start` each show the brief in a mapped fixture repository and nothing in an unmapped one.
- **Escalation Conditions:** a runtime needs a new hook event or a change to its global configuration beyond the tracked hook manifest and Pi extension list.
- **Result (2026-12-16):** PASS, run `RUN-20261215T181337Z-7d089fb4`. Review: round 1 by GPT-6.2 Sol (CHANGES REQUIRED, fixed); later rounds by Claude Fable 5.2, named by the owner when Sol hit its usage limit, although it shares the implementer's model family (`config/pi/README.md` pairs across families); scope expanded to `config/ai/runtime-commands.txt` so installers link the new `pi-extensions-test`, and to `bin/ai-doctor` so its Codex hook line names `codemap-brief`. Hooks, `resume-brief`, the ledger hint, and the Pi extension are proven by their tests with fake sessions; Codex dispatch of `startup` and `clear` rests on its source (`codex-rs/hooks/src/events/session_start.rs`), and openai/codex#23817 reports `/clear` not firing. Reach per device: `dotsync` applies the Pi extension; the Claude Code and Codex hook needs `ai-hooks-install` (and `--runtime codex`) once per device, and Codex asks to trust it in `/hooks`.

### TASK-246: A pull rewires each device's AI CLI hooks

- **Requirement:** REQ-CODEMAP-AUTO follow-up (owner 2026-12-16: after a pull on another device, its AI CLIs adapt): `dotsync` reconciled context, skills, MCP, and Pi, but not hooks, so TASK-245's session brief reached Claude Code and Codex only after a manual `ai-hooks-install`.
- **Risk Level:** R2 (`dotsync` runs on every device).
- **Allowed Paths:** `TASKS.md`, `CHANGELOG.md`, `CODEMAP.md`, `README.md`, `docs/**`, `config/ai/README.md`, `bin/dotsync`, `bin/dotsync-test`.
- **Canonical Contract Owners:** `bin/dotsync` (post-pull reconciliation), `bin/ai-hooks-install` (hook wiring, unchanged).
- **Accepted Invariants:** only runtimes already set up on the device are touched (no new config file where a runtime is absent); a failed hook install fails the reconciliation and names the command, like the other steps; Codex trust stays a manual step.
- **Non-Scope:** retired `~/.claude-accounts` profiles (install.sh keeps wiring them); OMP and Pi hooks (none exist).
- **Regression Checks:** `dotsync-test`, `ai-hooks-install-test`, `codemap --check`, `ai-policy-lint`.
- **Reopen Conditions:** a pull leaves a configured runtime without the manifest's hooks, or creates a runtime config that was absent.
- **Verification:** `dotsync-test` shows autopull wiring Claude Code and Codex only where their config exists and failing with a named warning when the install fails.
- **Escalation Conditions:** the fix needs `ai-hooks-install` changes or touches a device file outside the hook configs.
- **Result (2026-12-16):** PASS, run `RUN-20261216T034615Z-080bef65`. `dotsync` (autopull and `dotsync pull`) now runs `ai-hooks-install` for Claude Code, Codex, Antigravity, and Devin wherever that CLI's config already exists, so TASK-245's `codemap-brief` hook reaches other devices on their next pull; Codex's one-time trust in `/hooks` stays manual. Four mutations of `bin/dotsync` each fail `dotsync-test`. No independent review: the owner did not order one for this follow-up and the boundary did not require it.
