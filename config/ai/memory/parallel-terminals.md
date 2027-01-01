# Parallel AI terminals (shared machine)

> Moved verbatim from `development.md` on 2026-11-10 (TASK-207) so it is loaded only for heavy-job questions.

Several AI terminals and projects run on one machine (first measured on `rich`: 8 threads, 31 GB). Without coordination their builds, test suites and browsers stack, a shared test database gets mixed state, and everything slows (99ribu, 2026-11-05: a full suite took hours, parallel runs timed out each other, a rebuild under a running suite broke it). Rule: heavy work goes through `heavy-run`; light work (editing, git, one-file checks, reading) never waits.

- `heavy-run [--lock NAME] [--label WHY] [--wait-max S] [--timeout S] -- <cmd>`: takes a machine-wide pool slot (default `max(2, cores/4)` = 2 on `rich`; `heavy-run --status` prints this device's pool; `AI_HEAVY_SLOTS` overrides) and, with `--lock`, a named exclusive lock across all terminals. Locks are kernel `flock`s, released when the job dies, so there are no stale locks; the job runs at nice 10 so interactive work stays responsive. `heavy-run --status` shows who holds what and who waits. Nested calls inside a job run directly.
- Per-repo capacity: `--repo NAME` (default: detected from `git rev-parse --git-common-dir`, shared across linked worktrees) and `--repo-slots N` (or `AI_HEAVY_REPO_SLOTS_<REPO>` / `AI_HEAVY_REPO_SLOTS` in env or `~/.config/ai-local/capacity.env`) cap concurrent heavy jobs per repository without starving other repositories; repo slots acquire after named locks and before the global pool slot.
- Lock names: one per shared resource, `<repo>-env` for a repo's built server + local/test databases (builds, migrations, integration and browser suites all take it; a build must never replace `.next` under a running suite). Repos expose it as an npm script that degrades to a plain run when `heavy-run` or the machine is absent (CI, Docker build): 99ribu `scripts/heavy.sh` behind `npm run build`, `test:integration`, `test:browser`, `test:file`.
- Never start a second suite on the same database, and never run integration and browser suites together. A direct `node --test <file>` also counts: use the repo's wrapper (`npm run test:file -- <file>`) or `heavy-run --lock <repo>-env -- node --test <file>`.
- Do not wait by polling or sleeping in a loop: start the job in the background and use the runtime's background-completion notice; waiting for a lock costs no tokens.
- Prefer targeted selectors over the full suite while developing (`--case=...`, `test:file`); run the full suite once per change set, alone. When a run fails on timeouts, check `heavy-run --status` and `uptime` first, then rerun the failing files alone before calling anything a regression or pre-existing. Compare against old code only with a database that has not been migrated forward, otherwise the comparison shares the new code's behaviour.
- Local CI (2026-12-11, hosted GitHub Actions blocked by billing): `ci-local` runs a repo's own push/pull_request workflows with `act` in Docker on a temporary clone of one exact commit, under `heavy-run --lock <repo>-env --lock ci-local-docker`, and stamps a pass per SHA (`ci-local --status <sha>`); `ci-local --install-hook` adds a pre-push gate. Deploy workflows/jobs are skipped unless named. The act image runs jobs as root with no Google Chrome or preinstalled PostgreSQL, so suites that need a non-root user (embedded-postgres) or Chrome fail locally for environment reasons. Timeouts usually mean CPU contention: rerun alone before calling it a regression.
- Browser work: `heavy-run --browser --lock <repo>-env -- pnpm exec playwright test` at the outermost level. One shared browser-e2e lock across repos; direct Playwright defaults to one worker (two maximum). Set one worker in opaque scripts yourself. Run MCP checks sequentially; they bypass shell locks. A test database that grows past ~500 MB slows backup/restore drills; recreate it from migrations when convenient.
- Test databases: `ai-testdb` runs one shared Postgres per major version on tmpfs with durability off (`127.0.0.1:554<major>`, trust auth, data lost on restart by design). Migrate once into a template (`ai-testdb create <repo>_tpl`), then each suite run gets its own clone: `ai-testdb run <repo> --from <repo>_tpl -- <suite>` sets `DATABASE_URL` (or `--env VAR`) and drops the clone afterwards. A clone isolates only the database: keep `--lock <repo>-env` while runs still share a build directory (`.next`), a server, ports or temp files; drop it only when every one of those is per-run too. Trust auth on loopback is not a security boundary: never point dev, production or customer data at it; dev databases stay in each project's own container.
- Capacity per device: `ai-capacity` sizes AI work from that machine's RAM and CPU and its own measured costs (`ai-capacity measure`: PSS of each terminal's cgroup and of subagents; learned peaks kept in `~/.config/ai-local/capacity-costs.json`). `ai-capacity apply` writes only device-local limits and says which are enforced: heavy-run slots and one shared memory cap for heavy jobs (`ai-heavy.slice`, systemd) are enforced; pi-subagents caps children per run and background runs per session (foreground runs and explicit overrides are not capped); terminals and the machine-wide subagent total are targets. Re-run `apply` on each device and after hardware changes; `ai-capacity status` compares live load. On `rich` (31 GB, 8 threads, measured): 4 terminals comfortable, 5 max, one project each; about 8 subagents at once across terminals, 3 per terminal; 2 heavy jobs; 1 browser e2e. systemd-oomd kills a whole terminal cgroup under memory pressure (2026-11-01: 140 processes): stay inside the plan and close idle terminals, whose language servers stay resident (1.7-2.2 GB on a big TypeScript repo).
- Heavy jobs run in `ai-heavy.slice` (`CPUWeight=20`, `MemoryHigh=40%` per job): full speed when the machine is idle, but agents, editors and shells win under contention. `AI_HEAVY_NO_SCOPE=1` disables it. When a job ends or times out, everything left in its process group (servers or watchers started with `&`) is stopped too; never daemonize (setsid) under it. Nested `heavy-run` inside a job only reuses locks the outer job holds; asking for another lock fails, so put every lock on the outer call.
- Cleanup: let Linux tmpfiles age out eligible temp files. Give disposable fixtures their own temp directory, clean it on exit and prevent tool downloads in test HOMEs. Review cache sizes when space is low; use native prune tools with approval, never a blanket scheduled wipe. See `docs/parallel-ai-dev-machine.md` §3.
- Before machine maintenance, a force close or a long pause: `dev-freeze` (exit 1 and INCOMPLETE rows if any artifact failed; it copies untracked files such as `.env` as they are, so keep snapshots private and delete old ones): bundle of all refs, uncommitted patches, untracked files, dirty worktrees, per-repo `RESUME.md`, `INDEX.md`; default `/data/backups/dev-freeze-<time>/`; and ask each running terminal to checkpoint its repo notes (STATUS, log, ledger) without starting new work.


---


## Lesson: A dev server started as a background job ignores kill -INT; end its process group

### Symptom
kill -INT of the dev-local script's PID left wrangler and workerd running and the port still listening, although the script handles SIGINT.

### Root cause
A command started with & in a non-interactive shell has SIGINT ignored, and its children (npm exec, wrangler, workerd) inherit that, so the SIGINT the script forwards to them does nothing.

### Durable invariant
Stop a background server by signalling the process group this session created, never a single PID and never by port or name.

### Fix
Record the group id of the job's shell and send kill -TERM -- -PGID, then confirm the group is empty and the port is free.

### Regression check
ps shows no process with that PGID and ss shows the port is not listening.

> Promoted from a reviewed local candidate on 2026-12-06.
