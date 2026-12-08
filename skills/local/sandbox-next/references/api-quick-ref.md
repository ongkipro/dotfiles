# Sandbox `@next` API documentation (Historical Pre-GA Reference)

> **Historical pre-GA (`@next`) reference — do NOT follow for `@cloudflare/sandbox@1.x` GA.** GA `1.x` (`1.0.3` npm `latest`) replaced `Sandbox` / `getSandbox()` with a user-authored Durable Object calling `this.ctx.container` plus `/usr/local/bin/sandbox-shim`. For current `1.x` GA APIs, use [Sandbox 1.x reference](https://developers.cloudflare.com/sandbox/reference/index.md) and [Durable Object container API](https://developers.cloudflare.com/containers/api/durable-object-container/index.md).

Use this historical reference only when inspecting an older pre-GA `@cloudflare/sandbox@next` codebase. Existing `0.x` apps and `0.x`-to-`1.x` GA migrations have no owned skill; use the official Sandbox 0.x and migration docs.

Fetch the page for the task before implementing and check signatures against installed `@cloudflare/sandbox@next` types.

| Task | Documentation |
| --- | --- |
| Launch commands, collect output, stream logs, wait for readiness, inspect or stop processes | [Processes API](https://developers.cloudflare.com/sandbox/index.md) and [Process execution](https://developers.cloudflare.com/sandbox/index.md) |
| Understand sandbox IDs, container lifetime, sleep, destruction, and durable state | [Sandbox lifecycle](https://developers.cloudflare.com/sandbox/index.md) |
| Configure sleep, keep-alive, and ID normalization | [Sandbox options](https://developers.cloudflare.com/sandbox/sdk/configuration/sandbox-options/index.md); omit removed session and transport fields on `@next`. |
| Create, connect, write to, resize, or stop interactive terminals | [Terminals API](https://developers.cloudflare.com/sandbox/index.md) and [Terminals](https://developers.cloudflare.com/sandbox/index.md) |
| Attach the interpreter, manage contexts, run code, or consume streamed results | [Interpreter](https://developers.cloudflare.com/sandbox/index.md) and [Interpreter API](https://developers.cloudflare.com/sandbox/index.md) |
| Set sandbox or per-launch environment | [Environment variables](https://developers.cloudflare.com/sandbox/index.md) |
| Keep external API credentials in the Worker | [Outbound traffic](https://developers.cloudflare.com/sandbox/sdk/guides/outbound-traffic/index.md) |
| Handle startup failures, interrupted work, stale handles, or local wait cancellation | [Errors and recovery](https://developers.cloudflare.com/sandbox/index.md) and [Errors API](https://developers.cloudflare.com/sandbox/index.md) |
| Find other preview APIs | [Preview API reference](https://developers.cloudflare.com/sandbox/index.md) |

For files, mounts, backups, ports, and tunnels, follow the shared-surface links in the [preview overview](https://developers.cloudflare.com/sandbox/index.md). Use main-docs signatures only where that overview says they still apply; ignore stable-only session and transport options.
