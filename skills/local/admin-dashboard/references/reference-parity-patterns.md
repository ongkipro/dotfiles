# Admin reference patterns and regression evidence

Start from the accepted workflow and [target visual contract](admin-visual-contract.md).
These are selection examples, not a feature list or a second page inventory.

---

## 1. Choose by the operator's job

| Job | Start with | Change shape when | Volum XML lookup example |
| --- | --- | --- | --- |
| Spot a trend and decide whether to act | KPI, period, unit and comparison | Use a table when exact amounts drive the decision | `dashboard` |
| Reconcile transactions | Filtered table with aligned amounts and status | Use a detail page for a durable record or history | `payment-transactions` |
| Triage orders | Queue with primary identifier, status and next action | Use a linked detail page for multi-step work; restore list context on return | `ecommerce-orders`, `ecommerce-order-detail` |
| Inspect one payment without leaving the list | Short dialog or side panel | Use a page for deep links or lengthy edits | `dashboard.latest-payments` |
| Create a complex record | Dedicated form with grouped fields and error recovery | Prefer inline edit for a single reversible value | `ecommerce-product-create` |
| Change preferences | Settings rows and dirty-state footer | Confirm only consequential changes required by the contract | `settings-profile` |

**Moving reference:** record the checkout, revision and dirty scope. Treat
uncommitted examples as provisional. Look up the ID in `DEVELOPMENT-MAP.xml`,
follow the source and shared consumers, and recheck relevant changes before
handoff. A missing ID calls for source search, not a stale copy. Never pull,
reset or edit an active checkout merely to consume its patterns.

**Scope:** preserve attribution, not promotional chrome. A demo export,
invite or payment does not authorize that action. Omit unrequested controls
in new work; report gaps in existing work rather than silently adding or
removing behavior. For approved actions record actor, allowed state, result,
failure and recovery with `admin-product-ux`. For real writes hand off to
`full-stack-development` for server, persistence and test evidence. A toast,
local store or route group proves none of these.

---

## 2. Quiet Bento Cards & Flush Breakdown Strips

Dense fintech/treasury hubs can match rich benchmarks without "cards inside cards" or decorative chrome:

- **Edge-to-Edge Sparkline + Hairline Footer Strip**:
  - Use `overflow-hidden py-4 pb-0 shadow-none` on the card, give `CardContent` `flex flex-1 flex-col p-0`, pad only the upper KPI/header block (`px-4`), run the area sparkline flush edge-to-edge, and terminate with a full-bleed `<dl className="grid grid-cols-3 border-t md:grid-cols-6">` strip.
- **Single Internal Hairlines (No Doubled Borders)**:
  - Apply directional borders cleanly per grid index rather than full cell boxes:
    - 3-column mobile / 6-column desktop metric strip: cells `0..1` use `border-e border-b md:border-b-0`, cell `2` uses `border-b md:border-b-0 md:border-e`, cells `3..4` use `border-e`, and cell `5` adds no extra border.
- **Typography, Layout & RTL Hygiene**:
  - Enforce the `text-floor` (`>= 12px` / `text-xs`) across micro-pills, badges, monospace addresses, and axis ticks — never drop to `text-[11px]`.
  - Pair monetary figures, balances, and counts with `tabular-nums`.
  - Keep `min-w-0` on flex/grid chart parents and use logical spacing/alignment (`ms-auto`, `me-*`, `ps-*`, `pe-*`, `border-e`, `text-start`, `text-end`).
  - Use `type="text"` paired with `inputMode="decimal"` for bidirectional crypto/FX quantity inputs so formatting/decimal entry stays smooth without native spinner artifacts; parse safely and validate positive bounds with `role="alert"`.

---

## 3. Multi-Route Regression & Hygiene Checklist

Apply checks to the changed behavior, not a presumed route count:

- **Pagination Custom `pageSize` Parity**:
  - When a `DataTable` sets a custom `initialState.pagination.pageSize` (for example `6` or `8`), ensure the `<Select>` options in `DataTablePagination` include that value; otherwise the active page-size trigger renders blank.
- **Narrow-Viewport Overflow Defense (`390px`)**:
  - Collapse secondary header button text cleanly (`hidden sm:inline` next to the icon) while preserving an explicit `aria-label`.
  - Wrap toolbar tab strips and action groups (`flex-wrap`), constrain embedded previews, and verify `document.documentElement.scrollWidth <= window.innerWidth` at `390px`.
- **Modular Domain Isolation & Map Sync**:
  - Use the target's module boundaries. Update its own canonical route map when ownership changes; do not copy the template's XML into a different stack.
- **Strict Test Locators & Pre-Handoff Gate**:
  - Use exact or dialog-scoped queries (`getByText('Trading', { exact: true })`, `dialog.getByText(...)`) when metric strips share substrings (`Trading` vs `Trading fees`).
  - Use the project's installed checks, not Volum's package scripts by default.

### Browser handoff

| Scope | Evidence for `ui-validation` |
| --- | --- |
| Changed route | Geometry per accepted contract; inspect narrow, tablet and wide states including navigation transitions. Use 390/768/1366/1536px as probes, not universal breakpoints. |
| Shared component | Trace consumers, verify each changed route and exercise another affected module if present. List sampled and untested consumers separately. |
| Interaction | Use real pointer and keyboard input. Check focus visibility, Escape and focus return for overlays, and back navigation for detail pages. |
| Data | Exercise applicable empty, loading, error/retry, populated, long-label, large-value and partial-data states. Verify page size and selection after filtering. |
| Appearance | Check supported light/dark and LTR/RTL variants when affected. Inspect icons, ticks and labels with actual localized content. |

Record revision, route, state, viewport, action, expected vs observed result,
artifact and omissions. Report blocked checks as unverified. For material
changes a separate reviewer inspects the actual renders; geometry alone does
not certify appearance or behavior.
