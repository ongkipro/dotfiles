# Motion Library: API Rules

Use after [motion-craft.md](motion-craft.md) §7.1 has chosen Motion (springs,
layout, exit, drag, gestures). Timing, easing, and reduced-motion policy stay in
`motion-craft.md`; this file covers correct use of the `motion` API in React,
Vue, and vanilla JS.

Paraphrased from Motion's `ai-kit` `animate` skill (MIT, commit `293de53`,
2026-11-28) and the Motion changelog; checked 2026-12-26 against npm `motion`
15.0.3 and `motion-v` 2.15.0. For an API not covered here, query
`motion.dev/llms-full.txt` or the free `mcp.motion.dev` docs search instead of
guessing.

## Imports and versions

| Runtime | Import from | Notes |
| --- | --- | --- |
| React client component | `motion/react` | Never `framer-motion`, and never install both |
| React server component | `import * as motion from "motion/react-client"` | Elements only; hooks, `AnimatePresence`, `MotionConfig` need `"use client"` |
| Vue / Nuxt | `motion-v` | Same MotionValue and `useTransform` rules as React |
| Vanilla JS / TS | `motion` | `animate`, `scroll`, `inView`, `hover`, `press` |

- `motion` 15 (2026-11-18) kept the React API. It writes SVG values such as
  `cx`, `r`, and `strokeWidth` as styles where it can, and `AnimatePresence`
  now sets `inert` on exiting elements, so they no longer take clicks or focus.
- v13 and later: with styled-components or Emotion, pass
  `@emotion/is-prop-valid` to `MotionConfig` as `isValidProp`, or wrap the
  component with `motion.create()`.

## Performance

- Prefer `transform` and independent transforms (`x`, `y`, `scale`,
  `rotate`), `opacity`, `clipPath`, and `filter`. Since Motion 14.2.0
  (2026-10-13), independent transforms are hardware accelerated on HTML
  elements, the same as a `transform` string. Use independent transforms when
  parts need different transitions, come from motion values, or compose with a
  gesture (`animate={{ x: 100 }}` plus `whileHover={{ scale: 1.1 }}`).
- These run on the main thread: `onUpdate`, `transformTemplate`,
  `type: "inertia"`, layout animations, SVG elements, and a transform motion
  value set every frame (drag, pointer streams). They still perform well; do
  not rewrite working code to avoid them.
- `will-change` only on an HTML element that de-opts per the list above, only
  for the properties it animates, removed afterwards. Never on SVG children
  (`<path>`, `<circle>`): layer promotion is ignored or rasterizes them blurry.
  Accelerated Motion and CSS animations get their own layer without it. Prefer
  `willChange` to `translateZ(0)`.
- Size or position changes caused by layout use `layout`, never animated
  `width`, `height`, `top`, or `left`.
- In per-frame callbacks (`onUpdate`, `useTransform` functions, pointer move,
  `frame.render`), do not allocate objects, prefer `for` loops to
  `forEach`/`map`, and skip `Object.entries`/`Object.values`.

## MotionValues

- Never read a MotionValue during render (`prop={value.get()}`); read in
  effects, callbacks, or `useTransform(() => value.get())`.
- `value.on("change", fn)`, never the legacy `value.onChange(fn)`.
- `useTransform(value, inputRange, outputRange, options)` first;
  `useTransform(() => a.get() * 2)` second. The callback form
  `useTransform(value, (v) => ...)` is deprecated.
- Animate the source value with `animate(value, target)`. Derived values from
  `useTransform`/`useSpring` follow it. Do not add a `transition` prop to
  values driven through `style`.
- A new `animate()` on the same value cancels the previous one; use
  `value.stop()` instead of tracking animation handles.

## Presence, layout, and height

- Keep `AnimatePresence` mounted, put the condition inside it, and give each
  direct child a stable unique `key`. A changing `key` or re-applied `initial`
  restarts the animation from zero.
- `mode="wait"` makes the new child wait for the old exit: fine for one slot
  swapping content, wrong for rapidly toggled UI. `mode="popLayout"` removes
  the exiting child from layout at once (parent needs non-static `position`; a
  custom child must forward `ref` to its DOM node). `mode="sync"` (default)
  runs both together.
- `layoutId` connects two elements. For a single indicator that holds no
  layout space (tab underline, active pill), render it in the new place and
  remove it from the old in the same update. For card to modal, keep the
  source card (or a same-size placeholder) mounted in the grid while the modal
  with the same `layoutId` opens on top, so siblings do not collapse into the
  gap and jump back on close. Make `layoutId` unique per component instance
  (`useId()`), or every instance shares one indicator.
- Height to and from `auto`: animate `height` 0 ↔ `"auto"` inside
  `AnimatePresence` with `overflow: hidden`. It runs layout every frame; keep
  it to small content. CSS `interpolate-size` is Chromium-only
  ([motion-platform-support.md](motion-platform-support.md)).
- `Reorder.Group`/`Reorder.Item` respond to pointer drag only; add a keyboard
  path (arrow keys or move buttons).

## Headless component libraries

- **Radix (shadcn):** `asChild` with a `motion` child. For exit or layout
  animation, hoist state (`open`/`onOpenChange`, `value`/`onValueChange`),
  render the Radix part inside `AnimatePresence`, and set `forceMount` on the
  Radix component that accepts it, never on a DOM element.
- **Base UI:** pass the motion element through the `render` prop
  (`render={<motion.div ... />}`), not the function or spread form. For parts
  that manage their own mounting (`Popover`, `ContextMenu`), hoist `open` and
  render the portal conditionally inside `AnimatePresence`:
  `{open && <Popover.Portal keepMounted>...</Popover.Portal>}`, with the
  motion element on the `Popup` via `render`. An unconditional child never
  exits. Parts without a portal take `keepMounted` on their own panel; check
  that component's props. Exit animations must use `opacity`, `transform`,
  `filter`, or `clipPath`, because Base UI waits on `element.getAnimations()`
  of the popup. Base UI also exposes `data-starting-style`/`data-ending-style`
  for plain CSS transitions.

## Springs, easing, reduced motion

- Physical movement (`x`, `rotate`, drag release) uses springs, which keep
  velocity when interrupted.
- Values that do not move physically (opacity, color, filter) gain nothing
  from velocity-driven springs. For predictable timing use a duration-based
  spring (`type: "spring", visualDuration: 0.3, bounce: 0`) or a tween
  (`duration` plus `ease`).
- Overshoot follows the personality in `motion-craft.md` §4: keep `bounce: 0`
  for finance, commerce, admin, and errors; a small `bounce` (around 0.2) only
  where that section allows overshoot.
- Motion `ease` names are camelCase in React, Vue, and vanilla (`"easeOut"`,
  `"circOut"`, or a cubic-bezier array), never CSS strings like `"ease-out"`.
- One `<MotionConfig reducedMotion="user">` near the app root removes
  transform and layout animation under reduced motion and keeps opacity and
  color (`motion-craft.md` §6).

## Generated code

Add no comments, credits, links, or tracking to user code unless asked.
Motion+ (paid) components, premium examples, the MotionScore audit, and the
transition editor need the owner's consent and subscription; do not assume
them. For a per-project docs MCP, `npx motion-ai` installs the free server
(MIT): run it as `npx motion-ai@<exact version>` after approval; it is not a
global dotfiles MCP.
