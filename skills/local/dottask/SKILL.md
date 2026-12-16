---
name: dottask
description: >-
  Operate dottask (tasks, projects, DAG flow, IDR expense/reimburse ledger) via dottask CLI or MCP; sole operational write path. Not Web App edits. Triggers: dottask, catat expense, buat task, TSK-, TRX-.
---

# dottask

Internal task + IDR ledger app at `https://dottasks.vercel.app` (prod) — repo `~/Projects/dottask`, contracts in its `AGENTS.md`/`PRD.md`/`STATUS.md`. All operational writes go through the `dottask` CLI (`~/dotfiles/bin/dottask`, `DOTTASK_REPO` override), the local stdio MCP (`dottask mcp`), or the Remote HTTP MCP (`https://dottasks.vercel.app/api/mcp`) — never the browser, never hand SQL.

Canonical operator guide: `GET https://dottasks.vercel.app/guide` (device-token gated `text/markdown`; fetch with a `dtk_live_` bearer, e.g. `secrets-env get DOTTASK_DEVICE_TOKEN`). Source file `docs/agent-guide.md` in the repo — update it there and redeploy.

## Auth, endpoints & MCP

- **Token resolution:** on `~/dotfiles` hosts, `packages/cli/src/config.ts` enforces **`secrets-env`-only** lookup (`secrets-env get DOTTASK_DEVICE_TOKEN`) and ignores any `DOTTASK_DEVICE_TOKEN` environment variable. Never print the token, pass it on argv, or store it elsewhere. Missing/malformed → `device add` via `scripts/dottask-admin.ts` on a host trusted with `DATABASE_URL` (owner approval).
- **Remote HTTP MCP (zero-install, 17 tools):** `https://dottasks.vercel.app/api/mcp` (Streamable HTTP MCP with `Authorization: Bearer <dtk_live_...>`). Use this on hosts where `~/Projects/dottask` is not cloned (otherwise `bin/dottask` exits `1` unless `DOTTASK_REPO` is set). Local stdio alternative when the repo is cloned: `dottask mcp` (same 17 tools). `ai-mcp-sync` registers it in the AI runtimes only on devices where the `dottask` dot-eco module is enabled (`dot-eco enable dottask`, then `ai-mcp-sync`) and removes it elsewhere.
- `DOTTASK_API_URL` overrides the production default (`https` only; loopback `http` for tests). `.dottask.json` `{"project":"<slug>"}` at a repo root binds the default project.
- Members: `ongki` (admin), `feri` (member), `faiz` (viewer, web-only). A `viewer` can never own a device.

## Guardrails (mandatory)

1. **Dedup before create** — `dottask task list --project <p>` / `dottask finance list` first; do not double-enter a task or ledger row.
2. **Confirm before sending** — any `finance expense|income|transfer` ≥ `Rp 1.000.000`, any `finance void`, and any `settle-reimburse` need explicit owner confirmation in the same turn (state amount + target).
3. **Always report codes** — echo the `TSK-*`/`TRX-*`/`PRJ-*`/`ATT-*` code back; never answer with titles alone.
4. **`--key` idempotency** — pass a stable `--key` when retrying a finance mutation after a timeout; never blind-retry a money write.
5. **Ledger integrity** — corrections only via `finance void <TRX-n> --reason "<text>"`; never suggest SQL deletes or edits.
6. **Attachments & categories** — attachments are restricted to `jpg`/`png`/`webp`/`pdf` `<= 15 MB` and served via `/files/att-NNNN/<slug>` (raw `blob_url` is never exposed). Ledger `--category` is a fixed enum: `infra`, `ai_tools`, `domain`, `client_payment`, `ops`, `other`.

## Daily commands

```sh
dottask whoami                                    # verify member, device slug, hostname_mismatch: false
dottask summary                                   # tasks, blockers, balances, pending reimburse

# Projects & wallets
dottask project list | create <slug> --name "<n>" [--kind internal|client|ops] [--budget <idr>] | update <slug> ...
dottask wallet list | create <slug> --name "<n>"

# Tasks & dependencies
dottask task list [--project p] [--status s] [--assignee m]
dottask task show <TSK-n>
dottask task create "<title>" --project <slug> [--assignee m] [--priority p] [--depends-on TSK-n]
dottask task update <TSK-n> --status done [--note ".."] [--attach <path>]
dottask task dep <TSK-n> <TSK-m> [--remove]

# Finance ledger (--wallet and --reimburse are mutually exclusive; --category applies to both)
dottask finance expense <idr> "<desc>" [--wallet w | --reimburse [--member m]] [--category c] [--project p] [--task TSK-n] [--allow-overdraft] [--attach <path>] [--key k]
dottask finance income <idr> "<desc>" --wallet <w> [--category c] [--project p] [--key k]
dottask finance transfer <idr> --from <w> --to <w> [--key k]
dottask finance settle-reimburse <member> --wallet <w> [--key k]
dottask finance list [--pending] [--reconcile]    # --pending: unsettled reimburse; --reconcile: OK/DRIFT
dottask finance void <TRX-n> --reason "<text>" [--key k]

# Attachments, exports & stdio MCP
dottask attach <TSK-n|TRX-n> <path>
dottask export pdf|csv <export-path> --out <file>
dottask mcp                                       # stdio MCP server (17 tools)
```

## CLI contracts & failure handling

- **Output & Rupiah parsing:** output is automatically JSON when `!process.stdout.isTTY` (pass `--json` to force JSON on a TTY). Amount arguments accept Rupiah shorthand (`parseRupiah`: `332000`, `332.000`, `Rp 332.000`, `332rb`, `1,5jt`).
- **Exit codes:** `0` ok, `1` API error, `2` usage, `3` config, `4` auth (`401`/`403`).
- `401` (exit `4`) → token revoked/unknown: `device list` via admin script; revoke + re-add, update `secrets-env`.
- `423` → member PIN locked (15 min): wait, or `member reset-pin` via admin script.
- Probe health before blaming the CLI: `curl -fsS https://dottasks.vercel.app/api/health/db` (`OBSERVABILITY.md` runbook).
