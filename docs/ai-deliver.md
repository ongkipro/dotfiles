# ai-deliver — persistent objective execution

`ai-deliver` runs one owner-authorized objective through its accepted task graph
until every bound task has ledger `PASS` evidence and a final integration run
passes. It continues without "continue" prompts and stops only for completion,
cancellation, an exhausted budget, a contract change, or a genuine blocker
(TASK-218, REQ-PERSISTENT-OBJECTIVE).

## Authority — what it owns and what it never owns

| Concern | Owner |
|---|---|
| Accepted work and dependencies | `TASKS.md` contracts (`Depends On`, `Allowed Paths`, `Regression Checks`) |
| Task state (READY / WAITING / PASS) | derived by `resume-brief --json`; ai-deliver keeps only its own run status per bound task, never a second queue |
| Evidence, boundary, `PASS` | `delivery-ledger` — one run per task attempt series, one integration run per objective |
| Worker launch | `ai-ask --write --json` (Claude Code, Codex), which refuses the main checkout |
| Process lifecycle, objective binding, retries, recovery | `ai-deliver`, in `<git-dir>/ai-deliver/` (device-local, never committed) |

Completion is never taken from a worker. A task completes only when the ledger
accepts `finish --result PASS`: every required check executed and passing
against the current surface, the boundary `PASS` (or approved review), and the
worker's completion line present. A worker that exits 0 without that line has
stopped early and is resumed with feedback; a `DONE` with failing checks is
retried; exit codes alone mean nothing.

## Running an objective

```bash
git worktree add ../myrepo-objective -b objective/cart   # never the main checkout
cd ../myrepo-objective
ai-deliver start --dry-run --objective "Cart v2" --task TASK-12 --task TASK-13   # bound plan, writes nothing
ai-deliver start --objective "Cart v2" --task TASK-12 --task TASK-13 \
  --runtime claude --detach
ai-deliver status            # or --json
ai-deliver pause | resume | cancel
```

Preflight refuses to start (exit 2, nothing written — also when the ledger cannot be verified or `.delivery/` is missing) unless every bound task
has a requirement, a risk level, backticked `Allowed Paths`, and backticked
`Regression Checks` that resolve to commands (`bin/<name>`, a repository path,
a command on `PATH`, or an explicit `--check NAME=CMD`). Dependencies outside
the objective must already have ledger `PASS`; tasks with `PASS` are not run
again but their checks still run in integration.

## Lifecycle

Objective states: `READY`, `RUNNING`, `VERIFYING`, `RETRYING`, `PAUSED`,
`BLOCKED`, `COMPLETED`, `CANCELLED`, `FAILED`. They describe the supervisor,
not repository task status.

1. Pick the first bound task whose bound dependencies completed. A dependency
   that failed or blocked blocks its dependents; independent tasks continue.
2. `delivery-ledger start` with the contract's surface, its protected paths
   plus `PRD.md`, `DECISIONS.md`, `docs/adr/**`, `docs/spec/**`, and every check
   bound with `--require-check`. Files produced by earlier tasks of the same
   objective are accepted only while their fingerprint is unchanged; your own
   pre-existing dirty work is never accepted automatically.
3. Launch one worker with the contract, the rules, and earlier feedback.
4. Verify: contract/governance digest, executed checks (`record --command`),
   `check-boundary`, UI evidence for browser-visible changes, independent
   review when the ledger says `REVIEW_REQUIRED`, then `finish --result PASS`.
5. On failure, feed the failing output back and retry inside the same ledger
   run, up to `--max-attempts`.
6. When every task is done, an integration run re-executes every bound check
   (plus `--integration-check`) against the delivered surface. A task whose
   check regressed is reopened; a failing check no task owns blocks.

## Recovery and safety

- One supervisor per repository (lock in the git common dir; a second one exits 3).
- Every ledger step checks that the active run is the one ai-deliver started for
  the task, and completion requires that run to end in `PASS`; a worker that
  finishes, swaps, or edits ledger runs blocks the objective instead.
- State is written before and after every launch. A restarted supervisor kills
  an orphaned worker it recorded (pid, process group, start time), reuses the
  open ledger run (or adopts its own run started just before a crash — only the
  task it announced beforehand, with exactly the boundary it would bind), keeps a
  `PASS` the ledger already holds, and verifies before relaunching — it never
  trusts memory or conversation history.
- A `CANCELLED` or `FAILED` stop finishes the open ledger run it owns (`BLOCKED`
  or `FAIL`); `PAUSED` and `BLOCKED` keep it open for `resume`. `cancel` refuses
  an objective that is already final, and must run in the supervisor's worktree.
- `resume --accept-contract-change` closes a run started under the old boundary
  and starts a new one under the accepted contract.
- A foreign active ledger run, a moved HEAD, or a changed contract/ADR stops the
  objective (`resume --accept-contract-change` re-binds after the owner reviews).
- Rate limits and missing providers stop without consuming retries or the launch
  budget; `resume`
  continues after the limit resets. Limits are never worked around.
- ai-deliver never stages, commits, pushes, deploys, reads secrets, or discards
  files. Cancel kills the worker and leaves every file as it is.

## Limits

- Sequential, one worker per repository. Parallel children stay with
  `delivery-ledger start-child` under a human or OMP conductor.
- Claude Code workers run in `acceptEdits` mode, so they edit but cannot run
  shell commands; ai-deliver runs the checks and feeds results back. Codex
  workers run in `workspace-write` and may run checks themselves. On Ubuntu with
  `kernel.apparmor_restrict_unprivileged_userns=1` the Codex sandbox cannot start
  (`bwrap: loopback: Failed RTM_NEWADDR`) until the owner installs
  `config/apparmor/codex-sandbox` (sudo, once per device; commands in the file).
  It grants user namespaces to the Codex binary only. Without it the worker
  reports BLOCKED and ai-deliver stops.
- Cost telemetry is exact only for Claude Code (`total_cost_usd`); Codex reports
  tokens; `--max-cost-usd` counts only reported cost.
- A later task that edits a file an earlier task produced touches accepted
  dirty work, which the ledger always sends to independent review. Without
  `--reviewer` the task stops as BLOCKED (review). Pass `--reviewer` at start, or
  `ai-deliver resume --reviewer RUNTIME` later, only when the owner explicitly asked
  for a reviewer (`config/ai/CORE.md`, Independent review routing).
- The automated reviewer gets the whole change, never a cut one. Changes of
  61,440 bytes or more are not sent: the task stops `BLOCKED` (`review`); review it by
  hand or split the task. A changed file with NUL bytes (binary), staged or not,
  stops it the same way. A new untracked symlink is shown as its target path, not
  followed.
- The automated reviewer is a separate agent process; the ledger records it but
  cannot prove its independence beyond the separate identity. `--reviewer claude`
  and `--reviewer codex` run plain read-only `ai-ask claude|codex`, not the
  `ai-ask review FAMILY` route that `config/ai/CORE.md` prescribes. Never choose the
  worker's own runtime as reviewer.
- A supervisor killed in the instant between launching a worker and saving its
  pid leaves that worker untracked; the next supervisor cannot kill it.
- `resume-brief --json` lists `###` task contracts only — the records ai-deliver
  can bind; bullet notes and discounted runs stay in the text brief.
- Validated runtimes are listed in `CHANGELOG.md`; parity is claimed only for
  runtimes that actually completed an objective.
