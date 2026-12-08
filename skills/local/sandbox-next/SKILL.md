---
name: sandbox-next
description: >-
  Build or maintain Cloudflare Sandbox 1.x GA apps (`@cloudflare/sandbox` 1.x + Durable Object `this.ctx.container` + `sandbox-shim`). Not 0.x legacy apps or 0.x-to-1.0 migrations (no owned skill; official docs).
---

# Sandbox SDK — `1.x` GA (Durable Object Container API)

Isolated Linux environments on [Cloudflare Containers](https://developers.cloudflare.com/containers/index.md), driven from a Durable Object class that you write.

**Prefer current Sandbox 1.x docs and installed types over memory.** This skill is a gate, a contract, and a retrieval map—not a full manual.

> **GA 1.0 architecture (verified 2026-12-07):** `@cloudflare/sandbox` `1.x` (`1.0.3` npm `latest`) graduated from the `@next` preview and replaced the `Sandbox` class (`getSandbox()`) with a **Durable Object class that calls `this.ctx.container` directly** (`scheduling_policy: "durable_object"`). `@cloudflare/sandbox` now provides helper classes (`Files`, `S3Mount`, `DirectoryBackup`) backed by `/usr/local/bin/sandbox-shim` inside your container image. Apps still pinned to `@cloudflare/sandbox@0.x`, and `0.x` → `1.0` ports, have no owned skill; use the official 0.x and migration docs via Context7. (Note: `references/api-quick-ref.md` and `references/examples.md` retain historical pre-GA `@next` notes; verify every signature against [Sandbox 1.x reference](https://developers.cloudflare.com/sandbox/reference/index.md) and [Durable Object container API](https://developers.cloudflare.com/containers/api/durable-object-container/index.md).)

## 1. Gate — confirm the package line

Before writing code, inspect `package.json`, the lockfile, and `wrangler.jsonc`:

| Check | Must match |
| ----- | ---------- |
| npm dependency | `@cloudflare/sandbox` `^1.0.0` (current npm `latest`) |
| Container image | Your own `linux/amd64` image (e.g. `node:24-trixie-slim`, `cloudflare/debian-trixie`) with `COPY --from=docker.io/cloudflare/sandbox:<VERSION> /usr/local/bin/sandbox-shim /usr/local/bin/sandbox-shim` matching the installed `@cloudflare/sandbox` version |
| Wrangler config | `compatibility_flags: ["nodejs_compat"]` and `containers` with `"scheduling_policy": "durable_object"` |

| If you find… | Action |
| ------------ | ------ |
| Pinned `@cloudflare/sandbox@0.x` (`Sandbox` / `getSandbox`) | **Stop.** No owned skill; use the [Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md) via Context7. Do not apply 1.x APIs to a 0.x app. |
| User wants to port `0.x` → `1.0` | **Stop.** No owned skill; follow [Migrate from 0.x](https://developers.cloudflare.com/sandbox/sdk/migrate/index.md) and its [API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md). |
| Self-deployed **bridge** only | Verify current [Bridge docs](https://developers.cloudflare.com/sandbox/sdk/bridge/index.md); 0.x bridge apps stay on the 0.x docs. |

Never mismatch the `@cloudflare/sandbox` package version and the `cloudflare/sandbox:<VERSION>` tag supplying `sandbox-shim`.

Skills install: [Agent setup](https://developers.cloudflare.com/agent-setup/index.md) · [cloudflare/skills](https://github.com/cloudflare/skills)

## 2. Contract — non-negotiables

- **Write your own Durable Object class.** In 1.0, your Worker calls `getByName()` on your Durable Object namespace, and your Durable Object drives `this.ctx.container` directly (`start()`, `exec()`, snapshots, port connections, outbound handlers). `@cloudflare/sandbox` does not start, stop, or monitor the container, and writes nothing to Durable Object storage.
- **Internet off by default:** a container has no Internet access unless `start()` passes `enableInternet: true`. To allow specific destinations without exposing credentials to the container, register an outbound handler on the Durable Object.
- **`container.exec(argv)` takes an `argv` array** with no implicit shell (pass `["sh", "-c", script]` explicitly when shell syntax is needed). Each call sets its own `cwd` and `env`; no session persists state across calls.
- **No implicit retries or timeouts:** your code decides lifetime (`setInactivityTimeout` after `start()` and in the constructor when reconnecting to a running container), retries, and command timeouts (e.g. GNU `timeout`).
- **Your image supplies all tools:** `cloudflare/debian-trixie` and `node:24-trixie-slim` do not bundle Python, Git, `curl`, `jq`, etc.; install what your workload needs. `Files`, `S3Mount`, and `DirectoryBackup` require `/usr/local/bin/sandbox-shim` in the image and a running container.
- **Non-secret config only in container env.** Keep live credentials in the Worker and inject them in outbound handlers.
- **Do not invent removed 0.x or pre-GA APIs** (`getSandbox()`, `export { Sandbox }`, string-`exec`, sessions, `gitCheckout`).

Minimal shape (see [Sandboxes overview](https://developers.cloudflare.com/sandbox/index.md) and [`@cloudflare/sandbox` reference](https://developers.cloudflare.com/sandbox/reference/index.md)):

```ts
// Inside your Durable Object class (wrangler.jsonc: scheduling_policy = "durable_object", nodejs_compat)
this.ctx.container.start({
  image: "workspace", // or "cloudflare/debian-trixie"
  entrypoint: ["sleep", "infinity"],
  enableInternet: false,
});
const process = await this.ctx.container.exec(["uname", "-a"]);
const output = await process.output();
```

Historical pre-GA `@next` reference (check current docs before using): [references/api-quick-ref.md](references/api-quick-ref.md), [references/examples.md](references/examples.md)

## 3. Retrieve — open the doc for the task

Fetch the page before implementing. Installed `1.x` types and live docs win over guesses.

| You need to… | Open |
| ------------ | ---- |
| Orient / Containers vs Dynamic Workers | [Sandbox overview](https://developers.cloudflare.com/sandbox/index.md) · [llms.txt](https://developers.cloudflare.com/sandbox/llms.txt) |
| First Worker, Dockerfile, `sandbox-shim` | [Get started](https://developers.cloudflare.com/sandbox/get-started/index.md) · [`@cloudflare/sandbox` reference](https://developers.cloudflare.com/sandbox/reference/index.md) |
| `start()`, `exec()`, snapshots, ports | [Durable Object container API](https://developers.cloudflare.com/containers/api/durable-object-container/index.md) · [Scheduling policy](https://developers.cloudflare.com/containers/configuration/scheduling-policy/index.md) |
| Lifetime, inactivity timeouts, deploys | [Sandbox lifetime](https://developers.cloudflare.com/sandbox/concepts/lifetime/index.md) |
| Outbound handlers, Internet off, secrets | [Sandbox security](https://developers.cloudflare.com/sandbox/concepts/security/index.md) |
| `Files`, `S3Mount`, `DirectoryBackup` | [`@cloudflare/sandbox` reference](https://developers.cloudflare.com/sandbox/reference/index.md) |
| Coding agent runner guide | [Build a coding agent runner](https://developers.cloudflare.com/sandbox/get-started/build-a-coding-agent-runner/index.md) |
| Still on `0.x` package | No owned skill · [Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md) |
| Porting an existing `0.x` app to `1.0` | No owned skill · [Migrate from 0.x](https://developers.cloudflare.com/sandbox/sdk/migrate/index.md) · [API map](https://developers.cloudflare.com/sandbox/sdk/migrate/api-map/index.md) |

## 4. Before you ship

- `@cloudflare/sandbox` `1.x` version matches the `cloudflare/sandbox:<VERSION>` `COPY --from` tag for `sandbox-shim`
- `nodejs_compat` enabled and `scheduling_policy: "durable_object"` configured
- Typecheck against installed `1.x` + Workers types
- `enableInternet: false` unless Internet egress is explicitly required; no live secrets in container env
- Production preview hostnames have wildcard DNS on a custom domain when using those URL patterns
