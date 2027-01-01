# Source ledger

Verified from GitHub on 2026-08-07. Re-check upstream status, license, and
project compatibility before changing tool-selection guidance.

| Source | Role | Status at verification |
|---|---|---|
| https://github.com/microsoft/playwright | Primary browser automation and screenshot reference | Active, Apache-2.0 |
| https://github.com/dequelabs/axe-core | Conditional automated accessibility engine | Active, MPL-2.0 |
| https://playwright.dev/docs/api/class-page#page-wait-for-timeout | `waitForTimeout` and `networkidle` marked discouraged; web-first assertions instead | Checked 2026-09-29 in `docs/src/api/{class-page,params}.md` |
| https://www.w3.org/TR/WCAG22/ | 2.4.11, 2.5.7, 2.5.8 checks in `playwright-checks.md` | W3C Recommendation, checked 2026-09-29 |
| https://playwright.dev/docs/aria-snapshots, /docs/test-snapshots, /docs/api/class-pageassertions, /docs/test-cli | `toMatchAriaSnapshot`, `toHaveScreenshot` defaults, `--update-snapshots` modes in `playwright-checks.md` | Checked 2026-12-26 (`@playwright/test` latest 1.66.1: adds conditional `retries`, `retryStrategy: 'deferred'`, `testProject.webServer`; 1.65 added Bun `--bun` runner, `failures`/`onlyFailures`, `-exclusive-` lock, WebMCP) |
| https://playwright.dev/docs/accessibility-testing | `AxeBuilder` scoping and tags in `playwright-checks.md` | Checked 2026-12-07 (`@axe-core/playwright` / `axe-core` latest 4.14.1) |
| https://www.w3.org/WAI/ARIA/apg/patterns/ (dialog-modal, combobox, grid) | Keyboard contracts in `playwright-checks.md` | W3C WAI APG, checked 2026-10-02 |
| https://web.dev/articles/inp | Event Timing observer thresholds (104 ms default, 16 ms minimum) | Checked 2026-09-29 |
| https://www.nngroup.com/articles/gestalt-proximity/, https://carbondesignsystem.com/elements/spacing/overview/, https://developer.android.com/design/ui/mobile/guides/layout-and-content/grids-and-units | Group distances and 4/8 steps in the rhythm recipe | Read 2027-01-01; Material and Apple HIG layout pages returned only a title, so not used |
| https://web.dev/articles/responsive-web-design-basics, https://design-system.service.gov.uk/styles/layout/, https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes | No reliance on one width, 75 characters a line, short height below 480 | Read 2027-01-01 |

Storybook, Lighthouse CI, and visual-regression tooling are deliberately absent
from this ledger: the skill only uses them where a project already ships them,
so their upstream status is not a decision this skill makes. (One data point if
the question ever comes up: lost-pixel was archived in April 2026 — do not adopt
it as a new default.)

Repository activity is evidence about maintenance, not proof that a dependency
belongs in a project. Inspect the project's existing stack first.
