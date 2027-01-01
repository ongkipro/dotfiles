# Sizes and type for public pages

Starting sizes for text, controls, icons and distances on public pages. Admin
screens use `admin-dashboard` (`admin-visual-contract.md`). An accepted
`DESIGN.md` or the owner's direction wins. Floors live in
[accessibility-notes.md](accessibility-notes.md), fluid `clamp()` tokens in
[color-scales-and-skinning.md](color-scales-and-skinning.md); this file says
which role gets which size.

## Role table

Source column: **S** published value, **M** measured on live sites
(2027-01-01), **H** house pick inside that range. Never present an H as a rule.

| Role | Phone | Desktop | Line height | Basis |
|---|---|---|---|---|
| Page title, marketing | 28-34 | 44-56 | 1.05-1.2 | S GOV.UK 32→48, Material 28-36; M 24-40 → 48-72 |
| Page title, tool or form page | 24-28 | 32-36 | 1.15-1.2 | S GOV.UK 27→36, Carbon 28-32 |
| Section title | 20-26 | 24-36 | 1.1-1.3 | S GOV.UK 21→24 and 27→36; M 22-36 → 30-56 |
| Card or group title | 18-20 | 18-20 | 1.3-1.4 | S GOV.UK 19, Carbon 20/28 |
| Body, facts the reader came for (address, price, hours) | 16 | 16-18 | 1.5 | S USWDS at least 16, GOV.UK 19; M 14-19 |
| Secondary line, hint | 14 | 14 | 1.4-1.5 | S Carbon and Material 14/20 |
| Caption, legal, tab-bar label | 12, never less | 12 | 1.33 | S Carbon 12/16; H floor |
| Form input text | 16 | 16 | - | S under 16 makes iOS Safari zoom on focus |
| Input height | 48 | 44-48 | - | M 42-50; H |
| Main button: height / text | 44-48 / 16 | 40-48 / 16 | 1 | S Carbon 40 and 48; M 36-56 / 14-19 |
| Touch target | 44 | 24 or more | - | S WCAG AA 24, Carbon 44, Android 48: they differ, 44 is the house floor |
| Icon beside text / in navigation / alone | 16 / 20 / 24 | same | - | S Carbon 16, 20, 24, 32 |
| Running text measure | fills the column | 45-75 characters, aim 66 | - | S USWDS, GOV.UK, web.dev |
| Space between paragraphs | 1em or more | same | - | S USWDS |

Widths to think in (S Android): below 600 compact, 600-839 medium, 840-1199
expanded, 1200 and up large; height below 480 is a phone on its side. Breakpoints
still come from where the content breaks, not from this list.

## Rules that decide between the numbers

1. **Size follows the job, not the element.** The one fact the page exists for is
   body size or larger. Shrinking it to 14 to fit the first screen is the wrong
   trade; cut words or let it scroll.
2. **Levels must be seen.** Neighbouring title levels differ by about 1.2 times or
   more, or by weight as well (H).
3. **Few sizes.** Aim for at most 7 rendered sizes on a page (H). Measured pages ran
   from 5 to 14; drawn pictures with lettering count as noise, not as text.
4. **Bigger text, tighter lines.** 1.5 at 16, about 1.2 at 28-36, 1.05-1.1 above 48.
   Unitless values. Sizes in `rem`, or `clamp()` with a `rem` part; never `vw` alone.
5. **Weight is not size.** 600-700 is enough for titles; raise size or space before
   going to 800. A minimalist brief means fewer weights, not smaller text.
6. **Same size, same component.** Inputs and buttons in one row share a height.

Distances (H, steps 4 8 12 16 24 32 48 64): inside a group 8-12, title to its facts
12-16, group to group 24, header to title 24 phone and 48 desktop, section to section
48 phone and 64 desktop. Check with the rhythm and width sweep in `ui-validation`.

## Validate, do not assume

- `ui-audit check <url>` covers `tiny-text`, `body-size`, `input-zoom`, `target-size`
  and `contrast`. `body-size` is a WARN: explain it or fix it, do not skip it.
- `ui-audit teardown <urls>` records sizes of references in `facts.json`. A measured
  competitor size is an observation, not a rule: one Indonesian shipping site
  measured runs 14 px body text, which is no reason to copy it.
- Browser text zoom to 200 % loses nothing (WCAG 1.4.4).

## Sources (read 2027-01-01)

- https://design-system.service.gov.uk/styles/type-scale/
- https://carbondesignsystem.com/elements/typography/type-sets/ ,
  https://carbondesignsystem.com/components/button/style/ ,
  https://carbondesignsystem.com/elements/icons/usage/
- https://developer.android.com/develop/ui/compose/designsystems/material3 ,
  https://developer.android.com/develop/ui/compose/accessibility/api-defaults ,
  https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes
- https://designsystem.digital.gov/components/typography/
- https://web.dev/learn/design/typography
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html ,
  https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
- https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/ (2021; secondary,
  current iOS not re-tested)
- Measured at 390 and 1280: gov.uk, stripe.com, shopify.com/id, jne.co.id,
  sicepat.com, biteship.com and two own sites. Apple HIG pages were empty when
  fetched, so no Apple number is used.
