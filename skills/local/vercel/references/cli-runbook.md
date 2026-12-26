# Vercel CLI runbook

Flags verified against local Vercel CLI 69.10.0 (native binary default on macOS/Linux x64/arm64 since 65.4.0) on 2026-12-26. When a flag is missing or behaves differently, trust the local `--help` and https://vercel.com/docs/cli. Open only the section the current step needs.

## Step 1: Inspect Project State First

Run non-interactive checks before proposing deployment commands:

```bash
# 1. Check CLI availability and auth status (since CLI 65.0.0, --json includes teams, cliVersion, and linkedProject; --cached reads offline last-seen username which may be stale)
vercel whoami --json 2>/dev/null

# 2. Check git remote
git remote get-url origin 2>/dev/null

# 3. Check existing project linkage (either file indicates linked state)
cat .vercel/project.json 2>/dev/null || cat .vercel/repo.json 2>/dev/null

# 4. List available teams (when authenticated)
vercel teams list --json 2>/dev/null

# 5. Before any consequential read or mutation: confirm the resolved owner + project
vercel project inspect --non-interactive --json
```

**Guardrail:** Always pass `--non-interactive` to `vercel project inspect` — the bare command can prompt or enter a linking flow; with the flag it only resolves existing context. (CLI 62 makes `--non-interactive` the default when it detects an agent; pass it anyway so behaviour does not depend on detection.) Stop on `link_required` or an owner/project mismatch and ask; never auto-link. Never run bare interactive `vercel link` in an unlinked directory. Being inside an app subdirectory is not proof of the target project (a non-interactive repo link can fall back to the sole configured project).

## Step 2: Project Linking

Vercel supports two linking models:

Linking writes local state; do it only after the user confirms the target team and project.

### A. Single-Project Linking (default, explicit target)
```bash
vercel link --yes --scope <team-slug> --project <project-name-or-id>
```
- Creates `.vercel/project.json` with `projectId` and `orgId`. `--project` is required for a non-interactive link to an existing project; without it `-y` may create or guess a project. (`--team` was deprecated and removed from `link --help` in CLI 65.4.0; use global `--scope`.)

### B. Repository-Based Linking (monorepos)
```bash
vercel link --repo --scope <team-slug>
```
- Creates `.vercel/repo.json` (`orgId`, `remoteName`, directory→project map) by matching the git remote, which handles several projects in one repo.
- `--repo` is labelled **alpha** in CLI 62 help, and per-directory `.vercel/project.json` links take precedence over it — check which file wins before trusting the resolved project.

## Step 3: Deployment Workflows

### 1. Preview Deployment (Standard CLI)
Run non-blocking deployments so the terminal returns immediately with the URL:
```bash
vercel deploy -y --no-wait --scope <team-slug>
```
`--scope` is a global option (`-S, --scope <TEAM>`, listed under `vercel --help`), so it is valid on `link`, `deploy`, `ls`, `env`, and `domains` even though those commands' own `--help` may not repeat it. Prefer `--json` (standardized across `ls`, `project inspect`, `whoami`, `teams list`, `logs`) over the legacy `--format json` flag.

Useful CLI 65+ deploy flags:
- `vercel deploy --dry` — inspect resolved framework and upload file list without uploading or creating a deployment.
- `vercel deploy --verify` — after `READY`, fetches the deployed URL (even behind Deployment Protection) and exits `1` on load failure; incompatible with `--no-wait` and `--dry`. Repeat `--verify-path <path>` (CLI 69+) to verify specific routes (implies `--verify`).
- `vercel build` (since 65.4.0) reads Next.js custom `deploymentId` from `routes-manifest.json` inside the configured Output Directory (fixing monorepo / custom `distDir` skew-protection builds).

