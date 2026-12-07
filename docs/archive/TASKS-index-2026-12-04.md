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

## TASK-224: `ai-learn import` refuses unknown labels
- **Requirement:** REQ-KNOWLEDGE-CAPTURE (owner 2026-12-05: a pasted `Owner:` line was merged silently into `Regression check`; make import reject it).
- **Risk Level:** R1 (boundary escalated to R2).
- **Allowed Paths:** `bin/ai-learn`, `bin/ai-learn-test`, `docs/chatgpt-inbox.md`, `skills/local/continuous-learning/references/tooling.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-learn` (import parser).
- **Accepted Invariants:**
  - Every block the pre-existing import cases in `bin/ai-learn-test` accept still imports identically (bold labels, bullets, fences, wrapped lines, a repeated known label as content).
  - Inside a field and outside a code fence, an unindented line of the form `Label: ` — one to three words made of word characters other than ASCII digits and `_`, separated by whitespace or hyphens, first character not lower-case, compared after NFC normalisation, optionally behind blockquote/bullet/heading markers and `*` emphasis — that is not a known field stops the import, names the label and line, and leaves no candidate.
  - Indented lines, fenced lines and lower-case `label:` lines stay content, as does a plain `- Label:` bullet in a block whose own labels are not plain bullets (the pre-existing known-label rule). Text before the first field is dropped as before.
  - A fence opens with ``` or `~~~` (info string allowed, also behind `>` blockquote markers) and closes only with a bare run of the marker that opened it. This also applies to known labels: one inside such a fence is content.
  - The parser reads its input as UTF-8 under any locale.
- **Accepted open gaps (owner decision 2026-12-06, after 16 independent review rounds):**
  - The rule fails closed: an unusual line it matches (a bare `Owner:`, `Owner:*** x`, a label containing a modifier letter such as U+02BC) is refused and can be indented; apostrophes, ASCII digits and combining marks fall outside the label pattern, so such lines stay content.
  - Lines are split as Python `splitlines()` does; a label spanning a vertical tab, form feed or other line-boundary control character is not detected.
  - The plain-bullet classification is unchanged, so a block whose first label is a single-asterisk bullet (`- *Title:*`) counts as a plain-bullet block and its `- Owner:` bullets are refused.
  - Line markers are the set the known-label pattern already uses (`>`, `*`, `#`, `-`); a `+` bullet is not a marker, so `+ **Owner:**` stays content.
  - CommonMark fence length and indentation rules are not implemented.
- **Regression Checks:** `ai-learn-test`, `ai-policy-lint`.
- **Reopen Conditions:** an unknown label reaches a candidate, or a previously valid block is refused.
- **Non-Scope:** `capture` flags, a `methodology` scope for `ai-learn`, promotion, pre-existing known-label parsing and its tests.
- **Escalation Conditions:** the rule needs a change to `capture` validation or the candidate format.
- **Outcome (2026-12-06):** run `RUN-20261206T051918Z-9c59c276` PASS. An earlier run was closed BLOCKED: an independent reviewer (a separate CLI) ran 17 rounds without approving; its findings were fixed or, for exotic Markdown input, accepted by the owner as the open gaps above. The boundary review is recorded as the owner's acceptance, not as reviewer approval.

