# Memory: UI interactive states lessons

> Split from [ui-lessons.md](ui-lessons.md) for the router budget (2026-11-30). Hover, active, focus-visible, cursor, tap-highlight, dropdown/menu, and forced-colors interaction invariants across admin dashboards and public web surfaces; each states symptom, root cause, durable invariant, fix, and regression check. The repository stays authoritative.

## Lesson: Hover-open plus click-toggle mega menu closes on first mouse click

### Symptom
Clicking a desktop nav trigger that also opens on mouse hover immediately closes the dropdown on the first click.

### Root cause
Mouse movement onto the trigger fires pointerenter/mouseenter (queuing open=true) milliseconds before click fires setOpen(prev => !prev), flipping queued prev=true back to false before or right after React flushes.

### Durable invariant
A trigger supporting both mouse hover-open and click/keyboard toggle must stay open when clicked immediately after mouse pointer entry, while still toggling closed on deliberate subsequent clicks, Escape, or touch/keyboard toggles.

### Fix
Record hoverOpenedAtRef.current = Date.now() in onPointerEnter when e.pointerType === 'mouse' and !isOpen, and inside onClick use functional state setOpen(prev => (prev && Date.now() - hoverOpenedAtRef.current < 400 ? true : !prev)).

### Regression check
Open page in Playwright at desktop viewport, click the closed nav trigger once from cold pointer position, assert aria-expanded='true' and menu visible, then press Escape and assert aria-expanded='false'.

> Promoted from a reviewed local candidate on 2026-11-22.


---


## Lesson: Interactive states: no surprise click backgrounds, shape shifts, or missing hover/active feedback

### Symptom
Sidebar links and sub-links flashed rounded blue boxes (#eef1fb) on hover or click, header text links sprouted gray pill backgrounds on hover, buttons jumped 1px down (translate-y-px) with mismatched corner radii and default cursors, dropdown items flashed blue accent blocks, filter buttons used stray rounded-full pills, mobile taps flashed browser highlight boxes, and public mini-site controls lacked hover/active transitions (with forced-colors color-interpolation jitter on animated toggles).

### Root cause
Stock shadcn/Base UI defaults (active:bg-sidebar-accent, hover:bg-sidebar-accent, active:not-aria-[haspopup]:translate-y-px, focus:bg-accent, cursor-default), Tailwind v4 button { cursor: default } preflight, ad-hoc per-route filter pills, unstyled SSR public controls, and CSS transitions firing during @media (forced-colors: active) system-color switches.

### Durable invariant
Plain text, sidebar, and header links must never sprout rounded pill backgrounds or heavy elevation jumps on hover or click; use crisp color transitions (or designed underlines) and keyboard-only :focus-visible. Buttons must never shift layout (translate-y) or morph shape on click, must share one consistent radius per surface (rounded-lg in admin), must set cursor: pointer on enabled buttons and -webkit-tap-highlight-color: transparent globally, must provide calm :hover and :active feedback across both admin and public SSR surfaces, must use neutral slate highlight (data-highlighted:bg-slate-100) in menu popups, and must disable background transitions under @media (forced-colors: active).

### Fix
Strip bg-sidebar-accent hover/active from sidebar links/sub-links and translate-y-px from Button; unify button and filter radii, set cursor: pointer on enabled buttons and -webkit-tap-highlight-color: transparent in base CSS; switch Base UI dropdown items to data-highlighted:bg-slate-100; remove hover pill backgrounds from header text links (.login-lk) and heavy hover float shadows from jump strips; add restrained :hover/:active transitions on public brand and mini-site controls with transition: none in @media (forced-colors: active).

### Regression check
In Playwright, hover and mouse.down() on sidebar sub-links, header text links, buttons, dropdown items, and filter controls: assert backgroundColor is transparent on text/sub-links, transform is none and cursor is pointer on buttons, consistent borderRadius on admin filters, zero overflow/console errors at 390/1366/1440px, and instant system colors under emulateMedia({ forcedColors: 'active' }).

> Promoted from a reviewed local candidate on 2026-11-30.
