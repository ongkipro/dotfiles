# Admin Visual Contract — sizes, surfaces, and measured proof

Use this before building or changing any admin screen. It exists because admin
work kept landing "too small, too big, or not precise" and picking up
AI-template ornament: sizes were chosen per screen from several conflicting
sources, then judged from screenshots. Here one contract decides every size and
surface, and `scripts/admin-geometry.mjs` measures the render against it.

## Starting a new admin dashboard

Use `ongkipro/volum-admin` as the primary UI starter reference. Inspect an
available checkout read-only (`~/Projects/volum-admin` when present). Read
`README.md` and `docs/TEMPLATE-USAGE.md`, then locate the closest page in
`DEVELOPMENT-MAP.xml` and inspect its source. If unavailable, say so and use
the bundled baseline below; do not claim visual parity.

Reuse the shell, navigation, tables, forms, overlays and responsive states.
For a compatible Vite app start from those patterns; for Astro or Next.js port
only the needed pieces into the target router and component system. Preserve
attribution. Do not provision a repo, replace an existing design, or import
demo modules by default. `_authenticated`, client stores and fixtures do not
implement authentication, permissions, tenant isolation or persistence.

When adopting the template directly, inspect its `design/admin-contract.json`
before choosing the target contract. Its 56px header differs from the bundled
64px house default. Measure against the accepted target, not both.

## 1. Precedence — exactly one contract per product

1. **The repository's own accepted contract** (`design/admin-contract.json` or
   the project's documented tokens). Repository disk wins.
2. **House default** — the owner's accepted admin (shadcn new-york-v4), contract
   [`assets/size-contracts/volum-default.json`](../assets/size-contracts/volum-default.json).
   Default for every new admin unless the owner chooses otherwise.
3. **Compact clean-light** ([`compact.json`](../assets/size-contracts/compact.json))
   only when the owner explicitly asks for a denser back office.
4. **Comfort** ([`comfort.json`](../assets/size-contracts/comfort.json)) when
   the brief names operators aged 40+, counter or touch use, or a customer
   waiting at the desk (POS, cashier, warehouse, clinic front desk). Pick it
   from the brief's Audience line, not per screen.

**Why the default reads small (measured 2026-11-12).** Stock shadcn 4.23
primitives (`shadcn view`) and the `dashboard-01` block render body, table
cells, sidebar links and desktop inputs at 14px, with 12px meta/badges taking
~22% of visible characters; buttons inside the block drop to 28px. Polaris
resource-index renders 16px body on phones and 14px only on desktop. Health
Literacy Online 3.3 asks ≥ 16px body and ~19px for older readers; WCAG sets no
minimum size but 1.4.4 requires 200% resize, so zoom must never be locked.
The default contract is correct for a desk back office; it is the wrong
contract for a 45-year-old owner at a counter, which is why `comfort` exists.

Pick one at project start, copy it to `design/admin-contract.json`, and record
the choice. Never mix values from two contracts, never pick a size per screen,
and never take a number from the generic density ladder or Carbon/Fluent tables
when a contract exists; those are background evidence, not instructions.

## 2. Size roles

Every visible size maps to one role. A value not in this table is a defect, or
an intended deviation recorded in the project contract with its reason.