## TASK-225: Devin CLI runs the Git guard and loads the policy once
- **Requirement:** REQ-RUNTIME-GUARD-PARITY (owner 2026-12-06: a Devin session loaded the shared policy twice and ran without the Git guard, although Devin CLI supports `PreToolUse` hooks).
- **Risk Level:** R3 — hook wiring and the Git guard are safety controls.
- **Allowed Paths:** `bin/ai-hooks-install`, `bin/ai-hooks-install-test`, `config/ai/hooks/git-guard.sh`, `config/ai/hooks/git-guard.test.sh`, `bin/ai-doctor`, `bin/ai-doctor-test`, `config/ai/adapters/devin.md`, `config/ai/context/devin.md`, `config/ai/README.md`, `README.md`, `docs/DOTFILES_SITEMAP.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Protected Paths:** `config/ai/hooks/git-guard.sh`, `bin/ai-hooks-install`.
- **Canonical Contract Owners:** `bin/ai-hooks-install` (wiring); `config/ai/hooks/git-guard.sh` (decisions).
- **Accepted Invariants:**
  - `ai-hooks-install --runtime devin` merges only the `git-guard` `PreToolUse` entry (matcher `^exec$`) into the `hooks` key of the Devin user config; no other key's value is changed by intent (the file is re-serialised as JSON, as for every runtime).
  - Devin has no "ask": every guard `deny` and `ask` blocks (launcher exit 2, with the guard's block object for the reason). A safe command produces no hook output.
  - The launcher allows a command only when the guard exits 0 and its output is byte-for-byte the `git-guard:screened` token; a missing, non-executable, failing, hung (with coreutils `timeout`), empty, truncated or foreign-shaped guard blocks.
  - Other runtimes' decisions are unchanged, except that a guard that cannot read its payload, or whose text tool (`awk`, `sed`, `grep`, `tr`) is missing or fails, now asks (Claude), denies (Codex) or force-asks (Antigravity) instead of staying silent.
  - `--check` accepts only the canonical hook object (type, launcher, timeout) in a group whose matcher is `^exec$`; `ai-doctor` reports the wiring and warns when `read_config_from.claude` is not `false`.
  - The device config keeps its mode and access metadata; the backup is a byte copy with the same metadata; neither is written through a symlink or published when the file changed during the update.
- **Accepted open gaps (owner decision 2026-12-06, after 24 independent review rounds):**
  - The threat model is an honest but faulty guard and ordinary tool failures. A hostile or hanging filesystem, a misbehaving `cat`/`rm`/`mktemp`/`cmp`, and a writer or permission change racing the installer between its last re-read and the rename are outside it.
  - Replaced files are created by the invoking user: owner and group are not carried over (only mode, times and extended attributes). The backup is published before the final re-read of the config, so an update refused because the config changed can still have refreshed `.bak` with the content read at the start.
  - A mode change made to the config while the installer runs can be reverted to the mode read earlier; an ACL the temp file inherits from a directory default ACL is not removed.
  - The launcher path is `$HOME/dotfiles/...` for every runtime; `--dotfiles` selects the manifest, not the launcher path (pre-existing, shared by all runtimes).
  - Without coreutils `timeout` (stock macOS) a hung guard is not blocked (`# lazy:` in the source).
  - The launcher needs a writable temp directory and blocks every shell command without one.
  - A whitespace-only Devin command is blocked as unscreened; a foreign hook whose text imitates the Devin launcher makes the installer refuse until `--force`.
  - A text tool that exits 0 with subtly wrong output is not detected (only: missing, non-zero exit, empty `awk` output, a `grep` that cannot match a known positive).
  - Untested: a here-document that cannot be created (bash falls back from `TMPDIR` to `/tmp`).
  - `--force` replaces the whole matching group; payload-marker detection for Codex and Antigravity and the guard's text-matching limits are unchanged.
- **Regression Checks:** `ai-hooks-install-test`, `git-guard-test`, `ai-doctor-test`, `ai-policy-lint`, `ai-memory-link-check`, `system-map-check`.
- **Runtime Evidence:** live Devin print-mode probe in a scratch repository: a safe `git status` runs, `git commit --amend` is blocked by the hook, history unchanged.
- **Reopen Conditions:** a forbidden Git command runs in Devin with the hook wired, or the installer changes a Devin key other than `hooks`.
- **Non-Scope:** `memory-usage` and `session-restore` hooks for Devin; setting `read_config_from` from the installer; project-level `.devin/` hooks.
- **Escalation Conditions:** Devin's hook contract cannot express a fail-closed block.
- **Outcome (2026-12-06):** run `RUN-20261206T050931Z-42bf52d9` PASS; live Devin probe blocked `git commit --amend`. An earlier run (`RUN-20261206T033012Z-ed6b3099`) was closed BLOCKED: an independent reviewer (a separate CLI) ran 27 rounds across both runs without approving; the last rounds reported no violation of the core invariants, and the residual findings were accepted by the owner as the open gaps above. The boundary review is recorded as the owner's acceptance, not as reviewer approval.

