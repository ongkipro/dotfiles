# Status — dotfiles

Updated: 2026-12-30
Status: Active configuration repository
State: READY

## Current state

`TASKS.md` owns accepted pending work. `.delivery/` owns immutable execution
evidence and the current projection (`.delivery/current.json`: last run,
observed HEAD). No implementation claim is inferred from chat or memory.

## Active work

No active run is asserted by this file. Read `.delivery/current.json` and the
referenced run evidence.

## Handoff (2026-12-30): memory recall and private lease

- **State:** the change is described at the top of `CHANGELOG.md`. The self-test suites
  pass on `dot`, except that `ai-capacity-test` needs `AI_HEAVY_SLOTS` unset; `dot`
  exports it.
- **OMP:** removed from `dot`, `teman` and `rich` on 2026-12-30 at the owner's request.
  The repository still supports it, so a sync recreates its small `~/.omp/agent` links.
- **Done:** TASK-263 (`docs/archive/TASKS-index-2026-12-30.md`): local changes in
  dotfiles no longer pause private memory.
- **Next action:** none for this work. Other devices get it with their next pull.
- **Waiting for the owner:** whether to install Obsidian (needs `sudo`).

## Handoff (2026-12-23)

Checkpoint for the next agent. Evidence lives in `.delivery/`, the archived
contracts, and hosted CI, not here.

- **Completed work through TASK-260:** `docs/archive/TASKS-index-2026-12-16.md`,
  `-17.md` and `-18.md`; later changes: `CHANGELOG.md` and `git log`; last
  ledger run: `.delivery/current.json`. Hosted CI for the current HEAD is not
  asserted here.
- **To check:** `resume-brief`, `ai-doctor --self-test`, `codemap --check`,
  `codemap --audit ~/Projects`, `ci-local --status <sha>`.
- **Open, owner decision** (last checked 2026-12-16 on rich): the 99ribu-cf map
  pilot (`CODEMAP.md`, 74 entries, `--check` passes; an `AGENTS.md` pointer; a `README.md` row) is uncommitted in
  worktree `~/Projects/.worktrees/99ribu-cf/codemap` (branch `codemap` from
  `main` `d59bbca`) on rich; 99ribu-cf gates commits on the owner, and its
  `STATUS.md` file count needs +1 after a merge. The other 56 repositories under
  `~/Projects` have no map yet. TASK-240's `bin/system-map` alias goes once every
  device page shows the rename.
- **Per device:** Codex asks once in `/hooks` to trust `codemap-brief`; Pi loads
  `codemap-brief.ts` in new sessions.
- **Caveats:** TASK-245 rounds 2-4 were reviewed by Claude Fable 5.2, named by
  the owner while GPT-6.2 Sol was rate-limited (same family as the
  implementer). No live Codex session proved `startup`/`clear` dispatch
  (openai/codex#23817). TASK-246 had no independent review (not ordered;
  boundary PASS at R2).

## Blockers

None recorded here. Task-specific blockers belong to their delivery evidence.

## Implemented surfaces

Completed task contracts are archived under `docs/archive/`; the ledger owns
their completion and review evidence. Usage and limits of the current surfaces
(verified learning, curated recall, allowlisted scheduling, reviewed skill
updates, the generated code map) live in `docs/adaptive-ai-system.md` and
`CODEMAP.md`; adoption notes in `CHANGELOG.md`. These statements
do not imply publication, enabled jobs, provider availability, or
native-runtime parity. Checkpoint and mobile features remain deferred.

## Verification evidence

Use repository-native checks (`ai-doctor --self-test`, `ai-policy-lint`,
`codemap --check`) and the delivery ledger. This file owns workflow state
only; it is not test evidence. Hosted CI/macOS and live operations remain
outside local results.