| Role | volum-default | compact | comfort | Tailwind / shadcn (default → compact / comfort) |
|---|---|---|---|---|
| Root font | 16px | 16px | 16px | never change `html` font-size, `zoom`, or lock the viewport meta to "fit" |
| Smallest visible text (`text-floor`) | 12px | 12px | 14px | nothing below it anywhere, including badges, chart ticks, captions |
| Body, table cell, form control text | 14px | 14px | 16px | `text-sm` → comfort `text-base` (inputs `text-base md:text-sm` → `text-base` always) |
| Meta, table header label, badge | 12px | 12px | 14px | `text-xs` → comfort `text-sm` |
| Section / card title | 16px / 600 | 16px / 600 | 18px / 600 | `text-base font-semibold` → comfort `text-lg` |
| Dialog / sheet title | 18px / 600 | 16px / 600 | 20px / 600 | stock `text-lg` → `text-base` / `text-xl`; replace stock `leading-none` (below) |
| Page title | 24px / 700 | 20px / 600 | 28px / 700 | `text-2xl font-bold tracking-[-0.02em]` → `text-xl` / `text-[28px]` |
| KPI value | 24px / 700 | 20px / 600 | 28px / 700 | same as page title; never larger than it |
| Button: sm / default / lg | 32 / 36 / 40 | 28 / 32 / 36 | 36 / 40 / 44 | `h-8/h-9/h-10` → `h-7/h-8/h-9` / `h-9/h-10/h-11`; comfort forms pair `lg` (44) with 44px inputs, toolbars pair `default` (40) with 40px controls |
| Icon button | 36 (toolbar 32) | 32 | 44 (toolbar 40) | `size-9` → `size-8` / `size-11` (toolbar `size-10`) |
| Input, select trigger: form / toolbar | 36 / 32 | 32 | 44 / 40 | `h-9`/`h-8` → `h-8` / `h-11`/`h-10` |
| Header | 64px | 48px | 64px | `h-16` → `h-12` / `h-16` |
| Sidebar expanded / icon rail | 256 / 48 | 240 / 48 | 256 / 56 | `SIDEBAR_WIDTH 16rem`/`3rem` → `15rem`/`3rem` / `16rem`/`3.5rem` |
| Sidebar link | 32px / 14px | 32px / 14px | 40px / 16px | `SidebarMenuButton` `h-8 text-sm` → comfort `h-10 text-base`; collapsed rail `group-data-[collapsible=icon]:size-8!` → `size-10!`; header/footer `size="lg"` stays 48px |
| Table header row | 40px | 32px | 44px | `TableHead h-10` → `h-8` / `h-11` |
| Table cell padding (vertical × horizontal) | 8 × 8px | 6 × 8px | 8 × 12px | `TableCell p-2` → `px-2 py-1.5` / `px-3 py-2` |
| Page padding | 16px × 24px | 16px | 16px × 24px | `Main` `px-4 py-6` → `p-4` |
| Gap: related / section | 8 / 16 or 24 | 8 / 16 | 8 / 24 | `gap-2` / `gap-4`, `flex flex-col gap-6` between page sections |
| Icon in text | 16px | 16px | 20px | `size-4` → comfort `size-5`, `text-muted-foreground` |
| Touch (`pointer: coarse`) | ≥ 44px hit area | ≥ 44px | ≥ 48px (advisory `touch-target` warns below 48) | raise height or hit area; WCAG 2.5.8 floor is 24px |

Typeface: keep the project's face; with none, the system UI stack (or Geist /
Inter where shadcn's preset already ships it). Use `tabular-nums` for money,
weights and counts. Never pick a face with a small x-height to "look premium";
at 14px it reads like 12px. One family plus a mono for IDs only.

Compact and comfort require editing the owned primitives once (`button.tsx`, `input.tsx`,
`textarea.tsx`, `select.tsx`, `table.tsx`, `sidebar.tsx`, `badge.tsx`), not overriding classes per call site.
`text-floor` measures own text nodes and text-bearing inputs (value or
placeholder), skips visually hidden `sr-only` text, and scales SVG `<text>` to
rendered px; CSS `::before`/`::after` text is not measured — review it by eye.
Per-call `className="h-7"` sprinkled through features is exactly the drift this
contract prevents.

### Rhythm and anatomy

Sizes above, distances here (`volum-default`; compact takes the lower end of a
range, comfort the upper). Sources per rule: [sources.md](sources.md). Numbers marked † are
the house pick where design systems differ.

- **Steps:** 4, 8, 12, 16, 24, 32; 2 and 6 only inside a control. Inside a group is
  always tighter than between groups, on phones too.
- **Titles:** three visible levels at most (page, section, body or label), each
  a clear size step apart. Line height 1.25–1.5†; stock `CardTitle` and
  `DialogTitle` ship `leading-none`, so a second line collides: use
  `leading-snug` in the primitive.
- **Title spacing:** more space above a title than below it: 24 above, 12 below†;
  title to its meta line 4†.
- **One `h1`** naming the page, no skipped level; a dialog has its own title. A
  second title directly under the first needs a different job (parent, record
  type, status); if it repeats the first, delete it. Same for dialog and section
  descriptions: only when the title does not already say it.
- **Page header:** the title wraps, never truncates. Actions sit at its end and
  align to its first line; when it is long or the screen narrow, the title takes its
  own full-width row. One primary action. Give the title block a real basis
  (`flex-[1_1_15rem] min-w-0`): with `flex-1` a wrapping row never wraps and two
  buttons crush the title on a phone. A dialog title clears the close button at every
  width (`pe-10`).
- **Before the first record:** title, one filter row, table head. Anything else
  above it needs a reason; measure its `y` before and after a change.
- **Pinned height:** pin only what is used while scrolling. Below 480px of
  viewport height (200% zoom on a 768px laptop leaves 384px) unpin headers, toolbars
  and footers with `@media (min-height: 480px)`.

