---
name: vps-deploy
description: >-
  Deploy Node/Next.js/Astro SSR + PostgreSQL on Ubuntu VPS (Coolify v4 or Docker Compose): health checks, zero-downtime, workers/cron, backup drills. Not Vultr console, Cloudflare, or DB.
---

# VPS deploy: Coolify v4 or Docker Compose

Production is an **approval gate** (`CORE.md`): plan, show the exact commands,
and wait for explicit approval before touching a live server, DNS, or a
database. Read-only inspection (status, logs, disk) is fine when access already
exists. Live hosts, accounts, and credentials are device-local
(`~/.config/ai-local/`), never in tracked files.

**Which servers exist:** read `~/.config/ai-local/fleet-inventory.md` first (one
table of every active Coolify host, its CLI wrapper, and how it deviates from the
baseline); per-host detail is in the `*-access.md` file it names. Re-verify the
host before acting; the inventory is memory, the server is disk.

**New server or re-hardening:** the only canonical procedure is
[references/coolify-behind-cloudflare.md](references/coolify-behind-cloudflare.md)
(host baseline, headless Coolify, Origin CA, Access, Cloudflare-only origin).
The `vultr` skill only provisions the machine. Do not improvise a second
procedure from this file's summary below.

Facts verified against official docs and upstream releases on **2026-12-26**
(Coolify `v4.7.13` + `v4.8.0-rc.2`, Docker Compose `v5.8.1`, PostgreSQL 17–19,
Ubuntu 24.04 LTS verified / 26.04 LTS compatible). Re-check version-specific
behavior before relying on it.

## 1. Choose the deploy shape

| Situation | Shape | Note |
|---|---|---|
| One app + Postgres, wants a UI, previews, backups | **Coolify v4** (Dockerfile or Nixpacks app + Coolify database) | Rolling updates only for single-container apps (below) |
| Multi-service stack, needs exact control | **Docker Compose** behind Caddy or Traefik | Coolify does not roll Compose apps; use blue-green |
| Static or edge site | Not this skill — Cloudflare Pages/Workers (`cloudflare`, `wrangler`) | — |

**Coolify rolling updates & replicas** start the new container, wait for
health, then remove the old one — and the docs state this is not a
zero-downtime guarantee. They are **blocked** when the app publishes a host
port, uses "Consistent Container Names", a custom container name or IP, is a PR
preview, or is a Docker Compose app. The app must shut down gracefully and
tolerate old and new versions running side by side. New Coolify proxies default
to `traefik:v3.8` (`v4.7.9+`); `v4.8.0-rc.2` adds up to 20 replicas on one
server (plus Compose `deploy.replicas`/`scale` and proxy LB strategies) subject
to the same blockers.

## 2. Non-negotiables before the first deploy

- **Health endpoint** that checks real dependencies (DB query), with `curl` or
  `wget` present in the image; `start_period` long enough for migrations. When
  every container is unhealthy, the proxy returns 404 / "No available server".
- **Secrets**: runtime env vars or Compose `secrets:` (mounted at
  `/run/secrets/<name>`; the Postgres image supports `*_FILE`). Build-time
  secrets via Docker build secrets, never build args (they persist in image
  metadata). Never commit `.env`.
- **Ports**: Docker-published ports **bypass ufw**. Publish only the proxy
  (80/443); bind anything else to `127.0.0.1:PORT:PORT` or keep it on the
  internal network. Coolify's 8000/6001/6002 stay closed at the **provider
  firewall** from the first boot (reach the dashboard through an SSH tunnel
  until its own domain works), with a `DOCKER-USER` guard behind it, because
  ufw cannot block Docker-published ports.
