# Migration and operations safety

A migration is a privileged production program. Generation creates a candidate; review,
rehearsal, approval, rollout evidence, and recovery readiness make it deployable.

## Declare one authority

Identify one migration history and runner. Drizzle-generated migrations, provider schema
push, ORM push, and hand-run SQL must not compete. Manual emergency changes require the
repository's reconciliation procedure so declared schema, migration history, and actual
catalog do not silently diverge.

Inspect the installed Drizzle/Kit versions, config, migration journal/snapshots (0.x) or
per-migration folders (1.0 line), project scripts, and current official documentation.
Commands and configuration keys are volatile. Do not copy a command from this reference
or another repository. Converting a 0.x migration folder with `drizzle-kit up` rewrites
migration metadata: treat it as its own reviewed change, commit it separately, and
confirm the runner still considers every applied migration applied on a copy of the
target database before rollout.

## Change classification

| Class | Examples | Required proof |
|---|---|---|
| Additive | nullable column, new table | old/new app compatibility, lock scope |
| Data | backfill, dedupe, transform | bounded/resumable, counts, invalid rows |
| Validating | check/FK/unique/not-null | preflight data, validation/lock behavior |
| Cutover | reads/writes move | all callers and queued work accounted for |
| Cleanup | old column/index/table removed | no readers/writers, approval, recovery |
| Operational | index/extension/role/policy | privileges, transaction/lock constraints |

“Additive” does not mean free: large catalogs, volatile defaults, FK validation, or index
builds can still scan, rewrite, or block. Determine behavior from the target PostgreSQL
version and actual relation size/activity.

## Expand-contract details

### Columns and types

For a new required value, add a compatible nullable structure, deploy writes, backfill,
validate, then enforce. For type changes, prefer a new column when casts are lossy,
rewrite-heavy, or old/new code must coexist. Compare values before switching reads.

For rename semantics, a direct rename is safe only when every deployed caller changes
atomically and no queued/long-running work uses the old name. Otherwise use a new name
and a bounded compatibility period. Avoid indefinite dual writes: define authority,
conflict resolution, reconciliation query, and removal gate.

### Constraints

Preflight nulls, duplicates, orphans, range violations, and tenant mismatches. PostgreSQL
can add some check/FK constraints without validating historical rows and validate later;
on **PostgreSQL 18+**, `NOT NULL` constraints are stored in `pg_constraint` and also
support **`NOT NULL NOT VALID`** followed by `VALIDATE CONSTRAINT` (`SHARE UPDATE
EXCLUSIVE` rather than a prolonged `ACCESS EXCLUSIVE` full-table scan on large tables).
Retrieve exact syntax and lock behavior for the target version; a partially validated
invariant must be visible in the rollout plan.

Building a supporting index separately/concurrently and attaching a constraint can
reduce blocking for some unique/primary-key changes. It has transaction and eligibility
constraints; do not generalize it without current official documentation and rehearsal.

### Indexes

Estimate table size, write rate, build duration, disk headroom, replica impact, and lock
behavior. PostgreSQL concurrent index operations have special transaction rules and can
leave invalid indexes after failure. Plan detection and cleanup; never automatically
repeat or drop one on a target that has not been confirmed. Note that
**`drizzle-kit@1.0.0-rc.6` removed `.concurrently()` from PostgreSQL index builders**
(PG snapshot format 10) because `CREATE INDEX CONCURRENTLY` cannot execute inside a
migration transaction block — author concurrent index builds as an explicit
non-transactional SQL migration or runbook step. For online table bloat reclamation
without blocking reads/writes, **PostgreSQL 19** adds native **`REPACK (CONCURRENTLY)`**
(replacing blocking `VACUUM FULL`/`CLUSTER` or `pg_repack`), along with online
`wal_level = logical` enablement and parallel autovacuum index vacuuming
(`autovacuum_max_parallel_workers`).

### Backfills

Use deterministic ordering and bounded batches. Make progress durable and reruns safe.
Separate semantic transformation from final constraint enforcement. Observe rows
visited/changed, invalid/skipped counts, latency, lock waits, replica lag, and error
classes without logging sensitive values. Avoid one transaction spanning the whole data
set unless proven safe.

## Generated SQL review gate

Read the entire generated file and any custom SQL. For every statement record:

