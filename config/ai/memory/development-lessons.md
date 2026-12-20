# Memory: Web development lessons

> Split from [development.md](development.md) so each file fits the router budget. Astro rendering, Node and PostgreSQL test-harness, git conflict-resolution, tmux format, and Next.js Server Action lessons; CSS, Tailwind, Headless UI and component-geometry lessons moved to [ui-lessons.md](ui-lessons.md) (2026-10-29). Each lesson states symptom, root cause, durable invariant, fix, and regression check; the repository stays authoritative.

## Lesson: Runtime query parameters in statically built Astro pages

### Symptom
A thank-you page built successfully but ignored orderNumber, vaNumber, and qrUrl query parameters in the deployed static output.

### Root cause
The Astro frontmatter read Astro.request.url during static generation, so the generated HTML captured build-time request state instead of browser navigation state.

### Durable invariant
Runtime query-dependent UI in an Astro static output must parse validated parameters in the browser or use an explicitly server-rendered route.

### Fix
Render safe empty placeholders and populate them with a small validated browser script using textContent and typed DOM properties.

### Regression check
Build the static site, serve dist with astro preview, then open /thank-you?orderNumber=ORD-UI-001 in a real browser and assert the order number is visible.

> Promoted from a reviewed local candidate on 2026-08-16.


---


## Lesson: A bundler-resolved import can be unreachable from node --test

### Symptom
One lib module could not be tested at all: node --experimental-strip-types --test failed with ERR_MODULE_NOT_FOUND on './env', while the app built and ran normally.

### Root cause
Vite resolves extensionless relative specifiers; Node's type-stripping test runner does not. A module importing './env' instead of './env.ts' therefore works everywhere the bundler runs and is invisible to the test suite. Ten more modules had the same defect, hidden because nothing had tried to import them under Node.

### Durable invariant
Where tests run under node --experimental-strip-types, every relative import in testable source must carry its explicit .ts extension. A green build proves bundler resolution, never testability — a module the test runner cannot import is untested no matter how many tests exist.

### Fix
Give every relative import in the tested source tree its explicit extension, applied across the whole directory rather than only the module that surfaced the error.

### Regression check
npm test must actually import each lib module; a bare relative specifier fails immediately with ERR_MODULE_NOT_FOUND rather than being silently skipped.

> Promoted from a reviewed local candidate on 2026-08-24.


---


## Lesson: 5 s vitest body limit fails integration suites under shared-machine load

### Symptom
Full suites failed only on 'Test timed out in 5000ms' in auth/security/events/isolation at load 13-16; the same files passed alone; the base commit failed the same way.

### Root cause
Integration tests on a real PostgreSQL take 1.5-4 s at load 12 (measured with the JSON reporter); concurrent suites of other projects push them past vitest's 5 s default.

### Durable invariant
Integration test bodies need a limit that catches a hang, not one that measures speed; timing assertions stay explicit in the tests that mean them.

### Fix
vitest.config testTimeout 30_000 with the measurement in a comment; keep explicit per-test limits.

### Regression check
vitest run --reporter=json, list tests over 40% of their limit; grep tests for elapsed-time assertions before raising the default.

> Promoted from a reviewed local candidate on 2026-11-07.


---


## Lesson: Parallel CREATE/DROP DATABASE in test harnesses stalls new PostgreSQL connections

### Symptom
Intermittent 5 s test timeouts in a full suite; server log silent for seconds; pg_isready 'no response'; new-connection latency spikes to 0.9-2.7 s

### Root cause
Each CREATE DATABASE fsyncs the relation map under the cluster-wide RelationMappingLock that every backend start reads; each DROP DATABASE forces an immediate checkpoint; several test files doing both at once on a slow-fsync disk queue every new connection

### Durable invariant
Test harnesses never run CREATE DATABASE beside other database CREATE/DROP on one cluster

### Fix
Advisory lock around database DDL: CREATE exclusive, DROP shared (drops still share one checkpoint); one wrapper as the only DDL path, enforced by a structural test

### Regression check
Stress: N parallel harness create/close cycles with a 250 ms new-connection probe; zero samples with a CREATE beside other database DDL; checkpoints not above the control

> Promoted from a reviewed local candidate on 2026-11-07.


---


## Lesson: Hand-resolved conflicts under zdiff3 have four markers, not three

### Symptom
A commit after git stash pop shipped a '||||||| Stash base' line in CHANGELOG.md (dotfiles 12ce19d); the resolver removed only <<<<<<<, ======= and >>>>>>>.

### Root cause
merge.conflictStyle=zdiff3 adds a base section opened by |||||||; a hand resolution that searches for the classic three markers leaves it behind, and no gate caught it then.

### Durable invariant
After any hand or scripted resolution, no line may start with any of the four markers (`<<<<<<<`, `|||||||`, `=======`, `>>>>>>>`), any non-empty base block must be resolved by hand, and `git diff --check` (and `git diff --cached --check` before commit) must be clean.

### Fix
Removed the line (4db202e); ai-policy-lint now fails on any leftover conflict marker in tracked files.

### Regression check
ai-policy-lint-test conflict-marker fixture; git diff --cached --check is empty before every commit that followed a conflict.

> Promoted from a reviewed local candidate on 2026-11-12.


---


## Lesson: tmux 3.4 logical format operators are binary