## TASK-226: Keep skill discovery and SDK guidance tied to the installed project
- **Requirement:** REQ-SKILL-SOURCE-PRECISION (owner-requested follow-up to the 2026-12-06 skill audit).
- **Risk Level:** R1, guidance only.
- **Allowed Paths:** `skills/local/headless-shopify/SKILL.md`, `skills/local/hydrogen-development/**`, `skills/local/hydrogen-headless-tracking/SKILL.md`, `skills/local/cloudflare/SKILL.md`, `skills/local/cloudflare/.local-fork`, `config/ai/memory/skills.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** Hydrogen generation selectors; Cloudflare CLI selection and fork ledger; shared capability profile.
- **Accepted Invariants:** the installed Hydrogen generation (lockfile and exports) wins over registry tags, and no moving version is stated as current without its date; existing Wrangler projects stay on Wrangler, an unconfigured project defaults to `cf` unless Wrangler was requested, and migration needs an explicit request; the operator profile is distinct from the owned catalog and external skill links.
- **Regression Checks:** `skill-check`, `skill-map-check`, `ai-memory-route-test`, `ai-policy-lint`.
- **Reopen Conditions:** a moving dist-tag selects an existing storefront's generation, or a new-project example silently migrates a Wrangler app.
- **Non-Scope:** SDK installs, runtime synchronization, migration, deployment, router changes, a full re-sync of the Cloudflare fork.
- **Escalation Conditions:** a package install or runtime-link change becomes necessary.
- **Outcome (2026-12-06):** run `RUN-20261206T060847Z-5fd8d893` PASS (boundary PASS at R2). The patch was written in a separate session and worktree, then audited and integrated here; the first integration run (`RUN-20261206T052259Z-e453123f`) was closed BLOCKED. An independent reviewer (a separate CLI) ran 9 rounds across both runs without approving; every finding was applied, the last two without a re-review, and the owner accepted completion on that basis.

## TASK-227: Installers wire the Devin Git guard
- **Requirement:** REQ-RUNTIME-GUARD-PARITY (follow-up to TASK-225: a fresh device got the Devin guard only by hand).
- **Risk Level:** R1.
- **Allowed Paths:** `install.sh`, `install-macos.sh`, `bin/installer-link-test`, `README.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** platform installers.
- **Accepted Invariants:** both installers run `ai-hooks-install --runtime devin` only when an executable regular file named `devin` is on `PATH`; a device without Devin gets no Devin config file; the other runtimes' wiring lines are unchanged.
- **Regression Checks:** `installer-link-test`, `ai-policy-lint`.
- **Reopen Conditions:** a fresh install with Devin present leaves `ai-doctor` reporting the Devin guard unwired.
- **Non-Scope:** setting `read_config_from` from the installer; `dotsync` autopull.
- **Escalation Conditions:** the installer would have to edit a Devin key other than `hooks`.
- **Accepted open gap (owner decision 2026-12-06):** a hostile shell environment that poisons Bash's command hash table (e.g. `hash -p` via `BASH_ENV`) can make the guard see a `devin` that is not on `PATH`.
- **Outcome (2026-12-06):** run `RUN-20261206T080614Z-5cae8e21` PASS. An earlier run (`RUN-20261206T072050Z-f9a5e5ad`) was closed BLOCKED: an independent reviewer (a separate CLI) ran 9 rounds without approving; all findings in normal environments were fixed, and the owner accepted the gap above. The boundary result records the owner's acceptance, not reviewer approval.

## TASK-175: Cloudflare Asia-Pacific placement default
- **Requirement:** REQ-CLOUDFLARE-APAC (owner 2026-11-02: web projects for Indonesia/Asia use Cloudflare SEA/Asia/Singapore; understand the breakdown and improve the skill).
- **Risk Level:** R1.
- **Allowed Paths:** `skills/local/cloudflare/SKILL.md`, `skills/local/cloudflare/.local-fork`, `skills/local/cloudflare/references/apac-placement.md`, `config/ai/memory/preferences.md`, `CHANGELOG.md`, `TASKS.md`, `docs/DOTFILES_SITEMAP.md`.
- **Canonical Contract Owners:** `cloudflare` skill (product guidance); `memory/preferences.md` (owner default).
- **Accepted Invariants:** facts from current Cloudflare docs only; hints never presented as residency; no remote resource changed.
- **Regression Checks:** `skill-check`; `bin/system-map --check`; `ai-policy-lint`.
- **Reopen Conditions:** Cloudflare adds a finer Asian hint or an Asian jurisdiction; a project created with `--location apac` is found outside APAC.
- **Non-Scope:** migrating existing D1/R2 resources; deploys; commit/push.
- **Escalation Conditions:** any change to a live D1/R2/DO resource or deploy.
- **Outcome (2026-12-06):** implemented in `614aa616`; re-checked against the current D1, R2 and Durable Objects data-location docs (no finer Asian D1/R2 hint, no Asian jurisdiction), so no reopen condition holds.