- **Coolify install hygiene**: create the root user headless via stdin seeder
  while port 8000 is closed (never leave `/register` reachable; if `install.sh`
  received `ROOT_USER_PASSWORD`, scrub it from `/data/coolify/source/.env`
  before backing `.env` up off-host — see runbook §2); stay on the latest
  v4.x stable (`v4.7.13` as of 2026-12-26 — `v4.7.11`–`v4.7.13` ship
  access-control, secret-exposure, deploy-key, backup-upload, and critical
  PHP/nginx/Node/cloudflared/Laravel CVE fixes superseding `v4.7.10` and
  older; `v4.8.0-rc.2` gates fork PR previews behind admin approval by
  default); set webhook secrets and rotate API tokens.
- **Hardening**: follow the runbook §1. Key points: the drop-in is
  `/etc/ssh/sshd_config.d/10-hardening.conf` **and** cloud-init's
  `50-cloud-init.conf` is deleted — sshd keeps the first value it reads, so a
  `50-hardening.conf` sorts after `50-cloud-init.conf` and password login stays
  on. Prove it with `sshd -T | grep -i passwordauthentication` and a refused
  password login from outside; `sshd -t` **before** restarting ssh.
- **Logs and disk**: Docker json-file logs are unrotated by default; set
  `"log-opts": {"max-size": "10m", "max-file": "3"}` in `/etc/docker/daemon.json`
  (applies to newly created containers). Enable Coolify's disk threshold
  notification and cleanup. `"live-restore": true` keeps containers up through
  dockerd restarts and patch (`YY.MM.x`) upgrades, not minor upgrades or Swarm;
  apply it with `systemctl reload docker`, not a restart.
- **External uptime check**: Coolify does not probe public URLs from outside.

## 3. Database safety

- **Migrations are expand-contract**: release N adds (columns, tables,
  dual-writes) and stays compatible with release N-1; the destructive
  "contract" step ships in a later release (`postgres-drizzle` owns the SQL).
  This is what makes rollback an image swap instead of a data restore.
- **Backups leave the machine.** A dump on the same disk is not a backup.
  Coolify scheduled backups can upload to S3; otherwise `bin/vps-pgdump` pulls
  dumps off the VPS. Use `pg_dump -Fc` (or `-Fd` for parallel dumps) **plus**
  `pg_dumpall --roles-only --no-role-passwords` for roles. Never
  `--globals-only`: it copies superuser password hashes into the backup.
- **A backup is only proven by a restore** (Coolify's own docs: a successful
  backup only proves a file was created).
- **Cross-major upgrades (e.g. PostgreSQL 17/18 → 19)**: logical upgrades
  (`pg_dump`/`pg_restore`) must use the **target (newer) major version's**
  client binaries; use `pg_upgrade --link` for large in-place major upgrades.
- **PITR** (base backup + WAL archive via pgBackRest or WAL-G) when the
  acceptable data-loss window is shorter than the dump interval.

### Restore drill (monthly, on a throwaway container — never production)

1. Fetch the latest off-host dump and roles file.
2. Start a disposable Postgres of the same major version.
3. `psql -f roles.sql` (then set role passwords from `secrets-env`), then
   `pg_restore --create --exit-on-error -j4 -d postgres <dump>`.
4. `ANALYZE`, compare row counts of key tables, run the app's smoke test
   against it.
5. Record restore duration against the recovery-time target; delete the
   container.

## 4. Deploy procedure (after approval)

1. Fresh off-host backup; confirm the previous image is still retained.
2. Run the **expand** migration.
3. Deploy:
   - Coolify: trigger the rolling update; watch the deployment log. Note
     `v4.7.0+` auto-cancels older queued webhook deployments on new push by
     default (`is_auto_cancel_queued_deployments_enabled`; `/api/v1/deploy`
     accepts `cancel_previous: none|queued|building`).
   - Compose: `docker compose up -d --wait --wait-timeout <s>` (`v5.7.2+`
     streams service logs while waiting) with
     `depends_on: {db: {condition: service_healthy}}`; or stand up "green"
     beside "blue" and switch the proxy only when green is healthy (Caddy
     `health_uri` + `lb_try_duration`).
4. Smoke-test critical flows (login, checkout or main form, an admin page);
   watch logs and the external monitor for ~15 minutes.
5. Record the deploy in the project's release/observability notes.