### Symptom
On tmux 3.4, MouseDrag1Pane/WheelUpPane bindings using if-shell -F '#{||:#{alternate_on},#{pane_in_mode},#{mouse_any_flag}}' never entered copy-mode even when all flags were 0.

### Root cause
tmux 3.4 treats #{||:a,b} and #{&&:a,b} as binary and splits only on the first comma; a third operand makes the second operand the literal '0,0', which is truthy. Not reproduced on tmux 3.8, where #{||:0,0,0} returns 0.

### Durable invariant
Nest tmux logical format operators to exactly two operands each, e.g. #{||:a,#{||:b,c}}, for compatibility with tmux 3.4.

### Fix
config/tmux.conf lines 155 and 159 use #{||:#{alternate_on},#{||:#{pane_in_mode},#{mouse_any_flag}}}.

### Regression check
tmux display -p '#{||:#{alternate_on},#{||:#{pane_in_mode},#{mouse_any_flag}}}' prints 0 on a normal shell pane (verified 0 on tmux 3.8, 2026-12-06; 3.4 behavior from the original 2026-10-28 session).

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Astro scoped style injects data-astro-cid bloat on high-cardinality HTML lists

### Symptom
An Astro archive/directory page rendering ~300 rows (~1,200 tags) remained 190.6 KB even after replacing repeated Tailwind utility classes with a component <style> block.

### Root cause
Astro component-scoped <style> stamps data-astro-cid-xxxxxxxx attributes (~26 bytes per element) onto every tag rendered by that component, adding ~32 KB of HTML overhead on large static lists.

### Durable invariant
High-cardinality static list/directory templates in Astro must place row styles in global CSS (or <style is:global> with a unique prefix) when raw HTML byte budgets matter for crawlers and low-bandwidth users.

### Fix
Move prefixed row classes (e.g. .arsip-row, .arsip-title, .arsip-date) into the global stylesheet and remove the component-scoped <style> block, dropping HTML output from 190,577 bytes to 158,240 bytes.

### Regression check
stat -c '%s' dist/jurnal/arsip/index.html && node scripts/check-seo.mjs

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Next.js Server Actions cap request bodies at 1 MB by default — uploads above it 413

### Symptom
Image uploads between 1 MB and the app's promised 2 MB limit failed with a generic 'gagal diunggah' while client-side size checks passed.

### Root cause
Uploads went through Server Actions; Next's default serverActions.bodySizeLimit is '1 MB' (app-render/action-handler), below the app's own MAX_BYTES.

### Durable invariant
Any upload path built on Server Actions must set experimental.serverActions.bodySizeLimit above the largest accepted file plus multipart overhead; the app's own size check stays the boundary.

### Fix
next.config.ts: experimental: { serverActions: { bodySizeLimit: '3mb' } } for a 2 MB file cap.

### Regression check
Browser: upload a ~1.8 MB JPEG through the real form and assert the media row count increases.

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: React 19 form actions reset uncontrolled inputs even when the action returns an error

Invariant and the `defaultValue`-from-state fix: `nextjs-development` → `references/app-router-contracts.md` (forms and action state). Alternative fix when fields must stay uncontrolled: keep `useActionState` but dispatch from `onSubmit` (`e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => dispatch(fd))`); native `required` validation and `pending` still work. Check in a browser: after a wrong password the email input still holds its value.


---


## Lesson: Never use z.coerce.number().int() for Indonesian dot-grouped rupiah inputs

### Symptom
Entering dot-grouped rupiah amounts such as '100.000' or '5.000' silently saves 100 or 5 (divided by 1,000) with HTTP 200.

### Root cause
JavaScript Number('100.000') parses the dot as a decimal point and evaluates to exact integer 100, passing z.coerce.number().int().min(1) while also accepting scientific/hex strings like '1e5' and '0x10'.

### Durable invariant
Every rupiah form field must be parsed by a strict Indonesian integer parser (allowing plain digits or exact 3-digit dot groups) rather than JS Number() coercion.

### Fix
Replace z.coerce.number().int() with a Zod string transform backed by parseRupiah() enforcing /^(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+)$/ and MAX_RUPIAH bounds.

### Regression check
POST '100.000' and '5.000' and assert stored integer equals 100000 and 5000; POST '1.5', '1e5', and '0x10' and assert HTTP 400.

> Promoted from a reviewed local candidate on 2026-12-13.


---


## Lesson: Mutation probes: restore from a backup copy, never git checkout

### Symptom
A mutation probe in an integration worktree restored its file with 'git checkout -- <file>'; the sha256 check then reported a mismatch and the file had lost the uncommitted integration change (a wrangler.jsonc binding).

### Root cause
git checkout -- <file> restores the index/HEAD version, not the pre-probe working copy; in a worktree that holds uncommitted work it silently reverts that work.

### Durable invariant
A probe restores exactly the bytes it found: the pre-probe working copy, verified by hash, whatever the worktree's commit state.

### Fix
Copy the file to a backup before mutating, restore with cp from the backup, then compare git hash-object (or sha256) with the pre-probe value; recovered here from an untouched copy whose blob hash matched the reviewed patch's index line.

### Regression check
After the probe, git hash-object <file> equals the pre-probe blob hash (or the post-image hash in the reviewed patch's index line) and git diff shows the expected uncommitted change.

> Promoted from a reviewed local candidate on 2026-12-18.