## TASK-228: ai-deliver stops a worker on macOS
- **Requirement:** REQ-PERSISTENT-OBJECTIVE (hosted macOS CI 2026-12-06: `ai-deliver-test` failed in 3 cases with `PermissionError` from `os.killpg(pgid, 0)` in `Supervisor.kill`).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/ai-deliver`, `bin/ai-deliver-test`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-deliver` (worker lifecycle).
- **Accepted Invariants:** stopping a worker never raises out of the supervisor; a group that can no longer be signalled with `EPERM` after TERM/KILL counts as gone (on macOS a group whose members are only zombies answers `EPERM`); Linux behaviour unchanged.
- **Regression Checks:** `ai-deliver-test`, `ai-policy-lint`, hosted macOS `Self-test`.
- **Reopen Conditions:** a macOS run of `ai-deliver-test` fails in a stop/cancel/timeout case.
- **Non-Scope:** other macOS checks; CI workflow changes.
- **Escalation Conditions:** `EPERM` turns out to mean a live process we cannot signal.
- **Outcome (2026-12-06):** fixed in `13b8be97` (EPERM on stop) and `411eaac5` (gtimeout/Perl fallback for the check timeout); hosted macOS CI run `47631569108` green; closing run `RUN-20261206T093212Z-6195c937` PASS (CI result verified by command). Earlier runs were closed BLOCKED while waiting for that evidence or after a commit landed mid-run.

## TASK-096: TASK-080 tests depend on the caller's environment

