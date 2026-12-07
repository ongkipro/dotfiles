---
name: sandbox-stable
description: >-
  Build or maintain legacy Cloudflare Sandbox 0.x apps (`@cloudflare/sandbox@0.x`, `Sandbox` class). Not GA 1.x apps (`sandbox-next`) or 0.x-to-1.0 migrations (`sandbox-migrate-to-next`).
---

# Sandbox SDK — `0.x` legacy package

Isolated Linux environments on [Cloudflare Containers](https://developers.cloudflare.com/containers/index.md), driven from Workers.

**Prefer the Sandbox 0.x docs and installed `0.x` types over memory.** This skill is a gate, a contract, and a retrieval map—not a full manual.

> **GA 1.0 status (verified 2026-12-07):** `@cloudflare/sandbox` `1.x` (`1.0.3` as of 2026-12-07) is now the default npm `latest` package, and `1.0` replaced the `Sandbox` class with a user-authored Durable Object calling `this.ctx.container`. Running bare `npm install @cloudflare/sandbox` installs **`1.x`**, NOT `0.x`. Use this skill **only** for existing apps pinned to `@cloudflare/sandbox@0.x` ([Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md)).

For **new projects**, use **`sandbox-next`** (`@cloudflare/sandbox@1.x` GA + Durable Object container API). To port an existing `0.x` app to `1.0`, use **`sandbox-migrate-to-next`**. Do not force that port unless the user asks.

## 1. Gate — confirm the package line

Before writing code, inspect `package.json` and the lockfile:

| Check | Must match |
| ----- | ---------- |
| npm dependency | Pinned `@cloudflare/sandbox@0.x` (e.g. `0.12.x`, **not** `1.x` / `latest`) |
| Container image | Matching **`0.x`** `cloudflare/sandbox` image (not a `1.x` `sandbox-shim` image) |

| If you find… | Action |
| ------------ | ------ |
| `@cloudflare/sandbox@1.x` or a new project | **Stop.** Load **`sandbox-next`**. |
| User wants to port `0.x` to `1.0` | **Stop.** Load **`sandbox-migrate-to-next`**. Do not mix `1.0` `this.ctx.container` APIs with the `0.x` `Sandbox` class. |
| Only cleaning deprecated `0.x` APIs | Stay here; inspect installed `0.x` types and [Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md). |

Never mix a `0.x` Worker package with a `1.x` container image (or the reverse).

Skills install: [Agent setup](https://developers.cloudflare.com/agent-setup/index.md) · [cloudflare/skills](https://github.com/cloudflare/skills)

## 2. Contract — non-negotiables

- `await sandbox.exec(command)` takes a **command string** and resolves when the command **finishes**, with buffered `stdout` / `stderr` / `exitCode` (and related fields).
- Long-running and streaming work use the **`0.x`** command APIs (`startProcess`, `execStream`, and related helpers)—not the `1.x` GA `this.ctx.container.exec(argv)` model. Open the `0.x` Commands docs; do not invent `1.x` `output()` handles on `0.x`.
- **Sessions** can preserve working directory and environment across commands (default session / `enableDefaultSession`, `createSession`). See Sessions docs when state must carry across calls.
- Interactive browser terminals often use **`sandbox.terminal(request)`** and session/xterm helpers on `0.x`.
- Prefer **RPC** transport when using tunnels or large/binary streaming. HTTP/WebSocket transports are deprecated in `0.x`.
- Files, mounts, ports, tunnels, backups, lifecycle, and interpreter: use `0.x` SDK docs for signatures; trust installed **`0.x`** types.
- Non-secret config in sandbox env; live credentials in the Worker. Use outbound handlers when processes call external APIs.
- Production preview hostnames need wildcard DNS on a custom domain when using those URL patterns.
- Do **not** apply `1.x` GA `this.ctx.container` / `argv` / `process.output()` APIs while the dependency is pinned to `0.x`.
- Self-deployed **bridge** stays on the `0.x` package and matching image unless documented otherwise. [Bridge](https://developers.cloudflare.com/sandbox/sdk/bridge/index.md)

Minimal shape:

```ts
import { getSandbox, proxyToSandbox, Sandbox } from "@cloudflare/sandbox";

export { Sandbox };

const sandbox = getSandbox(env.Sandbox, "user-123");
const result = await sandbox.exec('python3 -c "print(2 + 2)"');
// result.stdout, result.exitCode, result.success
```

## 3. Retrieve — open the doc for the task

Fetch the page before implementing. Installed `0.x` types win over guesses.

| You need to… | Open |
| ------------ | ---- |
| Orient (`0.x` overview) | [Sandbox SDK 0.x](https://developers.cloudflare.com/sandbox/sdk/index.md) |
| First `0.x` Worker, template, Docker | [Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md) · [Guides](https://developers.cloudflare.com/sandbox/sdk/guides/index.md) |
| `exec`, streaming, background processes | [Commands API](https://developers.cloudflare.com/sandbox/sdk/api/commands/index.md) · [Execute commands](https://developers.cloudflare.com/sandbox/sdk/guides/execute-commands/index.md) · [Background processes](https://developers.cloudflare.com/sandbox/sdk/guides/background-processes/index.md) · [Streaming output](https://developers.cloudflare.com/sandbox/sdk/guides/streaming-output/index.md) |
| Sessions / shell state across commands | [Sessions concept](https://developers.cloudflare.com/sandbox/sdk/concepts/sessions/index.md) · [Sessions API](https://developers.cloudflare.com/sandbox/sdk/api/sessions/index.md) |
| `getSandbox` options, sleep, destroy | [Lifecycle API](https://developers.cloudflare.com/sandbox/sdk/api/lifecycle/index.md) · [Sandbox options](https://developers.cloudflare.com/sandbox/sdk/configuration/sandbox-options/index.md) |
| Env vars | [Environment variables](https://developers.cloudflare.com/sandbox/sdk/configuration/environment-variables/index.md) |
| Files | [Files API](https://developers.cloudflare.com/sandbox/sdk/api/files/index.md) · [Manage files](https://developers.cloudflare.com/sandbox/sdk/guides/manage-files/index.md) · [File watching](https://developers.cloudflare.com/sandbox/sdk/api/file-watching/index.md) |
| Buckets / mounts | [Storage API](https://developers.cloudflare.com/sandbox/sdk/api/storage/index.md) · [Mount buckets](https://developers.cloudflare.com/sandbox/sdk/guides/mount-buckets/index.md) |
| Backups | [Backups API](https://developers.cloudflare.com/sandbox/sdk/api/backups/index.md) · [Backup and restore](https://developers.cloudflare.com/sandbox/sdk/guides/backup-restore/index.md) |
| Ports, preview URLs, expose | [Ports API](https://developers.cloudflare.com/sandbox/sdk/api/ports/index.md) · [Expose services](https://developers.cloudflare.com/sandbox/sdk/guides/expose-services/index.md) |
| Tunnels | [Tunnels API](https://developers.cloudflare.com/sandbox/sdk/api/tunnels/index.md) |
| Proxy / Workers connections | [Proxy requests](https://developers.cloudflare.com/sandbox/sdk/guides/proxy-requests/index.md) · [Workers connections](https://developers.cloudflare.com/sandbox/sdk/guides/workers-connections/index.md) |
| Browser / PTY terminal | [Terminal API](https://developers.cloudflare.com/sandbox/sdk/api/terminal/index.md) · [Terminal concept](https://developers.cloudflare.com/sandbox/sdk/concepts/terminal/index.md) · [Browser terminals](https://developers.cloudflare.com/sandbox/sdk/guides/browser-terminals/index.md) |
| Code interpreter | [Interpreter API](https://developers.cloudflare.com/sandbox/sdk/api/interpreter/index.md) · [Code execution](https://developers.cloudflare.com/sandbox/sdk/guides/code-execution/index.md) |
| Git in the sandbox | [Git workflows](https://developers.cloudflare.com/sandbox/sdk/guides/git-workflows/index.md) |
| Secrets / egress | [Outbound traffic](https://developers.cloudflare.com/sandbox/sdk/guides/outbound-traffic/index.md) |
| WebSockets | [WebSocket connections](https://developers.cloudflare.com/sandbox/sdk/guides/websocket-connections/index.md) |
| Docker-in-Docker | [Docker in Docker](https://developers.cloudflare.com/sandbox/sdk/guides/docker-in-docker/index.md) |
| Production deploy | [Production deployment](https://developers.cloudflare.com/sandbox/sdk/guides/preview-urls-custom-domain/index.md) |
| Containers concept | [Containers](https://developers.cloudflare.com/sandbox/sdk/concepts/containers/index.md) |
| How-to index | [Guides](https://developers.cloudflare.com/sandbox/sdk/guides/index.md) |
| API index | [API reference](https://developers.cloudflare.com/sandbox/sdk/api/index.md) |
| Deprecated APIs **while staying on `0.x`** | [Sandbox SDK 0.x docs](https://developers.cloudflare.com/sandbox/sdk/index.md) |
| Self-deployed bridge | [Bridge](https://developers.cloudflare.com/sandbox/sdk/bridge/index.md) · [Bridge HTTP API](https://developers.cloudflare.com/sandbox/sdk/bridge/http-api/index.md) |
| Examples (`0.x` / `main`) | [examples on GitHub](https://github.com/cloudflare/sandbox-sdk/tree/main/examples) |
| New work on `1.x` GA | **`sandbox-next`** · [Sandbox 1.x overview](https://developers.cloudflare.com/sandbox/index.md) |
| Port existing `0.x` app to `1.0` GA | **`sandbox-migrate-to-next`** · [Migrate from 0.x](https://developers.cloudflare.com/sandbox/sdk/migrate/index.md) |

### Deprecated-API cleanup (stay on `0.x`)

Pin `@cloudflare/sandbox@0.x` + matching `0.x` image first, then verify replacements against installed `0.x` types. Typical search:

```sh
rg 'SANDBOX_TRANSPORT|transport:|exposePort\(|enableDefaultSession|execStream\(|readFileStream|writeFileStream'
```

This path does **not** switch you to `1.x` GA.

## 4. Before you ship

- Worker package and container image pinned on the **same `0.x`** line
- Typecheck against installed `0.x` types
- No live secrets in sandbox env
- If using deprecated `0.x` transports/helpers, finish or track cleanup against `0.x` docs
- When the team is ready for `1.x` GA, use **`sandbox-migrate-to-next`**—do not force cutover unprompted