| Part | Inside | Around |
|---|---|---|
| Field | 12 horizontal | label 8, help or error 4, next field 16–24, next group one step more; label always nearer its own field |
| Button | 16 horizontal, 12 for `sm`; icon gap 8 | 8 between buttons, 12 on touch |
| Row | one line 36–40, two lines 56–64† | head and data rows the same density; one control height per toolbar |
| Dialog | 24 padding, 16 between parts | 16px screen margin at least; head and foot stay, body scrolls, never sideways |
| Tab, menu item | tab 36, item 32, 8 horizontal | ≥ 44 on touch |
| Notice | 12 × 16, icon 16, icon gap 12 | title may wrap: drop stock `line-clamp-1` on `AlertTitle` |
| Empty state | text ≤ 384px wide, title to text 8, action 16–24 below | in a section or table: start-aligned with the content†; whole page: centred |

## 3. Clean surfaces — the anti-slop list

An admin screen is quiet: hierarchy comes from type, alignment, whitespace,
dividers, and tables, not from decoration. The scripted checks fail the build
evidence; the review items are checked by eye in `ui-validation`.

| Do not | Do instead | Check |
|---|---|---|
| Rounded colour-filled box holding an icon (KPI cards, list rows, empty states, settings links) | Plain 16px icon in `text-muted-foreground` beside the label, or no icon | `icon-tile` (scripted) |
| Gradients on surfaces, text, buttons, borders, or avatars | Flat `bg-background` / `bg-muted` tokens | `gradient` (scripted) |
| Soft drop shadow on every card | 1px `border`; shadow only on overlays (dialog, menu, popover, toast) | `shadow` max `shadow-sm` (default) / none (compact) |
| Random radii, `rounded-2xl`/`3xl` panels, pill-shaped buttons | Contract radii only: 4 / 6 / 8 / 10 (compact 4 / 6 / 8); full radius only for avatars and status dots | `radius` (scripted) |
| Rainbow of tinted chips and coloured panels | ≤ 5 distinct accent colours per screen, each with a meaning; status = icon/shape + text + colour | `accent-surfaces` (scripted) |
| Card around every region, cards inside cards | Sections separated by spacing and headings; one card only for a genuinely separate object | review |
| Coloured left-border accent bars, glow rings, glassmorphism, `backdrop-blur` outside overlays | Nothing; use a heading or a divider | review |
| Decorative blobs, illustrations, emoji, sparkles, "AI" badges | Real empty-state text plus the next action | review |
| Hover lift/scale/translate on rows and cards | Background tint on hover, visible focus ring | review |
| KPI card with icon tile, sparkline, delta chip, and footnote all at once | Label, value, one comparison sentence; add a sparkline only when the trend is the decision | review |
| Uppercase tracked micro-labels over every section | Sentence-case 14px/16px headings | review |

The stock house admin passes every scripted check; generated screens are what
add the ornament.

## 4. Measure, do not eyeball

```bash
# against the production build or preview (dev servers inject devtools overlays)
node ~/dotfiles/skills/local/admin-dashboard/scripts/admin-geometry.mjs \
  http://localhost:4173/orders --contract design/admin-contract.json \
  --viewports 390,1366,1536 --out design/evidence/geometry-orders
```

- Exit 0 = every visible element within the contract; 1 = drift (report names
  each offender with its value and label); 3 = no working browser — report
  **not checked**.
- **Viewports:** 390 (phone), 1366 and 1536 (common laptop CSS widths at 100% and
  125% OS scaling), plus the owner's actual screen once known — record it in the
  project contract. A screen judged only at 1280 or 1440 can still feel too
  large on a 1366 laptop.
- `NOT-CHECKED` means the page had no such element; measure a route that has
  tables or forms before claiming those roles pass.
- Measure every route you changed, in a state that shows its real content
  (seeded data, filters open where relevant). Overlays are only measured when
  opened; open them in a Playwright test when they are part of the change.
- `touch-target` is advisory: it lists controls under 44px (48px in comfort) on a phone so you
  decide where a larger hit area is needed. Checkboxes, switches and radios use `touch-target-toggle`
  (`labelTarget`): a small control inside a full-row `<label>` counts the row's width **and** height, but only
  when the label really activates a native input (a native control, or a hidden native input inside the
  label); a narrow label, a label without a native input, or a bare ARIA switch is measured by its own box.
- To adopt a deliberate change (e.g. a 72px header for a two-row shell), edit the
  project contract and record the reason beside it. Never widen `allowed` just to
  turn a run green.
