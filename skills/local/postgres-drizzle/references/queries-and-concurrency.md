# Queries, transactions, indexes, and concurrency

Start from the observable invariant and a real query shape. Do not add an index, lock,
isolation level, retry loop, or cache before identifying the actual anomaly or plan.
Retrieve the installed Drizzle transaction/query API and driver error behavior before
implementation.

## Transaction design

List every read/write in the unit, the invariant at commit, possible competing
transactions, and external effects. Keep network/API calls, queue publication, email,
and file operations outside retryable transaction bodies unless an established outbox
or idempotency contract covers them.

PostgreSQL behavior to account for:

| Isolation | Relevant behavior | Engineering response |
|---|---|---|
| Read Committed | each statement gets a current snapshot; rows can change between statements | prefer atomic DML; lock/recheck where needed |
| Repeatable Read | transaction snapshot is stable; write conflicts can abort | retry whole safe transaction when SQLSTATE warrants |
| Serializable | detects dangerous dependency structures and may abort | bounded whole-transaction retry; idempotent external effects |

Stronger isolation is not a substitute for keys or constraints. `READ UNCOMMITTED` maps
to PostgreSQL's Read Committed behavior. Confirm exact target-version semantics from the
official transaction isolation documentation.

## Atomic write patterns

- Insert-or-update / get-or-create: use the intended unique arbiter and atomic conflict
  action. Decide whether “do nothing,” replace selected fields, accumulate, or reject is
  correct. On **PostgreSQL 19+**, `INSERT ... ON CONFLICT DO SELECT` (with optional
  `FOR UPDATE` / `FOR SHARE`) supports atomic get-or-create returning the conflicting row
  without a dummy `DO UPDATE` write or extra round trip.
- Before/after capture: on **PostgreSQL 18+**, `RETURNING OLD.*, NEW.*` on `INSERT`,
  `UPDATE`, `DELETE`, or `MERGE` returns pre-change and post-change values atomically in
  one statement.
- State transition: guarded update with current state/version in the predicate; zero rows
  is a domain conflict, not success.
- Counters/inventory: update relative to current value with a constraint/predicate and
  inspect affected/returned rows; avoid read-compute-write races.
- Work claim: row locking with `SKIP LOCKED` can suit multi-consumer queues, but it gives
  an intentionally inconsistent view and requires lease/retry/failure semantics.
- Exactly-once claims: usually require a unique idempotency key plus transactional state,
  not faith in delivery behavior.
- Read-your-writes on async standbys: on **PostgreSQL 19+**, `WAIT FOR LSN` waits on a
  streaming standby until a specific write LSN is replayed without forcing synchronous
  commit globally.

Map expected PostgreSQL SQLSTATE/constraint names to stable domain errors at the data
boundary. Do not expose raw SQL, parameters, or internal schema details to clients.

## Background jobs and the outbox

When the project has no queue product, PostgreSQL can be the queue. Keep it boring:

- **Outbox:** write the domain change and an outbox/job row (type, payload, idempotency
  key, `run_at`, `attempts`, `status`, `last_error`) in the **same transaction**. The
  email, webhook, or provider call happens later from a worker, never inside the
  request transaction.
- **Claim:** a worker selects due rows with `FOR UPDATE SKIP LOCKED` and a `LIMIT`,
  marks them claimed with a lease (`locked_until` or `claimed_at` + worker id), commits,
  then does the external work outside the claim transaction. Expired leases become
  claimable again, so a crashed worker's jobs are retried.
- **Retries:** bounded attempts with exponential backoff and jitter via `run_at`;
  terminal failures go to a `failed`/dead state that an operator can see and requeue.
  Classify errors: deterministic bad input is not retried.
- **Idempotency:** delivery is at-least-once. Each job carries a unique idempotency key
  (unique constraint), the handler checks or records completion transactionally, and
  provider calls pass the provider's idempotency key where supported.
- **Index** the claim predicate (partial index on pending `run_at`), prune or archive
  completed rows, and include worker connections in the pool budget.
- Running the worker process and schedules is a runtime concern: `vps-deploy` (worker
  container, Coolify scheduled tasks), `cloudflare` (Queues/Cron Triggers), or `vercel`
  (crons). Adopt a dedicated queue only when throughput, fan-out, or latency needs exceed
  this pattern.

## Locking

Use the weakest lock that protects the stated invariant. Document:

- relation/rows/key/advisory namespace being locked;
- deterministic acquisition order across all code paths;
- wait/timeout/cancellation behavior;
- deadlock and serialization handling;
- what happens after worker death or transaction rollback.

Row locks protect selected rows, not absent rows or arbitrary predicates. Advisory locks
are application-defined coordination and do not enforce relational integrity; session-
level advisory locks are especially unsafe through transaction pools. Table DDL takes
relation locks that can queue behind long transactions and then block following traffic.
Inspect active transaction age and rehearse the operation rather than assuming the DDL
statement is small.

Time inside a transaction: `now()`, `current_timestamp` and `transaction_timestamp()`
return the **start of the current transaction**; `clock_timestamp()` returns the actual
current time (PostgreSQL docs, "Date/Time Functions and Operators", Current Date/Time).
An authority check (membership, role, grant validity) that compares `effective_to` with
`now()` lets a transaction opened before a revocation keep acting after the revocation
committed. Two things must both hold:

- **The check sees the revocation.** Waiting on a lock does not refresh a snapshot
  that was already taken ("Transaction Isolation"): in Read Committed each statement
  snapshots when it starts, in Repeatable Read/Serializable the first statement fixes
  it. Either lock the authority row itself with `SELECT … FOR SHARE` (or `FOR NO KEY
  UPDATE` / `FOR UPDATE`; Read Committed re-checks the updated row after waiting,
  Repeatable Read fails with a serialization error that you retry). Never `FOR KEY
  SHARE`: a revocation that updates a non-key column such as `effective_to` takes
  `FOR NO KEY UPDATE`, which does not conflict with it ("Row-Level Locks", Table 13.3).
  Or, when an advisory/tenant lock
  serializes revocations, run Read Committed and issue the validity `SELECT` as a
  **separate statement after** the lock is held, never in the same statement or CTE.
- **The comparison uses real time**: `clock_timestamp()`, not `now()`.

Keep one lock order across every writer. Proof: two sessions; A binds the actor, B
revokes and commits, A's action must be refused, at the isolation level the code uses.

Retry only recognized transient transaction failures, and retry the complete transaction
from a clean boundary. Bound attempts and use jitter/backoff appropriate to the project.
Uniqueness/check/FK violations, syntax errors, authorization failures, and deterministic
bad input do not become transient because a retry library is available.

## Index design

Derive an index from a named query:

1. equality/range predicates and join keys;
2. tenant prefix and data distribution;
3. requested order, direction, null ordering, and stable tie-breaker;
4. selected columns and whether index-only access is realistic;
5. partial predicate and whether the query logically implies it;
6. expression/operator/operator class/collation;
7. write amplification, storage, vacuum, and overlapping-index cost.

Foreign keys do not automatically create an index on referencing columns. Unique or
primary-key enforcement creates supporting indexes, but these may not match tenant/query
ordering. Remove a redundant index only after checking all constraints and query shapes.

An unindexed FK makes parent `DELETE`/key `UPDATE` (and any `ON DELETE` action) scan the
child table. List FKs whose columns are not the leading columns of any index — a column
merely *present* later in an index does not count (checked on PostgreSQL 16):

```sql
select c.conrelid::regclass as table_name, c.conname as fk_name,
       array_agg(a.attname order by k.ord) as fk_columns
from pg_constraint c
cross join lateral unnest(c.conkey) with ordinality as k(attnum, ord)
join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
where c.contype = 'f'
  and not exists (
    select 1 from pg_index i
    where i.indrelid = c.conrelid
      and (i.indkey::int2[])[0:cardinality(c.conkey) - 1] @> c.conkey
      and (i.indkey::int2[])[0:cardinality(c.conkey) - 1] <@ c.conkey)
group by c.conrelid, c.conname
order by 1, 2;
```

Treat hits as candidates, not orders: a rarely-deleted parent may not justify the write
cost. Adapted from [Supabase Postgres best practices](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices/references).

## Plans and measurements

Use representative parameters and data distribution. Plain `EXPLAIN` does not execute;
`EXPLAIN ANALYZE` executes the statement and can mutate data for DML. On an approved
non-production target, compare estimated versus actual rows, loops, total time, sort
method/spill, buffers when enabled, heap fetches, and filter rows. Look for stale
statistics, skew, correlation, or parameter sensitivity before forcing an index.

A sequential scan is not automatically wrong, and the presence of an index scan is not
proof of an improvement. Measure returned correctness and latency under realistic
concurrency. Do not paste plans containing literals or row data into public artifacts.
Production performance diagnosis and alerting belong to `observability-engineering` and
`web-perf` does not own database query plans.

**Find the queries worth tuning first.** Where the `pg_stat_statements` extension is
loaded (it needs `shared_preload_libraries` plus `CREATE EXTENSION`; managed providers
often enable it), rank normalized statements by `total_exec_time`, then check `calls`
and `mean_exec_time`: a cheap query with huge `calls` is usually an N+1, a slow one with
few calls is a plan problem. Column names are for PostgreSQL 13+; reset stats only with
approval on shared environments.

**N+1 through Drizzle.** A loop (`for`, `map` + `Promise.all`) that awaits a
`db.select`/`db.query` per parent row issues one round trip per row. Spot it in code
review and confirm with query logging or `calls`. Replace with one set-based read:
`inArray(child.parentId, ids)` and group in memory, a join, or a relational query
(`db.query.parent.findMany({ with: { children: true } })`) — then compare emitted SQL
and row counts, and bound `ids` (chunk very large lists).

## Pagination

Keyset pagination is the default for large/mutable ordered sets:

- define a deterministic total order ending in a unique immutable tie-breaker;
- make cursor fields match filter/tenant scope, direction, collation, and null semantics;
- compare tuples or an equivalent lexicographic predicate consistent with the order;
- fetch one extra row to determine continuation;
- encode cursors as opaque transport values and validate them at the API boundary;
- define whether updates can move an item between pages and whether snapshot consistency
  is required.

For descending/backward pages, reverse both comparison and order for retrieval, then
return results in the contract's presentation order. Mixed directions and nullable sort
keys need explicit predicates and matching indexes; never improvise them from a generic
cursor helper.

Offset/limit is reasonable for small, stable admin lists or explicit page-number UX when
scan cost and insert/delete drift are accepted. Always include deterministic order.
Counts may be expensive and snapshot-relative; do not promise an exact total without a
product need and query plan.

## Concurrency proof

A concurrency fix needs an executable two-session schedule, not a unit mock:

1. establish boundary data;
2. begin transaction A and reach the contested point;
3. begin transaction B and attempt the competing operation;
4. release/commit in the intended order;
5. observe blocking, returned rows, SQLSTATE/domain error, and final invariant;
6. repeat through the real Drizzle/driver path when that path owns retry/error mapping.

Use explicit timeouts so the proof fails rather than hangs. Clean only the isolated test
data you created; do not run concurrency experiments against production.
