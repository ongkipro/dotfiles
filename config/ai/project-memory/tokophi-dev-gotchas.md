---
name: tokophi-dev-gotchas
description: TokoΦ dev and deploy gotchas the repo does not record — worktree node_modules traps, deploy-verification signals, local tenant preview, Coolify env hotfix paths, Base UI and tooling quirks
metadata: 
  node_type: memory
  type: project
  originSessionId: 4863a141-ddc0-489d-a125-7e699e43b385
  modified: 2026-12-09T00:00:00.000Z
---

Environmental lessons for TokoΦ (`~/Projects/tokophi`) that cost real debugging time and are not in the repository's own contracts. The ship path, deploy checklist, and host facts are owned by the repo (`AGENTS.md`, `specs/docs/DEPLOY.md`) — see [[tokophi]]. When this note and the repo disagree, the repo wins.

## Worktrees

- **A fresh worktree has no `node_modules`, and TypeScript then lies.** Module resolution walks up into the main checkout's `node_modules`, where `@tokophi/*` symlinks point at the main working tree — you get errors about columns that exist. `npm install` inside the worktree before trusting `tsc`. Same trap in the shell: `cd` into the worktree in every command; reading `apps/**` from the repo root silently reads the main checkout.
- **Hardlink instead of reinstalling:** `cp -al <src>/node_modules <new>/node_modules` (plus each `apps/*/node_modules`) from an existing worktree — near-instant, no disk cost. Dependencies must be identical (`git diff --stat <base> origin/main -- package-lock.json`). **Never run `npm install` in a hardlinked worktree** — it corrupts every sibling. Copy the untracked env files too; a missing `apps/super-admin/.env.local` makes `build:super` fail on a clean checkout (environmental, not a regression).
- **"Duplicate foundation" trap:** before re-applying local work onto `origin/main`, check whether origin already has it under different hashes; re-apply the change onto origin's current files instead of cherry-picking stale commits.
- `npm run build` is the real gate (`next build` runs tsc and lint).

## Verifying a deploy

- **Verify by a signal that must CHANGE, never by a 200 or a green build** — a healthy container once served the previous commit for two hours. Capture falsifiable before/after values (an element count, an allow-list answer flipping 400→200, a sitemap `<lastmod>`) plus a DB-backed probe.
- **Check the byte count too:** mid-swap the origin returns a ~20-byte stub, so `grep -c` reads 0 and looks exactly like a successful fix. Gate on `wc -c > 2000` as well as on the change.
- `app.` / `rich.` answering **307** is healthy (middleware → `/login`); demanding 200 there is a permanently red check.
- **Grep `"(healthy)"`, never `"healthy"`** — the substring matches "unhealthy" and gives a false green.
- `seed.ts` is a no-op on a live database (it skips when any store exists), so editing it never adds to production. Demo data reaches production through idempotent insert-if-absent seed scripts (`seed-products.ts`, `seed-journal.ts`) that run after `drizzle migrate`.

## Coolify environment (emergency paths)

- Prefer the API: `PATCH /api/v1/applications/<uuid>/envs` through the `tokophi-coolify` wrapper. Without the API: `docker exec coolify php artisan tinker` → `EnvironmentVariable::find(id)`, set `value`, save.
- An environment variable only reaches a container if the compose file passes it through; set the env before merging the change that needs it.
- Between deploys the materialized files live in `/data/coolify/applications/<uuid>/{docker-compose.yaml,.env}`; env values are written literally into the yaml. Edit the yaml, then `docker compose -p <project> --env-file .env up -d <service>`. Coolify rewrites both files on every deploy.

## Local preview and measurement

- **Storefront tenant preview without hosts edits:** `http://<slug>.127.0.0.1.sslip.io:<port>` (public DNS resolves to localhost; the first label is the store slug). The storefront dev port is `4327` (`astro dev --port 4327` in its `package.json`). A store with a primary host set (the demo store → `toko-demo.test`) 301s away from the sslip URL: drive it with Chrome's `--host-resolver-rules="MAP toko-demo.test 127.0.0.1"`, or use a store without a primary domain.
- **Verify the PID that owns the port before trusting any browser measurement** (`ss -ltnp`). On `EADDRINUSE` a new server silently binds the next port up while the old process keeps serving old code; a stale build has been graded as current several times this way.
- `npm run audit:responsive -w @tokophi/storefront` is the responsive gate; run it before claiming "responsive".
- No host `psql`: use `docker exec tokophi-db psql …`.

## UI and tooling quirks

- **shadcn/ui here is Base UI (`@base-ui/react`), not Radix.** No `asChild` — use the `render` prop: `<DropdownMenuTrigger render={<Button/>} />`. `Button` as a link needs `nativeButton={false}`. `Select` has a different API; prefer DropdownMenu/Tabs.
- **Base UI Switch is `<span role="switch">`** — Playwright `.click()` does not toggle it. Drive a real interaction or edit a text field to exercise a save path.
- Screenshot charts with Playwright; plain headless Chrome mis-sizes Recharts.
- `Header.astro` throws astro-check false positives (unterminated-string quirk on `<style is:global>` after a `{/* */}` comment); the site renders fine.
- **`gh pr create` uses GraphQL and flakes** during GitHub incidents while branch push (REST) still works. Retry after a pause; do not hand-build the PR via REST.
- Super Admin `/update-log` reads the `DEV_LOGS` array in `apps/super-admin/lib/data/dev-logs.ts` (not the database, not a markdown file). To show progress there, add entries sourced from `BUILD-LOG.md`.

Related: [[coolify-vps-dev]] [[tokophi]]