Follow up by inspecting status (`--wait` blocks until the deployment finishes, default timeout 3m). **Exit code at the timeout changed**: the 62.7.0 help said `124`; the 66.6.0 help says `1` ("exits 1 if --timeout is reached first"), which is also the code for a failed deployment. So do not read the exit code alone: on a nonzero exit run `vercel inspect <url> --json` and read `readyState` (`BUILDING` or `QUEUED` means still building, `ERROR` or `CANCELED` means it did not ship, `READY` means done). Measured 66.6.0 on 2026-11-22: `vercel inspect <url> --wait` exits `0` for a `READY` deployment and `1` for a `CANCELED` one, and `vercel inspect <url> --json` carries the state in `readyState`. The timeout exit code itself was not triggered (no deployment was in flight), so it rests on the installed `--help`:
```bash
vercel inspect <deployment-url> --wait
```

### 2. Git-Push Deployment (Recommended for Teams)
When linked with git integration:
1. Push to a feature branch: Vercel automatically generates a Preview Deployment.
2. Retrieve the latest deployment URL:
   ```bash
   sleep 5
   vercel ls --json --scope <team-slug>
   ```
3. Pushing to `main` triggers a Production Deployment (**Requires user approval gate**).

### 3. Production Deployment (CLI)
**STOP: Confirm with user first.** Once approved:
```bash
vercel deploy --prod -y --no-wait --scope <team-slug>
```
Inspect build and release health:
```bash
vercel inspect <deployment-url>
```

### 4. Staged Production, Promote & Rollback (each step is a production action — approval gate)
```bash
URL=$(vercel deploy --prod --skip-domain)   # production build, no domain assigned
vercel curl / --deployment $URL             # verify the exact build to be released
vercel promote $URL                         # instant, no rebuild
vercel rollback [<deployment-url-or-id>]    # revert production
```
- Promote a staged **production** deployment, not a preview: promoting a preview rebuilds it with production env vars, so the tested build is not the one released.
- **`vercel rollback` turns off auto-assignment:** later production pushes stay unassigned until `vercel promote` restores it. Say so when rolling back.
- `vercel deploy --prebuilt` builds lack Vercel System Environment Variables at build time (and Next.js Skew Protection needs a custom deployment ID).
- `vercel deploy --force` creates a fresh deployment without retaining build cache (unless `--with-cache`); `vercel redeploy` has no no-cache option.

## Environment Variables Management

Manage environment variables through the CLI without opening the dashboard:

```bash
# List environment variables
vercel env ls --scope <team-slug>

# Add a secret from a file (never `echo "value" |` or `--value`: both leak to shell history / process args)
vercel env add VAR_NAME -e production --type secret < ./secret.txt --scope <team-slug>

# Multi-environment add or overwrite existing with --force (cannot mix development with production/preview)
vercel env add VAR_NAME -e production,preview --type secret --force < ./secret.txt --scope <team-slug>
vercel env add VAR_NAME -e development < ./dev-value.txt --scope <team-slug>

# Pull variables to local .env.local for development (also writes short-lived VERCEL_OIDC_TOKEN)
vercel env pull .env.local --scope <team-slug>

# Mint a development OIDC token explicitly when needed
vercel project token [name] --scope <team-slug>

# Remove variable (confirm with user first)
vercel env rm VAR_NAME production --scope <team-slug> --confirm-name VAR_NAME
```

**Discipline:**
- CLI 68 `vercel env add --help` documents `-e, --environment <env[,env]>` (comma-separated multi-env), `--force` (overwrite existing), `--type config|secret`, `--sensitive`/`--no-sensitive`, `--value`, and `--json`. Never pass secret values via `--value` or `echo |` (leaks into process args/history); redirect from a local file or use `secrets-env`.
- Production, Preview, and custom-environment adds **default to sensitive**; Development cannot be sensitive (`--sensitive` errors), and one command cannot mix Development with Production/Preview. `--no-sensitive` opts out unless team policy enforces sensitive vars. `NEXT_PUBLIC_*`/`VITE_*` are client-exposed, so never store secrets there.
- **OIDC (`VERCEL_OIDC_TOKEN`):** `vercel env pull` writes a short-lived `VERCEL_OIDC_TOKEN` into `.env.local`, and `vercel project token [name]` mints one on demand — reinforce never committing or printing `.env.local`.
- **Sensitive values are never returned by `vercel env pull`**: the CLI keeps a real value already in the local file or writes a placeholder — a missing value locally is expected, not a bug. Pull merges into an existing file (local-only keys are kept). Re-pull after adding/rotating.
- Prefer `vercel env run -e preview -- <cmd>` over writing a `.env` file when a command only needs the values transiently. `vercel build`/`vercel dev` read `.vercel/` state from `vercel pull`, not `vercel env pull`.
- Source: https://vercel.com/docs/cli/env and local `vercel@69.10.0 --help` (verified 2026-12-26).
- **Destructive commands take `--confirm-name <NAME>`, not `-y`** (CLI 69 help for `env rm`, `remove`, `project rm`, `domains rm`, `cache purge`): `--yes` is deprecated there and agents cannot approve with it. The flag answers the CLI, not the owner: get approval for that exact name first. `-y` still works on `deploy`, `link`, and `env add`.
- Preview deployments must NOT point to the production database.
- For per-tenant databases (Neon), use separate connection strings scoped per environment.