- intended catalog/data effect and whether it is reversible;
- expected lock, scan/rewrite, WAL, disk, and replication impact;
- transaction eligibility and failure point;
- privileges, extension/schema/search-path assumptions;
- compatibility with every deployed reader/writer;
- preflight query, postcondition query, and abort/continue decision.

Reject unexplained SQL. A generator guessing drop/add for a rename is not an acceptable
migration. Do not edit an already-applied historical migration to conceal drift.

## Rehearsal and rollout

Minimum rehearsal uses an isolated target and proves:

1. fresh schema creation;
2. upgrade from the actual previous migration state with representative boundary data;
3. invalid existing data fails where expected;
4. application reads/writes work during each compatibility phase;
5. postconditions and catalog state match the intended schema;
6. retry/resume behavior after an induced backfill or deployment interruption, when
   relevant;
7. rollback/roll-forward choice and restore path are documented by the owning runbook.

Production execution requires the repository's approval gate, explicit target identity,
current backup/restore evidence, monitoring owner, abort thresholds, and deploy order.
This skill does not authorize the run.

## Backup and restore handoff

Coordinate with the project's operations owner (`vps-deploy` for self-hosted
PostgreSQL on a VPS/Coolify, including restore drills; `supabase-stack` or the managed
provider otherwise). Match the mechanism to recovery-point
and recovery-time objectives: logical dump, physical/base backup, WAL/PITR, or managed
snapshot are not interchangeable. Include globals/roles, extensions, large objects,
ownership/grants, encryption/key access, retention, and version compatibility as
applicable.

A backup is verified only by restoring it to an isolated target, checking restore logs,
querying critical catalog/data invariants, and recording the restore duration and
recovery point. Never overwrite an existing environment to “test restore.” Never expose
production rows in an insecure lower environment.

## Pools and serverless deployment

Compute a connection budget across application replicas/functions, workers/jobs,
migrations, observability, maintenance, and reserved operator access. Configure bounded
pool size, acquisition timeout, statement/transaction timeouts, and shutdown behavior
using the installed driver/provider guidance.

Timeouts are per-role or per-transaction decisions, not one global number. PostgreSQL
defaults all of these to `0` (disabled) and advises against setting `statement_timeout`
globally in `postgresql.conf`:

- `idle_in_transaction_session_timeout` on runtime roles (`ALTER ROLE ... SET`), e.g.
  `30s`, so an abandoned transaction cannot hold locks or block vacuum.
- `statement_timeout` per role or `SET LOCAL` per transaction, sized to the slowest
  legitimate query on that path; a longer, explicit value for batch/backfill roles.
- `lock_timeout` via `SET LOCAL` in every migration/DDL transaction (seconds, not
  minutes) so a blocked `ALTER` fails and retries instead of queueing all traffic behind
  it. It is pointless when `>= statement_timeout`.
- `transaction_timeout` exists only on PostgreSQL 17+.

Under transaction pooling, prefer `SET LOCAL` or role-level settings; session `SET`
does not reliably follow the client. Source:
[client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html).

Confirm whether the endpoint is direct, session-pooled, or transaction-pooled. Test any
feature needing session affinity. Run migrations through the provider-supported path;
do not assume the application pool/proxy supports migration locks, DDL, or long-running
operations. Credential rotation and TLS verification are security/operations decisions,
not reasons to embed secrets in Drizzle configuration.

## Never automate blindly

Never place an unreviewed migration, schema push, destructive rollback, drop/truncate,
restore, or “fix drift” command behind a generic CI/deploy step. Give `github-actions` a
read-only generation/inspection contract or an isolated ephemeral database check; CI
must not infer production authorization from a passing build.

## Generated SQL review checklist (moved from SKILL.md 2026-10-30)

Review the complete SQL in execution order. Account for every statement and inspect:

- unexpected drops, renames inferred as drop/add, casts, truncation, or default changes;
- null/duplicate/orphan failures and FK/check/unique semantics;
- transaction boundaries and statements that cannot use the intended transaction;
- table/index lock mode, scan/rewrite cost, index build strategy, and timeout policy;
- extension, schema, role, ownership, search-path, and privilege assumptions;
- deterministic backfills, retry/resume behavior, and old/new application compatibility.
