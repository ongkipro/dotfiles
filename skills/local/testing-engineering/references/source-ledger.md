# Primary-source ledger

Last reviewed: **2026-12-26** (Vitest 5.1.2, Playwright 1.66.1, Node 24/26 `node:test`).

This ledger supports tool selection and the small number of direct commands in
`SKILL.md`; it is not a substitute for inspecting the repository. Runner,
configuration, fake-timer, mocking, isolation, retry, and CLI APIs are volatile.
Before changing a harness or using an option, check the installed package/runtime
version and its matching current official documentation. Project scripts and
lockfile versions are authoritative for execution.

## Node.js test runner

| Primary source | Use |
|---|---|
| [Node.js Test runner API](https://nodejs.org/api/test.html) | `node:test`, hooks, mocking, concurrency, timers, and runner behavior |
| [Node.js CLI `--test` options](https://nodejs.org/api/cli.html#--test) | Direct runner invocation and supported CLI flags |
| [Node.js source repository](https://github.com/nodejs/node) | Versioned documentation and implementation history |

Verified guidance used here:

- `node:test` is Node's built-in test module.
- `node --test` is the documented direct runner form; test-file arguments are
  supported by the Node CLI. Use it only when the repository already chooses the
  Node runner and the installed Node version supports the needed behavior.
- The generic `nodejs.org/api` URL tracks current documentation. For a project on
  an older LTS, select that version from the official version picker before using
  newer flags or APIs.
- On Node 24/26 LTS, `node:test` natively supports TypeScript type-stripping,
  `t.assert.snapshot()` (`--test-update-snapshots`), `t.mock` / `mock.timers`,
  and V8 `--experimental-test-coverage` — prefer it over adding Vitest in
  zero-dependency Node services.

## Vitest

| Primary source | Use |
|---|---|
| [Vitest Getting Started](https://vitest.dev/guide/) | Supported versions, test discovery, config entry points, and `vitest run` |
| [Vitest CLI guide](https://vitest.dev/guide/cli) | Current non-watch invocation, filters, reporters, and CLI options |
| [Vitest Mocking Dates](https://vitest.dev/guide/mocking/dates) | Fake system time with Vitest's current API |
| [Vitest Test Context](https://vitest.dev/guide/test-context) | Per-test context and extension patterns |
| [Vitest source repository](https://github.com/vitest-dev/vitest) | Versioned source, releases, examples, and issues |

Verified guidance used here:

- `vitest run` is the documented one-shot, non-watch form.
- Invoke the locally installed binary through the repository's package manager or
  script. The official guide notes that `npx` may download a missing binary;
  therefore an undeclared transient `npx vitest` run is not acceptable evidence
  for this skill.
- Confirm the installed Vitest, Vite, and Node versions before adopting current
  examples. Do not assume fake-timer, pool, workspace/project, or coverage APIs
  match the latest site. Older majors keep versioned docs (for example
  [v4.vitest.dev migration](https://v4.vitest.dev/guide/migration)).

Vitest 5 facts (verified 2026-12-07):

| Source | Fact |
|---|---|
| [v5.1.2 release](https://github.com/vitest-dev/vitest/releases/tag/v5.1.2) | Latest stable `v5.1.2` (2026-11-25; `v5.0.0` released 2026-09-03; `v5.2.0-beta.1` preview 2026-11-30) |
| [Migration guide](https://vitest.dev/guide/migration) | Requires Vite >= 6.4.0 and Node.js >= 22.12.0; `clearMocks` defaults to `true`; unawaited async assertions fail; no parent-directory config lookup; `-t` matches `' > '`-joined full name; `test.sequential` removed for `concurrent: false`; inline projects inherit root config; reports/artifacts default to `.vitest/`; worker/concurrency ids 1-based. Upgrading from v3/v4: `vitest.workspace.ts` was replaced by root `test.projects`, and nested `poolOptions` were flattened to top-level `pool` options in v4 |
| [v5.0.0 release](https://github.com/vitest-dev/vitest/releases/tag/v5.0.0) | `expect.poll` fails when the function does not resolve in time; hoisted `vi.mock` calls must be top level; browser `locators.exact` on by default; `@vitest/runner` no longer published |
| `v5.1.0`–`v5.1.2` | Added `--last-failed` and `--since-last-run` focused rerun flags; fake timers support `node:timers`, `node:timers/promises`, and `Temporal.Instant` / `Temporal.ZonedDateTime` in `vi.setSystemTime()`; Browser Mode trace view graduated from experimental with aria snapshots (`#11492`), import-map module mocking (`#11534`), and per-instance failure screenshots (`v5.1.2`); per-retry/repeat attempt results exposed (`#11232`); `vitest related` disallows `--changed` (`v5.1.2`) |
| `v5.2.0-beta.1` (preview) | Experimental native seeded randomness (`seed`, `context.random`, `vi.useFakeRandom`/`restoreRandom`, `--replay-seed`, seeds shown in reports/UI), `tickMode` for fake timers, and AsyncLocalStorage task tracking |

## Playwright Test

| Primary source | Use |
|---|---|
| [Writing tests](https://playwright.dev/docs/writing-tests) | Actions, web-first assertions, and test isolation overview |
| [Best practices](https://playwright.dev/docs/best-practices) | User-visible behavior, resilient locators, and controlled dependencies |
| [Test isolation](https://playwright.dev/docs/browser-contexts) | Browser-context isolation and setup tradeoffs |
| [Retries](https://playwright.dev/docs/test-retries) | Worker behavior, retry configuration, and flaky classification |
| [Playwright source repository](https://github.com/microsoft/playwright) | Versioned source, releases, and bundled test-runner implementation |
| [Release notes](https://playwright.dev/docs/release-notes) | 1.59 `npx playwright trace` CLI and `test --debug=cli`; 1.62 built-in `mount()` stories model; 1.63 experimental CT packages end-of-updates + named test `{ lock }`; 1.64 `devices` `screen` forwarding, hidden-iframe visibility, `--update-snapshots=missing` passes; 1.65 **Node 20 dropped** (requires Node 22/24/26; Docker images bundle Node 26), `useDefineForClassFields`, `not-inert` actionability, RFC 6265 strict cookies, unrendered text excluded from accessible names/aria snapshots, Bun runner (`bunx --bun playwright test`), `failures` reporter. Latest verified 2026-12-07: [v1.65.2](https://github.com/microsoft/playwright/releases/tag/v1.65.2) (2026-12-01) |
| [Component testing](https://playwright.dev/docs/test-components) | Story-gallery model and migration from `@playwright/experimental-ct-*` |
| [Trace viewer](https://playwright.dev/docs/trace-viewer) | Trace recording and inspection |
| [HTML reporter](https://playwright.dev/docs/test-reporters#html-reporter) | `PLAYWRIGHT_HTML_OPEN` = `always`/`never`/`on-failure` |
| [Vendor `playwright-trace` skill](https://github.com/microsoft/playwright/tree/main/packages/playwright-core/src/tools/skills/playwright-trace) | Trace subcommands (`actions --errors-only`, `errors`, `requests --failed`) |

Playwright is cited for automated browser-test boundaries, isolation, and flake
evidence. `ui-validation` owns actual browser-visible QA and its command selection.
Do not infer that a declared package means browser binaries are installed, and do
not download them silently.

## Testing Library

| Primary source | Use |
|---|---|
| [Guiding Principles](https://testing-library.com/docs/guiding-principles/) | Prefer tests resembling real use and DOM behavior over component internals |
| [About Queries](https://testing-library.com/docs/queries/about/) | Current query priority, semantic queries, and query variants |
| [Async Methods](https://testing-library.com/docs/dom-testing-library/api-async/) | Current async waiting and disappearance APIs |
| [Testing Library organization](https://github.com/testing-library) | Official framework packages and source repositories |

Testing Library has no standalone command prescribed by this skill. Use it only
when the relevant package and DOM environment are already part of the project's
harness; real browser, visual, keyboard, and hydration evidence still belongs to
`ui-validation`.

## Database test harnesses

- [Testcontainers for Node.js](https://node.testcontainers.org/) — disposable real
  PostgreSQL containers; check the installed module's API.
- [PGlite](https://github.com/electric-sql/pglite) — WASM PostgreSQL; README states it
  is single user/connection (checked 2026-10-08).
- [Supabase database testing](https://supabase.com/docs/guides/database/testing) —
  pgTAP tests in `supabase/tests/database/`, run by `supabase test db` (checked 2026-10-08).

## Standards

No external specification is used as a normative source in the current skill.
When a project contract explicitly adopts a standard (for example an HTTP RFC,
WCAG criterion, or schema specification), add the exact official stable URL and
revision here before turning it into assertions. Do not test a remembered
paraphrase of a standard.

## Installed-runner specifics (moved from SKILL.md 2026-10-30)

For an installed Vitest suite, check the major first. Vitest 5 (`v5.0.0`–`v5.1.2`)
changed defaults that alter results: `clearMocks` is on (mock calls reset before
each test), unawaited async assertions and timed-out `expect.poll` now fail,
config files are no longer found in parent directories, `-t` matches the
`>`-joined full name, `sequential` options are gone, and json/junit/html/blob
reports default to `.vitest/`. Upgrading from v3/v4 also moves
`vitest.workspace.ts` to root `test.projects` and flattens `poolOptions` into
top-level `pool` options. It needs Node >= 22.12 and Vite >= 6.4. `v5.1+` adds
`--last-failed` and `--since-last-run` for flake/CI reruns, `Temporal` support
in `vi.setSystemTime()`, and non-experimental Browser trace view with aria
snapshots. When a suite breaks on upgrade, fix the test that relied on the old
default rather than reverting the default; update CI artifact paths for the new
report location.

For an installed Playwright Test suite (verified through `v1.66.1`; `1.66` adds conditional `retries: [{ count, condition }]`, `retryStrategy: 'deferred'`, and project-scoped `testProject.webServer`; see the ledger):

- Run non-interactively with `PLAYWRIGHT_HTML_OPEN=never` so the HTML report
  never opens and blocks the shell.
- **Node 20 dropped in `1.65`:** requires Node 22/24/26 (Playwright Docker
  images bundle Node 26); Bun is also supported (`bunx --bun playwright test`).
- **Breaking behavior shifts (`1.64`–`1.65`):**
  - Actions (`click`, `fill`, `check`, etc.) now wait for elements to be
    **`not-inert`** and time out on `inert` elements.
  - TypeScript class fields follow `tsconfig.json` **`useDefineForClassFields`**
    (can break Page Object field initializers that read constructor parameter
    properties such as `readonly submit = this.page.getByRole(...)`).
  - `devices[...]` now forwards `screen` (alters media queries/`window.screen`;
    opt out with `screen: undefined`); JSX in tests follows `tsconfig.json`;
    elements inside hidden iframes are treated as hidden; `--update-snapshots=missing`
    passes on creation (previous failing behavior is now `'default'`).
  - **RFC 6265 strict cookie matching** applies to `cookies()` and
    `APIRequestContext`; proxy credentials are no longer sent to websites (use
    `httpCredentials`).
  - Unrendered text (unassigned `<slot>` / closed `<details>`) is excluded from
    accessible names and `ariaSnapshot()` / `toMatchAriaSnapshot()`.
  - Sharded runs fail with `"No tests found"` when zero tests match across all
    shards unless `--pass-with-no-tests` is passed.
- **Concurrency & reporting (`1.63`–`1.65`):** use named test locks
  (`test('...', { lock: 'shared-resource' }, ...)` / `test.describe(..., { lock })`,
  or `-exclusive-` global lock in `1.65`) to serialize contending tests across
  files/workers without forcing whole-file serial mode; use the `failures`
  reporter (`onlyFailures` option on HTML/JSON/JUnit reporters) and
  `PLAYWRIGHT_TRANSFORM_CACHE_DIR` in CI; `1.63`–`1.64` also added
  `page.frameLocator()` (subtree search), `locator.visible()`, `locator.within()`,
  `page.getByRef()`, `test.step` `subtitle`/`params`, and `apiRequestContext`
  cookie helpers.
- Read a failure's `trace.zip` from the CLI (added 1.59; subcommands and flags
  have changed since, so confirm against the installed CLI's help):
  `npx playwright trace open <trace.zip>`, then `trace actions --errors-only`,
  `trace errors`, `trace requests --failed`, `trace console --errors-only`;
  `trace close` after.
- `npx playwright test --debug=cli` (1.59+) pauses a test for `playwright-cli`
  to attach; run it in the background and stop it afterward. Interactive page
  driving belongs to `ui-validation`.
- Component tests: since 1.62 use the built-in `mount()` fixture with a story
  gallery; `@playwright/experimental-ct-*` stopped receiving updates in 1.63
  and current docs mark them removed. Migrate while pinned to 1.62; add none.
- Never run `playwright-cli install --skills -g` or any other agent-skill
  installer: runtime skill directories link into the owned dotfiles skills
  (`~/.pi/agent/skills`, `~/.claude/skills/<name>`), so it writes vendor files into owned skills.
