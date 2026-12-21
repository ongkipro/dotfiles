# Memory: UI interactive states lessons

> Split from [ui-lessons.md](ui-lessons.md) for the router budget (2026-11-30). Hover, active, focus-visible, cursor, tap-highlight, dropdown/menu, drawer, and forced-colors interaction invariants across admin dashboards and public web surfaces; each states symptom, root cause, durable invariant, fix, and regression check. The repository stays authoritative.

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


---


## Lesson: Playwright cannot plant a __Host- cookie for another host; replay as a header

### Symptom
browserContext.addCookies with {name:'__Host-…', url: otherHost} failed: Protocol error (Storage.setCookies): Invalid cookie fields

### Root cause
Chrome's DevTools protocol enforces the __Host- prefix rules on injected cookies, so a cross-host replay of a stolen session cannot be staged as a cookie

### Durable invariant
A cookie-replay isolation test must still send the stolen value to the other host, or it proves nothing

### Fix
Use browser.newContext({ extraHTTPHeaders: { cookie: '__Host-name=value' } }) for the replaying context; assert the redirect to login and 401 on the API

### Regression check
tests/browser/isolation.spec.ts ISO-3/AUTHZ-1 test passes and a replay with the platform cookie name returns 401 on /api/platform/tenants

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Playwright click() can hang forever in javaScriptEnabled:false contexts

### Symptom
In a browser context with javaScriptEnabled:false, locator.click() intermittently times out; the call log shows 2x 'element is not stable', then 'retrying click action', 'waiting 20ms', and nothing more until the test timeout.

### Root cause
Playwright 1.63 retries a not-stable target after 0/20/100/100/500 ms using setTimeout in the page's utility world. With JavaScript disabled Chromium never runs those setTimeout callbacks (requestAnimationFrame still runs), so after two not-stable checks the retry never resumes.

### Durable invariant
In JS-disabled contexts, never rely on Playwright actions whose retry waits on in-page timers; use actions without actionability retries.

### Fix
Activate submit buttons and links in JS-disabled contexts with locator.press('Enter') (focus + keyboard, no stability wait); the form POST still carries the pressed button as submitter.

### Regression check
Reproduce: JS-disabled page with a continuously moving submit button; click() hangs at 'waiting 20ms', press('Enter') submits within ~150 ms. Repeat the no-JS specs with --repeat-each.

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Opt-in link underline policy: never blanket a:hover underline with component blacklists

### Symptom
Newly added pill links, stat tiles, voucher chips, quick-tag chips, nav pills, and composite card rows accidentally display underlines on hover, looking cluttered and unpolished.

### Root cause
Global a:hover { text-decoration: underline } paired with a manual :is(.btn, .chip, ...):hover { text-decoration: none } suppression list leaks underlines onto every newly created link-based UI component.

### Durable invariant
Keep a { text-decoration: none } as the default across all interactive components (buttons, pills, chips, tags, badges, tabs, nav items, cards, tiles, media, icon+label rows). Opt in to underline ONLY for: (1) inline links inside prose/paragraphs/help copy (always underlined for WCAG 1.4.1 clarity), and (2) explicit standalone text links (breadcrumbs, section links, table/list text titles, back links, footer column text links) on hover. Composite rows in Tailwind/shadcn use hover:bg-muted/50 + group-hover:text-primary instead of row-wide hover:underline.

### Fix
Remove global a:hover underline and the brittle :is(...) exclusion list; declare explicit :where(.prose a, p > a:not([class]), ...) default underline and explicit standalone text-link :hover underline; give pills/cards/tiles tactile border/bg/color/chevron hover feedback instead.

### Regression check
Hover every pill, chip, tile, card, nav link, breadcrumb, section link, and inline paragraph link in Playwright and assert getComputedStyle(el).textDecorationLine === 'none' on all container/composite components and 'underline' only on prose/standalone text links.

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Lazy-mounted drawers auto-close on first open when route-close useEffect lacks previous-location ref

### Symptom
First click/tap on a mobile menu or drawer trigger briefly opens and immediately closes the drawer, while subsequent taps work normally.

### Root cause
When a parent lazy-mounts a Drawer/Dialog only after first open (e.g. hasOpened && <Drawer isOpen={isOpen} />), an unguarded useEffect(() => { if (isOpen) onClose(); }, [location.pathname, location.search]) executes on initial mount while isOpen is already true and immediately calls onClose().

### Durable invariant
Route-change dismissal effects inside lazy-mounted overlays must compare current pathname/search against a ref initialized on mount and only invoke onClose() when the location actually changes after mount.

### Fix
Initialize const prevLocationRef = useRef(location.pathname + location.search) and only call onClose() when the concatenated location differs from prevLocationRef.current, updating the ref first.

### Regression check
In Playwright on a fresh page load, click the trigger once and assert the dialog/drawer remains [data-state=open] without needing a second click.

> Promoted from a reviewed local candidate on 2026-11-22.


---


## Lesson: HTML checkbox must precede hidden fallback input for FormData.get and Astro Actions

### Symptom
Submitting an edit form with a checked boolean checkbox silently writes 0/false and can never re-enable the flag from the UI.

### Root cause
Astro Actions accept:'form' reads fields with FormData.get(name), which per the Fetch spec returns the first entry in DOM order; placing <input type='hidden' name='active' value='0'> before <input type='checkbox' name='active' value='1'> makes checked submissions send ['0','1'] so get() always returns '0'.

### Durable invariant
Whenever a checkbox pairs with a hidden unchecked fallback of the same name under FormData.get(), the checkbox must appear before the hidden input in DOM order.

### Fix
Move <input type='hidden' name='flag' value='0'> after <input type='checkbox' name='flag' value='1'> so checked submits ['1','0'] -> '1' and unchecked submits ['0'] -> '0'.

### Regression check
Submit URLSearchParams([['active','1'],['active','0']]) and assert flag stays 1, plus assert checkbox index < hidden input index in rendered HTML.

> Promoted from a reviewed local candidate on 2026-12-13.


---


## Lesson: Fixed mobile drawer clipped inside sticky backdrop-blur header

### Symptom
position:fixed inset-0 mobile drawer collapsed to 64px header height after scrolling mid-page or on light-header routes

### Root cause
backdrop-filter (backdrop-blur-sm) on sticky header establishes a new CSS containing block for fixed descendants

### Durable invariant
Mount full-viewport fixed drawers as siblings outside header and test opening them at scrollY>0 in Playwright

### Fix
Moved #mobile-nav-drawer outside <header> with document-scoped script selectors and html.drawer-open scroll lock

### Regression check
Playwright mid-page scrollY=1200 test asserts panelRect.top===0 and panelRect.height===window.innerHeight

> Promoted from a reviewed local candidate on 2026-12-21.
