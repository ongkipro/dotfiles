# Project Instructions — {{PROJECT_NAME}}

## Scope

This file contains repository-specific rules only. Global safety, Git, secret-handling, native-first, and verification policy comes from the user's canonical AI policy.

## Project

- Purpose: {{DESCRIPTION}}
- Category: {{CATEGORY}}
- Expected stack: {{STACK}}

## Sources of truth

- Accepted product behavior: `PRD.md`; for a specification-suite project it is
  only the entrypoint to canonical `docs/spec/02-PRD.md`
- Sole executable work queue: `TASKS.md`
- Current implementation handoff and semantic review state: `STATUS.md`
- Accepted technical and product constraints: `DECISIONS.md`
- Accepted implementation design when present: `PLAN.md`
- Full architecture decisions when present: `docs/adr/ADR-NNNN-<slug>.md`; `DECISIONS.md` remains the canonical index
- Current release boundary, declared release risk, rollback evidence: `RELEASE.md`
- Post-deploy runtime health contract: `OBSERVABILITY.md`
- Execution evidence and resume projection: `.delivery/`
- Durable implementation notes: `BUILD-LOG.md`
- Architecture and trust boundaries: `ARCHITECTURE.md`
- Where code lives (table of contents of the code): `CODEMAP.md`. Search it
  before scanning: `codemap --find <terms>`

When design and implementation diverge, `ARCHITECTURE.md` records what the code
actually does and therefore outranks a pre-implementation `PLAN.md`. Update the
plan or supersede its decision rather than leaving two current claims.

`STATUS.md` is the only workflow-state authority. `.delivery/current.json` is a projection/evidence index and must never override `STATUS.md`. Do not hand-edit `.delivery/runs/*.jsonl` or `.delivery/releases/*.json`; their integrity is verified by hash chains/self-hashes. Use `delivery-ledger` to start runs, capture an R1-R4 task boundary, record verification, check the final change surface, checkpoint handoffs, finish runs, and snapshot releases. A bounded run may not report `PASS` without a current passing or independently approved boundary result. The canonical behavior and examples live in `~/dotfiles/docs/task-change-boundary.md`.

Delivery metrics are optional immutable sidecars under `.delivery/metrics/`. Use `delivery-benchmark` to record them after a run finishes and to compare model reliability/cost empirically. Benchmark recommendations are advisory only. Do not rewrite routing from a small sample, do not select a cheaper model below the configured reliability floor, and never auto-downgrade R3/R4 work from benchmark output.

Inspect the repository's actual configuration before adding stack-specific rules. Disk and executable behavior override stale documentation. Production readiness must be proven by the repository gates; never infer it from prose alone. `production-gate` also requires `delivery-ledger verify` to pass before a release is production-ready.

## Test strategy

Not recorded yet. Once the first runner exists, list only commands that actually run:

| Layer | Command | Real versus substituted dependencies |
|---|---|---|
| Static | [typecheck/lint] | None |
| Unit | [command] | [What is mocked] |
| Integration | [command] | [Real DB/HTTP where code serializes; no in-memory stand-in for the production engine] |
| Browser | [command] | [Critical journeys only] |

## Definition of done

On top of each task's acceptance and Verification: the commands above that cover
the changed surface pass, and applicable `PRD.md` quality attributes,
`ARCHITECTURE.md` threats, and `OBSERVABILITY.md` runbook entries are updated or
confirmed unchanged. `codemap --changed <task base>` entries are
re-read and corrected, every path it lists under `add` has an entry, and
`codemap --check` passes.