## 5. Rollback

- **Coolify**: Configuration → Rollback to a retained image. It does not undo
  migrations, volumes, or external services.
- **Compose / blue-green**: switch the proxy back to blue, or re-tag the
  previous image and `up --wait`.
- Restore the database **only** when data is damaged; with expand-only
  migrations the old version runs against the new schema.

## 6. Scheduled tasks and workers

- **Workers run in their own container**, built from the same image as the web
  app with a different command (`node dist/worker.js`): a second Coolify
  application or a separate Compose service. Never run a long-lived job loop
  inside the web process — rolling updates, scaling, and crashes then take jobs
  with them. Give the worker its own health signal (heartbeat row or file) and
  graceful shutdown that finishes or releases the current job.
- **Cron on Coolify**: use the resource's Scheduled Tasks (name, command,
  frequency as five-field cron or a named schedule, timeout, container name for
  multi-container resources). Coolify runs the command through `sh` inside the
  **running** container — enter it without `docker exec` — evaluates the
  schedule in the server's timezone, and skips the run if the app is stopped or
  the server is unavailable. Check "Recent executions" for status and output,
  and use Execute Now to test the command. Host crontab is not the default.
- **Compose without Coolify**: a dedicated scheduler service (or host
  `systemd` timer calling `docker compose exec`) — one scheduler only, never one
  per web replica. Compose `v5.8.0` adds top-level `jobs:` (manual jobs work on
  any engine; scheduled jobs need Docker Engine `29.10+` with opt-in
  `--extension-enable org.mobyproject.jobs.v0`), so keep a dedicated scheduler
  or `systemd` timer as the stable default.
- **Every job is idempotent**: schedules can be skipped, run twice (manual run
  plus schedule, overlap with a slow previous run), or retried. Use a DB lock or
  claimed-row pattern and idempotency keys (`postgres-drizzle` owns the outbox /
  `SKIP LOCKED` pattern), store times in UTC, and make a missed run catch up
  from the last processed watermark rather than "since one interval ago".
- Count worker and cron connections in the Postgres connection budget, and
  alert when a scheduled task fails or a worker heartbeat goes stale.

Sources (verified 2026-12-07):
https://coolify.io/docs/core/automation/scheduled-tasks/overview and
https://coolify.io/docs/knowledge-base/cron-syntax.

## 7. Troubleshooting map

| Symptom | First checks |
|---|---|
| 404 / "No available server" after deploy | Container health status; health endpoint path/port; `curl` in image |
| Let's Encrypt fails | Port 80 reachable; Cloudflare proxy/WAF in front (use DNS challenge or pause proxy); DNS points at the server |
| Rolling update did a hard restart | One of the rolling-update blockers in §1 |
| Disk full | `docker system df`, log rotation, old images, backup directory |
| Service reachable on an unexpected port | Published port bypassing ufw — bind to 127.0.0.1 |
| Cloudflare 526 right after Access login | SSL set to Full (strict) before the Origin CA cert was loaded; runbook §4–5 |
| Every Coolify API call 401 | Token row gone from `personal_access_tokens` (deleted in the dashboard); check before the network |
| Compose service gets a secret you blanked, or secret baked into the image | Coolify registers every compose `${VAR}` as build-time and injects app vars into every service; set via API `PATCH /api/v1/applications/<uuid>/envs` with `is_buildtime:false,is_runtime:true` (CLI flag rejected, 422); Coolify `v4.8.0-rc.1+` adds a per-container `Containers` selector (unselected still injects to all). Note `v4.8.0-rc.1` API breaking change: `GET /api/v1/audit-events`, `/vulnerabilities`, and backup execution lists return plain arrays with total in `X-Total-Count`. |

## 8. Evidence to leave behind

Deploy and rollback commands actually run, health and smoke results, the
latest successful restore drill (date, duration), and open risks — in the
project's `RELEASE.md` / `OBSERVABILITY.md` or delivery evidence. Facts that
change (hosts, versions in use) are verified on the server, not copied into
memory.
