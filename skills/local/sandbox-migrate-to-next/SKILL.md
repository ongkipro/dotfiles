---
name: sandbox-migrate-to-next
description: >-
  Migrate Cloudflare Sandbox apps from 0.x (`@cloudflare/sandbox@0.x`) to GA 1.x (Durable Object `this.ctx.container` + `sandbox-shim`). Not new 1.x apps (`sandbox-next`) or 0.x maintenance (`sandbox-stable`).
---

# Migrate Sandbox SDK `0.x` → `1.0` GA

**Perform** the port. Follow the steps in order. Depth lives in docs—fetch the linked page when a step needs detail.

Official guides (verified 2026-12-07): [Migrate from Sandbox SDK 0.x](https://developers.cloudflare.com/sandbox/sdk/migrate/index.md) · [Changes in Sandbox SDK 1.0](https://developers.cloudflare.com/sandbox/sdk/migrate/changes-in-1-0/index.md) · [0.x API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md) · [`@cloudflare/sandbox` 1.x reference](https://developers.cloudflare.com/sandbox/reference/index.md)

**New projects** should start directly on `1.x` (**`sandbox-next`**), not this skill. **Day-to-day `0.x` maintenance** → **`sandbox-stable`**. Do **not** force production cutover without the user agreeing.

**Prefer installed `@cloudflare/sandbox@1.x` types and the live migrate/API-map docs over memory.**

> **GA 1.0 architecture note:** `@cloudflare/sandbox` `1.x` (`1.0.3` npm `latest`) graduated from the `@next` preview. Instead of extending or exporting `Sandbox` / `getSandbox()`, you now **write your own Durable Object class** calling `this.ctx.container` directly (`scheduling_policy: "durable_object"`, `nodejs_compat`), with your own container image copying `/usr/local/bin/sandbox-shim` from `docker.io/cloudflare/sandbox:<VERSION>` for helper classes (`Files`, `S3Mount`, `DirectoryBackup`).

## Workflow

1. **Review** hard rules and the official [API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md)
2. **Audit** the codebase for `0.x` `Sandbox` / `getSandbox` / session / transport / helper usage
3. **Clarify** with the user (cutover timing, custom image tooling, DO storage state, unclear call sites)
4. **Upgrade** package (`@cloudflare/sandbox@^1.0.0`), `Dockerfile` (`sandbox-shim` + required CLI tools), `wrangler.jsonc` (`scheduling_policy: "durable_object"`, `nodejs_compat`), and Durable Object code
5. **Validate**

Stop after any step that needs a user decision.

## Hard rules

- Match `@cloudflare/sandbox` `1.x` in `package.json` with the exact `docker.io/cloudflare/sandbox:<VERSION>` tag supplying `/usr/local/bin/sandbox-shim` in `Dockerfile`.
- Add `compatibility_flags: ["nodejs_compat"]` and `"scheduling_policy": "durable_object"` under `containers` in `wrangler.jsonc`.
- Production cutover changes the container control architecture; coordinate rollout with the user (a deploy does not replace already-running containers—new images apply only to containers started after deploy; use `--containers-rollout=immediate` only with explicit agreement if immediate cutover is required).
- `this.ctx.container.start({ enableInternet: false })` disables Internet by default; enable explicitly or register outbound handlers on your Durable Object for credential-isolated egress.
- `this.ctx.container.exec(argv)` takes an `argv` array (no implicit shell; pass `["sh", "-c", ...]` explicitly) and resolves when the process starts—collect output via `await process.output()`.
- No sessions carry `cwd` or `env` across `exec()` calls; pass them per call.
- Your image must install every CLI tool your commands need (`cloudflare/debian-trixie` and `node:24-trixie-slim` do not bundle Python, Git, `curl`, `jq`, etc.).
- `@cloudflare/sandbox` `1.x` writes nothing to Durable Object storage and adds no implicit retries or command timeouts (manage lifetime with inactivity timeouts and use GNU `timeout` when capping command duration).
- Do not put live secrets in container env vars; keep credentials in the Worker and inject them in outbound handlers.

## High-level replacement map

Always confirm each API in the official [0.x API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md):

| `0.x` (`@cloudflare/sandbox@0.12`) | `1.0` GA (`@cloudflare/sandbox@^1.0.0` + `this.ctx.container`) |
| --- | --- |
| `getSandbox(env.Sandbox, id)` + `export { Sandbox }` | User-authored Durable Object class called via `getByName()`; calls `this.ctx.container` directly |
| `wrangler` image / Internet / class props | `this.ctx.container.start({ image, entrypoint, enableInternet })` + DO outbound handlers |
| `await sandbox.exec("cmd")` (buffered string) | `const p = await this.ctx.container.exec(argv, { cwd, env }); await p.output()` |
| `SANDBOX_TRANSPORT` / `transport` / sessions | Removed — `this.ctx.container` direct calls; `cwd`/`env` per `exec()` |
| `sandbox.readFile` / `writeFile` / mounts / backups | Helper classes `Files`, `S3Mount`, `DirectoryBackup` from `@cloudflare/sandbox` (require `sandbox-shim` in image) |
| Lifetime, preview tokens, process records, tunnels | Managed in your Durable Object class & its own storage (existing 0.x keys stay readable in DO storage) |
| Built-in command timeouts / retries | Explicit GNU `timeout` + application-level retry policy |
| `gitCheckout` | `this.ctx.container.exec(["git", "clone", ...])` (with `git` installed in image) |

## Audit

```sh
rg 'getSandbox|from "@cloudflare/sandbox"|SANDBOX_TRANSPORT|transport:|setTransport|enableDefaultSession|createSession|getSession|deleteSession|execStream\(|startProcess\(|killProcess\(|sandbox\.terminal\(|gitCheckout\(|SandboxTransport|ExecutionSession'
```

Also audit string `exec(...)`, `cd`/export assumptions across calls, Dockerfile base images (`cloudflare/sandbox`), and DO storage keys written by `0.x`.

## Upgrade

### Package, Dockerfile, and Wrangler config

```sh
npm install @cloudflare/sandbox
```

```dockerfile
FROM node:24-trixie-slim
COPY --from=docker.io/cloudflare/sandbox:<VERSION> /usr/local/bin/sandbox-shim /usr/local/bin/sandbox-shim
# Install any required tools (git, python3, curl, jq, etc.)
RUN mkdir -p /workspace
CMD ["sleep", "infinity"]
```

In `wrangler.jsonc`, ensure `"compatibility_flags": ["nodejs_compat"]` and `"scheduling_policy": "durable_object"` under `containers`, matching your Durable Object class name.

### Code migration

Follow the task-specific migration guides before editing:
- [Changes in Sandbox SDK 1.0](https://developers.cloudflare.com/sandbox/sdk/migrate/changes-in-1-0/index.md)
- [0.x API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md)
- [Replace timeouts & commands](https://developers.cloudflare.com/sandbox/sdk/migrate/commands/index.md)
- [Sandbox lifetime](https://developers.cloudflare.com/sandbox/concepts/lifetime/index.md) · [Sandbox security](https://developers.cloudflare.com/sandbox/concepts/security/index.md)

## Validate

1. Lockfile `@cloudflare/sandbox` `1.x` version matches the `sandbox-shim` image tag in `Dockerfile`
2. `nodejs_compat` and `scheduling_policy: "durable_object"` present in Wrangler config
3. Typecheck against installed `1.x` and Workers types
4. Smoke `container.start(...)` + `container.exec(argv)` + `process.output()` and any `Files`/`S3Mount`/`DirectoryBackup` paths
5. Verify inactivity timeout is set after `start()` and in DO constructor reconnect path
6. Verify `enableInternet` and outbound handlers; no live secrets in container env
7. Grep again for removed `0.x` APIs (`getSandbox`, sessions, `SANDBOX_TRANSPORT`, string `exec`)

After migration, day-to-day work uses **`sandbox-next`**.

## Red flags — stop and fix

- Keeping `getSandbox()` / `export { Sandbox }` from `0.x` on `@cloudflare/sandbox@1.x`
- Missing `/usr/local/bin/sandbox-shim` in image when using `Files`, `S3Mount`, or `DirectoryBackup`
- Missing `nodejs_compat` or `scheduling_policy: "durable_object"`
- Assuming `cloudflare/debian-trixie` or `node:24-trixie-slim` includes Git, Python, or `curl`
- Treating `await exec` as command completion or assuming `cd`/exports persist across calls
- Forcing production cutover without user agreement or putting live secrets in container env