- **Requirement:** REQ-CI-DETERMINISM (`5c6c1fb`: dotpush identity and macOS `/var`/`/private/var` fixture mismatch).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/dotpush-test`, `bin/dotsync-test`, `TASKS.md`, `.delivery/**`.
- **Canonical Contract Owners:** `runtime.readiness`.
- **Accepted Invariants:** assertions unchanged; `dotpush` still sees its own managed `home/gitconfig` (a file-wide `GIT_CONFIG_GLOBAL` broke three cases).
- **Regression Checks:** `dotpush-test` and `dotsync-test`, each also run with an empty `HOME`; Core runtime CI on both OSes.
- **Runtime Evidence:** implementation complete; local run `RUN-20260924T162918Z-e96c87ba` passed. Hosted Linux/macOS CI evidence: run `47631569108` (2026-12-06), both OSes green.
- **Reopen Conditions:** a caller's global git config or temp-dir symlink changes a verdict.
- **Non-Scope:** `bin/dotpush`, `bin/dotsync`.
- **Escalation Conditions:** isolation needs a subject change.
- **Outcome (2026-12-06):** closed on the hosted macOS evidence above.

## TASK-156: Memory precision
- **Requirement:** REQ-MEMORY-PRECISION.
- **Risk Level:** R2.
- **Allowed Paths:** run-bound router/access/lifecycle, tests, manifest, lesson/docs paths; [contract](../research/memory-focus-architecture-2026-10-29.md#accepted-delivery-contracts).
- **Canonical Contract Owners:** memory.routing/access/lifecycle.
- **Accepted Invariants:** execution first; explicit foreign references; path-only ≤1 file/40%; no inferred usage.
- **Regression Checks:** route/access/lifecycle/hook tests; policy lint.
- **Runtime Evidence:** slug/negative-reference probes.
- **Reopen Conditions:** isolation regression.
- **Non-Scope:** deletion, commit/push.
- **Escalation Conditions:** schema/authority change.
- **Accepted open gaps (owner decision 2026-12-07):** arithmetic detection is a word list, so an unlisted arithmetic phrasing still gets path-only selection (capped at one file and 40% of the budget); punctuation between a project name and a following negation is not recognised as negation. Both marked `# lazy:` / tested where fixed.
- **Outcome (2026-12-07):** fixes in `a554bcc2` (arithmetic path-only selection, negation after a project name). Implementation runs ended BLOCKED because the independent review kept listing heuristic gaps; the owner accepted them. Closing run `RUN-20261207T033910Z-8dff902b` PASS records the owner's acceptance, not reviewer approval.

## TASK-158: Writer and two-way language
- **Requirement:** REQ-TWO-WAY-LANGUAGE.
- **Risk Level:** R2.
- **Allowed Paths:** run-bound writer migration/references, communication memory/router, CORE/context/evals/maps/docs; [contract](../research/memory-focus-architecture-2026-10-29.md#accepted-delivery-contracts).
- **Canonical Contract Owners:** writer; communication memory.
- **Accepted Invariants:** preserve meaning/locale/history and parallel edits; no universal fluency claims.
- **Regression Checks:** metadata/map/links/workflow/context/hygiene, routing, dialogue review.
- **Runtime Evidence:** five-runtime discovery; semantic cases.
- **Reopen Conditions:** intent/register regression.
- **Non-Scope:** auto-promotion, commit/push.
- **Escalation Conditions:** new CORE methodology.
- **Outcome (2026-12-07):** rename, consumers, communication memory and routing verified on `main`; review-driven writer fixes in `2f775c1c`; the remaining finding (CORE stated Indonesian without saying it is a default) resolved on the owner's instruction by making Indonesian the default that an explicit reply-language request overrides, with contexts re-rendered. Closing run `RUN-20261207T034017Z-06888766`; the CORE change is the owner's decision, not reviewer approval.

## TASK-143: `ai-memory-harvest-test` intermittent macOS failure

- **Requirement:** REQ-PORTABLE-CHECKS (owner 2026-10-25: investigate the intermittent macOS failure).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/ai-memory-harvest-test`, `bin/ai-memory-harvest`, `TASKS.md`.
- **Canonical Contract Owners:** memory.harvest -> `ai-memory-harvest`.
- **Accepted Invariants:** investigation first; record the reproduced cause before any fix; Linux behavior unchanged.
- **Regression Checks:** `ai-memory-harvest-test` on Linux and on the hosted macOS runner.
- **Runtime Evidence:** a failing macOS run log and the passing rerun after the fix.
- **Non-Scope:** other macOS checks; CI workflow changes unless the cause lives there; commit/push.
- **Reopen Conditions:** the test fails again on macOS after the fix.
- **Escalation Conditions:** the failure cannot be reproduced after repeated macOS runs.
- **Outcome (2026-12-07):** closed as not reproduced (owner decision): `ai-memory-harvest-test` passed on hosted macOS in runs `47626380153`, `47628993494` and `47631569108` and on Linux; no fix was made. Reopen if a scheduled macOS run fails it.

## TASK-229: On-demand macOS mutation sweep
- **Requirement:** REQ-MUTATION-COVERAGE (owner 2026-12-07: give TASK-097 a way to sweep under macOS bash 3.2; no Mac in the fleet).
- **Risk Level:** R1.
- **Allowed Paths:** `.github/workflows/core-runtime.yml`, `TASKS.md`, `CHANGELOG.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** Core runtime workflow.
- **Accepted Invariants:** a `workflow_dispatch` choice input `mutation_subject` (default `none`, only listed subjects) runs `mutation-sweep --subject <subject>` on `macos-latest` with `/bin/bash` (3.2) first on `PATH`; push, pull request and schedule behaviour is unchanged; a dispatch with a subject skips the regular jobs; read-only token, no secrets.
- **Regression Checks:** `actionlint`, `ai-policy-lint`, one hosted dispatch.
- **Reopen Conditions:** a push or schedule run changes jobs, or the sweep runs a non-3.2 bash.
- **Non-Scope:** running sweeps on Linux CI; raising the mutation cap.
- **Escalation Conditions:** the sweep needs secrets or write access.
- **Outcome (2026-12-07):** `89a1914c`; dispatch runs `47744425970` (found 4 survivors, bash 3.2.57 confirmed) and `47744786154` (subject fully covered); push and schedule jobs unchanged (the dispatch skipped them).

## TASK-230: Encrypted off-device backup of `~/.config/ai-local`
- **Requirement:** REQ-DEVICE-LOCAL-RECOVERY (owner 2026-12-07: the device-local store holds secrets and access notes with no copy off this disk).
- **Risk Level:** R2 — handles secrets.
- **Allowed Paths:** `bin/ai-local-backup`, `bin/ai-local-backup-test`, `config/ai/runtime-commands.txt`, `docs/DOTFILES_SITEMAP.md`, `config/ai/README.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-local-backup`.
- **Accepted Invariants:** the archive is `age`-encrypted to a public key, so creating one needs no password and nothing secret on the command line; plaintext never touches disk; rebuildable caches (`recall`, `memory-usage`, `venvs`, `backups`) are excluded; archive and key files are mode 0600; `verify` decrypts and lists the archive without extracting; the private key is written once, outside `ai-local` and never into a repository; no network or cloud call.
- **Regression Checks:** `ai-local-backup-test`, `ai-policy-lint`, `system-map-check`.
- **Reopen Conditions:** an archive holds plaintext, an excluded cache, or a file readable by others.
- **Non-Scope:** automatic upload, scheduling, cloud storage.
- **Escalation Conditions:** recovery would need the private key to live on this disk permanently.
- **Accepted open gap (owner decision 2026-12-07):** a key directory inside a bare Git repository is not detected by `init`.
- **Outcome (2026-12-07):** `505e0dd5`; a real backup of this device was created and verified. Independent review did not approve in 2 rounds; its findings were fixed except the gap above, which the owner accepted.

## TASK-232: Codex runs through the shared gateway on owner devices
- **Requirement:** REQ-RUNTIME-ROUTING (owner 2026-12-07: for now every owner device routes Codex through the shared gateway, not its own login).
- **Risk Level:** R1.
- **Allowed Paths:** `bin/ai-doctor`, `bin/ai-doctor-test`, `config/ai/memory/environment-ai-runtimes.md`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `ai-doctor` (runtime report); shared runtime memory.
- **Accepted Invariants:** `ai-doctor` reports Codex as healthy only when `~/.codex/config.toml` names the shared gateway as its top-level `model_provider`, and otherwise warns how to fix it; it never reads or prints keys from that file; a stale Codex login no longer counts as readiness; dotfiles still never writes the Codex config.
- **Regression Checks:** `ai-doctor-test`, `ai-policy-lint`, `ai-memory-route-test`.
- **Reopen Conditions:** a device with Codex on its own login reports healthy.
- **Non-Scope:** writing `~/.codex/config.toml`; other runtimes.
- **Escalation Conditions:** the owner lifts the temporary rule.
- **Outcome (2026-12-07):** `ai-doctor` reports Codex readiness from its configured provider; the rule is recorded in shared runtime memory. Verified on this device (healthy) and by fixtures for both cases.

## TASK-231: Backup also carries SSH keys and project env files
- **Requirement:** REQ-DEVICE-LOCAL-RECOVERY (owner 2026-12-07: SSH keys and project `.env` files had no off-device copy).
- **Risk Level:** R2 — handles secrets.
- **Allowed Paths:** `bin/ai-local-backup`, `bin/ai-local-backup-test`, `CHANGELOG.md`, `TASKS.md`, `docs/archive/TASKS-index-2026-12-04.md`.
- **Canonical Contract Owners:** `bin/ai-local-backup`.
- **Accepted Invariants:** `create` adds `~/.ssh` and every `.env`, `.env.<name>` and `.dev.vars` file under `~/Projects` (not inside `node_modules`, `.git`, `dist` or `.wrangler`, not `*example*`/`*sample*`/`*template*`) to the same encrypted archive, under their path relative to `$HOME`; CLI login stores are not included; every TASK-230 invariant still holds.
- **Regression Checks:** `ai-local-backup-test`, `ai-policy-lint`.
- **Reopen Conditions:** an archive misses `~/.ssh` or a project env file, or contains an excluded one.
- **Non-Scope:** CLI login stores; automatic upload.
- **Escalation Conditions:** none expected.
- **Accepted open gap (owner decision 2026-12-07):** a symlink to a single key or env file inside `~/.ssh` or `~/Projects` is not followed (marked `# lazy:`).
- **Outcome (2026-12-07):** `041caf0c`, plus build output (`dist`, `.wrangler`) excluded on the owner's request; a real backup of this device carried `~/.ssh` and every project env file. Independent review did not approve in 2 rounds; its findings were fixed except the gap above, which the owner accepted.
