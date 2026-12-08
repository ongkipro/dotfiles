---
name: deploy-collision-recovery
description: Parallel deploys into the same server directory corrupt node_modules and the npm cache; serialize deploys and recover with a clean reinstall
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8f2da746-5aac-4aba-81b9-623041dc8131
  modified: 2026-07-29T05:50:06.644Z
---

The deploy script runs in one fixed directory on the server. If two deploys run at the same time — a manual deploy plus the automated one, or two agent sessions — both `npm ci` runs overwrite each other's `node_modules` (`ENOTEMPTY rmdir` / `TAR_ENTRY_ERROR ENOENT`) and can corrupt the npm cache as well.

**Signatures:**
- Backend crash-loops with `ERR_MODULE_NOT_FOUND` for a binary under `node_modules/.bin`; the process manager shows "online" while the API returns 502 and the web app still returns 200, so it looks like only the API is down.
- `next build` fails with `TurbopackInternalError: Expected contexts directory to be a directory` under `node_modules/next`; later deploys keep failing even though `npm ci` reports "up to date" (npm believes it is in sync while the contents are broken). The site keeps serving the old build because reload only runs after a successful build.

**Why:** back-to-back pushes from parallel sessions triggered several automated deploys that cancelled each other while a manual deploy collided with them (2026-06-02, again 2026-06-04). Disk and inodes were fine; the root cause was concurrency.

**How to apply:**
- Never start a manual deploy while automation might be deploying: check the workflow runs and the server process list first.
- Recovery needs a clean reinstall while no other deploy process is running: remove the affected `node_modules` and build output, then run the one canonical deploy. npm's "up to date" never repairs this on its own. Do not clean the npm cache unless the error names it — a half-finished cache clean causes its own `ENOENT`.
- Stop only this project's processes; the server hosts other applications that the project's process file will not bring back.
- Verify through the repository health contract (API health and a public endpoint), not the web app's 200.
- The deploy resets the checkout to `origin/main`, so any successful deploy ships every commit on main.

Service names, ports, domains, paths, and the exact recovery commands live in the Kelola repository runbook, not here. See [[reference_deploy]], [[feedback_auto_deploy]].
