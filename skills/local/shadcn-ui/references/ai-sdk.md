# Chat UI, scripted AI SDK transport and real services

Choose the smallest layer. A registry component is copied UI source;
`@shadcn/helpers` is a package, not an item for `shadcn add`. The `ui-sdk`
primitive base is unrelated to the `ai` transport.

| Request | Use | Do not infer |
| --- | --- | --- |
| Present a transcript or local inbox | Existing message types and components | That an AI dependency is needed |
| Exercise streaming in an existing AI SDK demo | `@shadcn/helpers/ai-sdk` with the existing `@ai-sdk/react` hook | That the provider, storage or real tools work |
| Existing TanStack AI project | Inspect `@shadcn/helpers/tanstack-ai` and its own framework documentation | Compatibility from TanStack Router or Table alone |
| Real chat service | `full-stack-development` and framework owner for the actual service contract | Permission to call a provider or substitute a scripted success |

Inspect manifests, lockfile, local UI modifications and tests first. Reuse a
working in-memory demo if it already covers the requested states. Never replace
a project transport globally. Keep examples isolated from production imports.
For a helper-only change, do not initialize a design system or switch bases.

## UI composition

Check registry availability for the project's base. On CLI 4.24.1 `docs`
returned no links for `message-scroller` and `bubble` while `view` resolved
both. Follow the [official chat rules](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/skills/shadcn/rules/chat.md)
and the actual copied source. Preview only the missing items before adding.

For a scrolling thread use MessageScrollerProvider > MessageScroller >
MessageScrollerViewport > MessageScrollerContent > MessageScrollerItem.
Use a stable message ID, not the index, including during streaming. Put the
jump button after the viewport inside the scroller. Compose Message and
Bubble for rows, Marker for dividers, Attachment for previews and CodeBlock
for code. Render public status events only; never expose hidden reasoning.

## Scripted fixture

Checked 2026-12-17: `@shadcn/helpers@0.3.0` declares `ai >=7.0.0 <8`
for this adapter. The optional peers support separate adapters, not arbitrary
SDK versions. Do not upgrade a project's major version to fit the example.
Smoke-tested with `ai@7.1.8` and `@ai-sdk/react@4.0.204`.

```js
import { createChat } from "@shadcn/helpers/ai-sdk"

const demo = createChat()
  .user("What changed?").assistant("Search now supports filters.")
  .user("Which filters?").assistant("Date and status.")
const initial = demo.get(0)
const transport = demo.transport({ delayMs: 0, fallback: "Demo complete." })
```

In a React client use `useChat({ messages: initial, transport })` from
`@ai-sdk/react`. Keep the fixture stable for the current thread and reset
on an explicit new conversation. Derive `next = demo.next(messages)` from
the current transcript, not an integer. Send `sendMessage(next)` only from
an explicit action when `next` exists and status is `ready`. Disable advance
while submitted or streaming. At exhaustion offer reset; fallback handles
extra free text, not an extra scripted turn. Preserve IDs across updates.

For a reproducible local smoke test append this block to the previous one
in a disposable ES module with the compatible packages, not in a live app:

```js
import { Chat } from "@ai-sdk/react"
import assert from "node:assert/strict"

const chat = new Chat({ messages: initial, transport })
for (const expected of ["Search now supports filters.", "Date and status."]) {
  const next = demo.next(chat.messages)
  assert.equal(next.role, "user")
  await chat.sendMessage(next)
  assert.equal(chat.status, "ready")
  assert.equal(chat.messages.at(-1).parts[0].text, expected)
}
assert.equal(demo.next(chat.messages), null)
await chat.sendMessage({ text: "More?" })
assert.equal(chat.messages.at(-1).parts[0].text, "Demo complete.")
const failure = createChat().user("Report").error("Offline")
const failed = new Chat({ transport: failure.transport({ delayMs: 0 }) })
await failed.sendMessage(failure.next([]))
assert.equal(failed.status, "error")
assert.equal(failed.error.message, "Offline")
console.log("PASS: two turns, exhaustion, fallback and scripted error")
```

This exercises the SDK client, not React rendering. For visible changes use
`ui-validation`: check keyboard send, narrow/wide layout, scrolling away
from the bottom, jump to latest, duplicate submits, stop during a delayed
turn, visible errors, reset and isolation across threads. For simulated
approvals check both decisions without real tool execution. Stop is not
reconnection; this transport does not resume a dropped stream. No provider,
API key, production traffic or real account data belongs in the fixture.

Sources: [AI SDK helper](https://ui.shadcn.com/docs/helpers/ai-sdk),
[adapter overview](https://ui.shadcn.com/docs/changelog/2026-07-helpers),
[published package](https://registry.npmjs.org/@shadcn%2fhelpers/0.3.0).
