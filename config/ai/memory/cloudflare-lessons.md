# Memory: Cloudflare platform lessons

> Split from [development-lessons.md](development-lessons.md) for the router budget. Workers, D1, KV and caching lessons; each states symptom, root cause, durable invariant, fix, and regression check. Re-check limits and prices against developers.cloudflare.com before relying on them; the repository stays authoritative.

## Lesson: Workers Free: D1 hard-fails account-wide over the daily row allowance

Invariant: `cloudflare` → `SKILL.md` (Workers Free shared daily allowances). Beyond the skill: fix by adding indexes, moving hot-path writes off the request or behind a WAF rule, or moving to Workers Paid; check with `wrangler d1 insights` sorted by rows read and `EXPLAIN QUERY PLAN` showing no SCAN on hot queries.


---


## Lesson: Workers Cache hits skip the Worker, so server-side per-request work stops

Invariant and fix: `cloudflare` → `SKILL.md` (Workers Cache). Check: with caching on, load a cached page with `?gclid=test` in a fresh browser and confirm the attribution cookie is still set.


---


## Lesson: Derive a grouping key with a VIRTUAL generated column instead of editing write paths

### Symptom
A report needs to group or filter by a value derived from an existing column (e.g. last URL path segment), and the obvious fix edits every insert path, including a protected checkout flow.

### Root cause
Storing the derived value means touching every writer and backfilling; SQLite cannot cheaply compute it inside an ad hoc GROUP BY.

### Durable invariant
A derived, read-only grouping key is computed by the database, so writers stay untouched and old rows are covered.

### Fix
ALTER TABLE ... ADD COLUMN x TEXT GENERATED ALWAYS AS (expr) VIRTUAL; CREATE INDEX on (x, created_at); PRAGMA optimize. D1 allows only VIRTUAL via ALTER TABLE.

### Regression check
SQLite run 2026-10-29: '/Promo-A/'->'promo-a', '/produk/kopi'->'kopi', '/'->'beranda', NULL->NULL, EXPLAIN QUERY PLAN uses the index. Verified on SQLite only; D1 unverified. Docs: https://developers.cloudflare.com/d1/reference/generated-columns/

> Promoted from a reviewed local candidate on 2026-10-29.


---


## Lesson: Multi-tenant ad-traffic storefronts need versioned Cache API keys + atomic `cache_version` bump on admin edits

Moved to the owning skill: `cloudflare-for-saas` → `references/isolation.md` (zero-DB-read edge cache and instant atomic purge). Check: the second load of `/produk/x?fbclid=1` is a cache hit that still sets the click-ID cookie, and the next anonymous GET after an admin price or pixel edit shows the new value.


## Lesson: Prove SQLite Durable Object PITR separately from app recovery

Local workerd can return a bookmark while rejecting the restore operation; this is expected per the [SQLite storage API](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/). A synthetic edge probe verified that restoring a bookmark and restarting removed the later row and returned an undo bookmark. Use an isolated Worker/namespace, with no public URL or production bindings, and invoke it via a private service binding. Primitive success does not prove application write fencing, tenant isolation, executing the undo, safe reopening, or D1 backup restoration. Prove those separately where applicable.



---


## Lesson: SQLite ISO-8601 T timestamps break datetime() space-separated range comparisons

### Symptom
Rolling 10-minute SQLite/D1 rate-limit query counted all rows since UTC midnight instead of the last 10 minutes

### Root cause
Columns populated with strftime('%Y-%m-%dT%H:%M:%SZ','now') contain 'T' (0x54) between date and time, whereas datetime('now','-10 minutes') emits a space ' ' (0x20); lexicographically 'T' > ' ', so every same-day timestamp satisfies >= cutoff

### Durable invariant
String range predicates on ISO-8601 text timestamps in SQLite/D1 must format the comparison bound with the identical delimiter and UTC suffix: strftime('%Y-%m-%dT%H:%M:%SZ','now','<offset>')

### Fix
Replaced datetime('now','-10 minutes') with strftime('%Y-%m-%dT%H:%M:%SZ','now','-10 minutes') and constrained leading index columns so idx_leads_source_created is used

### Regression check
node:sqlite test inserting rows at -1 day, -5 hours, and -2 minutes asserts count === 1 and EXPLAIN QUERY PLAN uses idx_leads_source_created

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: DO outbox concurrency test must assert the invariant, not RPC overlap

### Symptom
A Workers Vitest test expecting two parallel stub.flushOutbox() calls to join the same in-flight promise passed normally but failed under heavy-run (nice 10)

### Root cause
Whether two RPCs to one Durable Object overlap depends on scheduling; at low CPU priority the first call finished before the second arrived

### Durable invariant
Concurrency tests on DO RPCs assert the end state (each row delivered once, queue empty), never which call won or whether calls overlapped

### Fix
Accept either joined (same result) or serial (sum equals total) outcomes and assert the outbox is empty

### Regression check
heavy-run --lock <repo>-env -- <worker test command> (twice)

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: Workers Vitest egress: plugin rename, hook order, async attribution

### Symptom
Planned toolchain named @cloudflare/vitest-pool-workers (deprecated, Vitest 4 only); an afterEach egress check missed fetches from onTestFinished, file cleanups, leftover timers and retries; a thrown Miniflare outboundService error became a 500 response instead of a rejection.

### Root cause
The package was renamed to @cloudflare/vitest-plugin (cloudflareTest()); Vitest 5 runs afterEach before cleanups and finish hooks (finish hooks in stack order), reuses task.id across retries/repeats, and runs file cleanups after afterAll; Miniflare converts handler exceptions into 500 responses.

### Durable invariant
Every outbound attempt in Worker tests is attributed to the test execution whose async context made it, checked as the last finish hook, and anything outside an execution fails the whole run.

### Fix
Use @cloudflare/vitest-plugin with wrangler types; in a setupFile patch fetch to record and refuse, set an AsyncLocalStorage store per execution (crypto.randomUUID) in aroundEach and register onTestFinished there so it runs last; escalate unattributed attempts through the original fetch to an outboundService that logs per process and a globalSetup teardown that throws; return an explicit 599 Response from outboundService.

### Regression check
Mutation probes in dotmail TASK-052 slice 1: leftover timer, afterAll fetch, beforeAll cleanup fetch, repeat execution and recorder removal each fail the run; npm test stable over three runs.

> Promoted from a reviewed local candidate on 2026-12-17.


---


## Lesson: Cross-store cutover locks need fencing generations; keep them out of a slice that does not own them

### Symptom
A restore cutover protocol split across a Durable Object freeze and a D1 lock went through six review rounds, each finding a new interleaving (fence after the source check, tokens across restores, crashes after the freeze, retries sharing a holder, aborts racing openings or each other, a delayed replay batch overwriting a newer owner, restore generations).

### Root cause
Locks held in two stores with check-then-act steps cannot be made safe by ordering alone; without a monotonic fencing token enforced at every protected write, a delayed actor can always act on a stale decision. The protocol was also outside the slice contract.

### Durable invariant
Any lock or ownership decision that guards writes in another store is enforced at that store with a fencing generation issued by one arbiter; a component that cannot prove continuity reports a non-open state.

### Fix
Moved the cutover to the task that owns the operator workflow (dotmail TASK-047) with a fencing-generation design and the found interleavings as acceptance cases; the slice stops at a 'ready' state with the verified journal sequence.

### Regression check
dotmail TASK-052 slice 4: Codex approved the scoped slice in round nine; restore never reports open; sanity mutants killed.

> Promoted from a reviewed local candidate on 2026-12-17.