## Domains & SSL Configuration

```bash
# List domains for the project
vercel domains ls --scope <team-slug>

# Add domain to the linked project
vercel domains add <domain.com> --scope <team-slug>

# Check domain configuration status
vercel domains inspect <domain.com> --scope <team-slug>
```

## Logs & Observability Inspection

Diagnose deployment failures and production errors (CLI 68 KQL + data-source model; team-owned projects only, defaults to last 30m newest-first):

```bash
# View build logs for a deployment
vercel inspect <deployment-url> --logs

# Runtime logs (default data source) filtered with KQL
vercel logs --deployment <deployment-url> --query 'level:error' --since 1h --json

# CDN request logs (5xx status filter via KQL)
vercel logs requests --deployment <deployment-url> --query 'httpStatus >= 500 AND httpStatus < 600' --json

# Trace a single request ID across logs
vercel logs --deployment <deployment-url> --query 'requestId:"<id>"' --json

# Function invocations (includes background/ISR, excludes middleware)
vercel logs function-invocations --deployment <deployment-url> --since 1h --json
```
- **Removed/deprecated flags in CLI 68:** `--level`, `--status-code`, and `--request-id` were **removed** (use `-q/--query` KQL instead); `--follow` is **deprecated and no longer streams** (returns a bounded result — drop `--follow`).
- **CLI 68+ `vercel logs` data sources & flags:** subcommands `runtime` (default), `requests` (CDN), `function-invocations`; flags `--deployment <url-or-id>`, `-e/--environment`, `-q/--query '<KQL>'`, `-s/--since`, `-u/--until`, `-n/--limit` (default 100, max 10000), `--next <cursor>`, `-p/--project` (or `--all` across team projects), `--fields <fields>` (with `--json`), `--json` (`--non-interactive` implies `--json`).
- **Traces (`vercel traces inspect --json`):** since CLI 65.0.0, `status.code` is an OTel string (`"Error"`, `"Ok"`, `"Unset"`) rather than numeric `1`/`0`.

**Cache debugging:** `curl -sSI <url> | grep -iE 'x-vercel-cache|x-matched-path|cache-control|vary|age|set-cookie'` gives the outcome (`HIT`/`MISS`/`STALE`/`BYPASS`/…); a `set-cookie` response forces `BYPASS`. The finer `cacheReason` (e.g. `draft_mode`, `crawler`, `stale_error`) is read from `vercel logs` or the dashboard Logs "Reason" row — the `x-vercel-cache-reason` header is internal and not visible via `curl`.

## Native Platform Services (`native-first`)

