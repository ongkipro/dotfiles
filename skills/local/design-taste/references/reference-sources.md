# Reference sources

Where to look during `ui-audit teardown` (Step 2 of the UI workflow), and what each source may be used for.
Checked 2026-10-31 (Rewamp UI 2026-12-26); licences and access change, so recheck a source's terms
before relying on it for client work.

**Rule of thumb:** galleries are mood, chosen by a human; live shipped products,
design systems, and research are patterns the agent may open, measure, and cite.
Learning visual direction from AI-made templates trains toward the average we
are trying to leave.

## Roles

| Source | Use for | Who browses | Never |
|---|---|---|---|
| Live competitor and benchmark sites | UX conventions and teardown metrics | agent, real browser, human pace | brand assets, copy |
| Shopify Theme Store demos | storefront states and flows | agent | theme code or assets |
| Dribbble, Behance, Pinterest | mood for brand-heavy pages | owner pastes 1–3 items | scraping or automation (Dribbble ToS); admin or storefront patterns |
| Awwwards, recent.design, Land-book, Lapa Ninja | motion and composition mood | owner | accessibility or performance patterns |
| v0 templates | structure of a React/shadcn screen while exploring | agent or owner | visual direction; copying code (no licence stated) |
| Animated component collections ([Rewamp UI](https://rewampui.com/), Aceternity-style) | naming and seeing one effect before building it | agent or owner | installing or pasting as is; navigation, form, or checkout controls (see below) |
| Mobbin, Refero (paid) | shipped product flows | agent via the vendor's MCP if subscribed | derivative work (Mobbin ToS bans AI derivatives) |

## Shortlist by surface

| Surface | Start with |
|---|---|
| Landing / company profile | live-site teardown; [NN/g articles](https://www.nngroup.com/articles/); owner-picked mood; [Fonts In Use](https://fontsinuse.com/) and [Realtime Colors](https://www.realtimecolors.com/) for type and palette sanity; [GOV.UK patterns](https://design-system.service.gov.uk/patterns/) for contact forms and error pages |
| Storefront | [Baymard](https://baymard.com/research) free articles; [ecomm.design](https://ecomm.design/) or Store Inspo only to find live stores, then open and measure them; GOV.UK form fields |
| Admin | [Carbon patterns](https://carbondesignsystem.com/patterns/overview/) (Apache-2.0), [Primer patterns](https://primer.style/product/ui-patterns/) (MIT), [component.gallery](https://component.gallery/), [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/); Shopify Dev MCP and Polaris web components for Shopify admin |

Travel, fintech, and healthcare have no maintained global gallery: the live-site
teardown is the method there.

## Animated component collections

Pick at most one effect per page, name it with
[animation-vocabulary.md](animation-vocabulary.md), then rebuild it on the
project's own primitives under [motion-craft.md](motion-craft.md) and
[motion-library.md](motion-library.md). Before shipping a rebuilt effect, check
reduced motion, keyboard and focus, pausing off screen, theme tokens instead of
hardcoded hex, and bundle cost (a three.js background is rarely worth it on a
landing or product page).

Rewamp UI, reviewed 2026-12-26 at commit `45b5ad1` (70 components: backgrounds,
buttons, text, toggles, cursors, navbars, search, sidebars, cards, AI orbs):

- **Licence unclear:** the repository and the npm tarball have no LICENSE file;
  only the CLI's `package.json` says MIT, and the author states that no design
  is original. Do not copy its source into client work.
- **Not production-ready:** in `src/components/ui`, one file handles reduced
  motion and three use `focus-visible`; most files are demos with fixed sizes
  and copy. "Slide To Confirm" is a click that plays a timer and then shows
  "Order Placed" without any request: never model checkout on it.
- **Do not run its CLI in a shadcn project:** it uses the same
  `components.json`. `init --force` overwrites the shadcn config, `add`
  overwrites a requested file without asking and fetches unpinned `main`.
- Source imports `framer-motion`; our rule is `motion/react`.
- Component URLs return 404 when opened directly; start at the home page and
  use Browse Components.

## Licence and access traps

- `uxpatterns.dev` is labelled MIT but its licence is non-commercial; do not use
  it or its MCP for client work.
- Atlassian Design System: use and derivatives limited to Atlassian add-ons.
- Polaris React is archived; use Polaris web components.
- Figma Community kits are CC BY 4.0 (attribution required) and show ideal
  data — not a pattern source for admin or storefront.
- regards.design and SaaSUI ban scraping or bulk download; use the offered MCP
  or human browsing.
- Laws of UX carries no citations — cite NN/g or the underlying research.
- Check the "last updated" date on web.dev articles; `web.dev/patterns` is gone.
- Dead or stale: emptystates.com, emptystat.es, pttrns, darkmodelist.com,
  dashboarddesign.io, uxdatabase.io.
- Unofficial design-system MCP aggregators: do not install.
