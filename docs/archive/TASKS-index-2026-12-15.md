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