| Need | Vercel Native Solution | Implementation Pattern |
|---|---|---|
| Scheduled cron jobs & schedules | **Vercel Cron / Schedules** | Define `crons` in `vercel.json` pointing to a Route Handler secured with `CRON_SECRET`, or use `vercel schedules` (beta — object map schema in `vercel.json`; array format removed in CLI 65.4.0). `vercel crons list` / `vercel crons run <path>` trigger on demand. |
| Background & durable work | `after()` / `waitUntil()`, **Queues / Workflows**, **Sandbox** | `after()` (Next.js 15.1+) or `waitUntil()` (`@vercel/functions`) shares the function's `maxDuration`; durable multi-step or event-driven work goes to **Vercel Queues / Workflows** on Fluid Compute. Isolated code execution / long-lived helpers: `vercel sandbox`, `vercel daemons` (beta). |
| Feature flags & dynamic config | **Global Config** & `vercel flags` | Formerly Edge Config: CLI `vercel global-config` (IDs still `ecfg_...`), SDK `@vercel/global-config`, env var `GLOBAL_CONFIG` (`vercel edge-config`, `@vercel/edge-config`, `EDGE_CONFIG` remain backward-compatible aliases). Native feature flags: `vercel flags`. |
| File / image uploads | **Vercel Blob** | `@vercel/blob` with client upload tokens or server uploads. (Or R2 if on Cloudflare). |
| Image optimization | `next/image` | Native automatic edge optimization. |
| Database connection pooling | Provider pooled URL + `attachDatabasePool` | Use the provider's pooled connection string (e.g. Neon `-pooler` host, `sslmode=require`). For a module-level `pg`/`mysql2`/`ioredis` pool on Fluid compute, call `attachDatabasePool(pool)` from `@vercel/functions` right after creating it so idle clients are released before suspension. |

- **Config file:** `vercel.ts` (typed, `export const config: VercelConfig` from `@vercel/config/v1`; `.js/.mjs/.cjs/.mts` also accepted) or `vercel.json` — only one per project, never both. `vercel.ts` runs at build time. Source: https://vercel.com/docs/project-configuration/vercel-ts (accessed 2026-10-02).

### Fluid compute facts (verify against the linked docs; verified 2026-12-07)
- Default for new projects since 2025-04-23; toggle per project in Settings → Functions, or per deployment with `"fluid": true`. Multiple invocations share one instance (Node.js/Python), so module-level mutable state leaks across requests — keep no per-user sessions or caches in process memory. Pairs with Next.js 16 Cache Components (`use cache`) under Active CPU billing. https://vercel.com/docs/fluid-compute
- Duration (Node.js/Bun/Python): Hobby 300s default and max; Pro/Enterprise 300s default, 800s max, 1800s extended max in beta (per-function `maxDuration` only). Timeout returns 504 `FUNCTION_INVOCATION_TIMEOUT`. Precedence: function code > `vercel.json` > dashboard > Fluid defaults.
- Memory/CPU: 2 GB / 1 vCPU default; Pro/Enterprise can pick 4 GB / 2 vCPU in the dashboard (Function CPU). `memory` in `vercel.json` is not honoured (build warning). https://vercel.com/docs/functions/configuring-functions/memory
- Request **and** response body max 4.5 MB (413 `FUNCTION_PAYLOAD_TOO_LARGE`) — route large uploads directly to Blob/object storage with client tokens. Bundle 250 MB uncompressed (500 MB Python; up to 5 GB with large functions beta). 1,024 file descriptors shared across concurrent invocations. https://vercel.com/docs/functions/limitations
- Billing: Active CPU (I/O wait not counted) + provisioned memory time + invocations. https://vercel.com/docs/functions/usage-and-pricing
- Node.js: **Node 20 deprecation already passed on 2026-10-01** (disabled in Project Settings; run `vercel project ls --update-required` to audit affected projects). Active runtimes are **24.x**, **22.x**, and **26.x** (CLI 65+ allows selecting Node 26 locally; `@astrojs/vercel@12.0.0` defaults to Node 26). `engines.node` in `package.json` overrides the project setting. https://vercel.com/docs/functions/runtimes/node-js/node-js-versions

### Vercel Cron Security Invariant
Every cron route handler (`app/api/cron/.../route.ts`) must enforce authentication:
```ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  // Guard the unset case: otherwise a literal "Bearer undefined" header passes.
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  // Cron work here...
  return NextResponse.json({ ok: true });
}
```
- Delivery is best effort: Vercel does **not retry** failed runs, may skip a run, and may deliver the same run twice; overlapping runs are possible when a job outlasts its interval. Make cron work idempotent and reconciliation-based, plus a lock when overlap matters.
- Crons do not follow redirects; Hobby crons run at most once per day, anywhere within the scheduled hour. Instant Rollback also reverts cron definitions. Source: https://vercel.com/docs/cron-jobs/manage-cron-jobs (accessed 2026-10-02).
