# Task Change Boundary

`delivery-ledger` owns the deterministic task change boundary. The boundary does
not make critical code immutable; it prevents unrelated, pre-existing, or
higher-risk changes from reaching `PASS` silently.

## Contract and flow

**Two delivery lanes (REQ-FAST-LANE):**

- **Fast lane (default for `R0`–`R2` routine work in dotfiles):** lock expectations, implement, and run the touched checks once on the final diff; no `delivery-ledger` run or independent review is required; commit only on explicit user request.
- **Strict lane (`R3`–`R4` or protected/sensitive surfaces):** auth, money, migrations, secrets, CI/deploy, guard hooks, data-loss device ops, and control-plane policy/gate files (`config/ai/{CORE,AGENTS,adapters/*,context/*}.md`, `config/ai/{locked-rules,claude-hooks}.json`, `bin/{delivery-ledger,diff-risk,ai-hooks-install,ai-rule-lock,ai-policy-lint,ai-memory-link,production-gate,ai-deliver,dotsync,vps-pgdump}`, `install*.sh`) — use `delivery-ledger` below and obtain one diff-only independent review pass.

For every strict-lane or ledger-bounded R1-R4 run, `delivery-ledger start` requires at least one `--allow`
pattern. It records the resolved base HEAD, declared risk, allowed and protected
patterns, and a content fingerprint for every tracked or untracked dirty path in
the initial `run_started` event. `.delivery/` is excluded because the ledger is
its canonical writer.

```text
TASKS.md contract
  -> delivery-ledger start (baseline + declared surface)
  -> implementation
  -> verification events
  -> optional requirement-linked scope expansion
  -> check-boundary (actual task-owned surface + effective risk)
  -> independent review when required
  -> finish
```

R0 runs may omit a boundary when the requested documentation or mechanical file
is self-evident. R1-R4 runs fail to start without an explicit surface. Patterns
are repository-relative, `/`-separated, and case-sensitive. `*` and `?` match
within one path segment; `**` crosses directories. Absolute paths, backslashes,
empty segments, `.` segments, and `..` segments are rejected.

Example:

```bash
delivery-ledger --repo . start \
  --task TASK-123 \
  --requirement REQ-4 \
  --risk R1 \
  --worker cart-developer \
  --model openai-codex/gpt-5.6-terra \
  --provider openai-codex \
  --reasoning-effort medium \
  --allow 'src/cart/**' \
  --allow 'src/components/cart/**' \
  --protect 'src/auth/**' \
  --protect 'db/migrations/**' \
  --protected-risk R3
```

If an allowed pattern overlaps initial dirty work, start returns `BLOCKED` as an
error. Continue only after reviewing the exact file and repeating an explicit
`--accept-dirty '<path-or-pattern>'`. This records permission to continue; it
does not relabel the existing work as task-owned. Any later fingerprint change
to that path remains recorded under `PREEXISTING` (`touchedPreexisting`), and
requires independent review only if a protected surface is touched or effective
risk reaches `R3`/`R4`.

## Final surface classification

`check-boundary` compares the current worktree with the captured fingerprints.
It does not reset, clean, stash, restore, normalize, stage, or commit anything.
It classifies each actual task change as:

- `ALLOWED`: matches the declared surface.
- `OUT_OF_SCOPE`: does not match the declared surface.
- `PREEXISTING`: changed after being present in the initial dirty set.
- `PROTECTED`: matches a protected pattern, whether or not it is allowed.
- `UNKNOWN`: a filesystem object cannot be fingerprinted safely.

Tracked edits, staged edits, deletions, untracked files, and both sides of a
staged Git rename are included. Unchanged initial dirty paths remain separately
listed as `preexistingUnchanged`; they are never claimed as task changes.
Unexpected HEAD movement fails the boundary because a different commit makes
the captured worktree baseline ambiguous.

The report stores the actual changed paths, classifications, scope violations,
risk findings, effective risk, required review, residual failures, and a digest
of the final surface in the hash-chained run evidence.

## Scope expansion and risk

An out-of-scope file can be accepted only through a requirement-linked event:

```bash
delivery-ledger --repo . expand-scope \
  --path 'src/auth/session.ts' \
  --reason 'REQ-4 calls the shared session boundary' \
  --required-by 'TASK-123 REQ-4 acceptance criterion 4' \
  --risk R3 \
  --verification auth-regression \
  --verification cart-integration
```

The active task or requirement must appear in `--required-by`. A generic reason
such as `cleanup`, `refactor`, `while here`, or `better architecture` is not a
scope dependency. Every named verification must exist as a passing
`delivery-ledger record` event before the expansion can be accepted.

`diff-risk` remains the only sensitive-path classifier. Its explicit-path mode
classifies only task-owned paths, so unrelated initial dirty work cannot inflate
or hide task risk. `diff-risk` caps size-based risk at `R2` and never promotes
prose docs-only changes to `R3`. Effective risk is the maximum of declared risk,
diff risk, protected-surface risk, and accepted-expansion risk. Protected changes
and every `R3`/`R4` result require independent review; routine verified scope
expansions, accepted dirty overlaps, and `R1`→`R2` escalations are recorded in
the report without forcing review:

```bash
delivery-ledger --repo . record --check auth-regression --status PASS
delivery-ledger --repo . record --check cart-integration --status PASS
delivery-ledger --repo . check-boundary       # exit 2: REVIEW_REQUIRED
delivery-ledger --repo . review-boundary \
  --reviewer security-reviewer \
  --reviewer-model claude-opus-5 \
  --reviewer-provider anthropic \
  --reviewer-reasoning xhigh
delivery-ledger --repo . finish --result PASS
```

Every R1-R4 run must declare a resolved route. `--model`, `--provider`, and
`--reasoning-effort` may not be `unknown`; a metric that genuinely does not
exist — a deterministic script has no model route — is recorded as
`unavailable: <reason>` so the gap is stated rather than invented.

The reviewer must be a separate actual agent from the implementer. Its identifier
must differ from the run's worker; identity comparisons ignore case and surrounding
whitespace. Any available capable model/provider is eligible, including the same
model/provider as the implementer. Model/provider remain mandatory truthful
provenance, not approval eligibility rules. Merely renaming self-review is invalid:
the orchestrator must obtain a real separate-agent review, which the ledger cannot
prove from identity strings alone. A review binds to the latest boundary event and
surface digest. Later worktree changes require another check and review.

## Parallel child runs

The parent run remains the single evidence owner. Each isolated worker is added
with `start-child`, including its allowed paths, accepted invariant, and
semantic owner. Two active children cannot share an owner even when their path
globs are disjoint; this catches semantic overlap such as two files modifying
the same session or pricing invariant.

`--model`, `--provider` and `--reasoning-effort` are not optional for an R1-R4
child even though argparse defaults them: the routing-provenance guard refuses
`unknown`, because a child whose route was never resolved cannot have its result
attributed to anything. This example omitted all three from TASK-020 until
2026-08-31 and failed verbatim; it is now executed by `delivery-ledger-test`, so
it cannot silently rot again.

```bash
delivery-ledger --repo . start-child \
  --child cart-api --task TASK-123-A --risk R2 \
  --model claude-opus-5 --provider anthropic --reasoning-effort high \
  --allow 'src/cart/**' --owner commerce.pricing \
  --invariant 'totals use the accepted pricing rule'
delivery-ledger --repo . record-child \
  --child cart-api --check cart-regression --status PASS
delivery-ledger --repo . finish-child \
  --child cart-api --result PASS --patch /tmp/cart-api.patch
delivery-ledger --repo . integrate-child \
  --child cart-api --patch /tmp/cart-api.patch
```

A passing child needs passing checks and a patch whose paths fit its boundary.
The ledger records its digest and paths. Integration is denied while any child
is unfinished, if evidence changed, if a prior integrated patch owns the same
path, or if `git apply --check` fails. The parent applies finished patches one
at a time; parent `PASS` is denied until every child is successfully integrated.
No child patch is auto-applied by OMP.

## Result and exit semantics

| Result | Exit | Meaning |
|---|---:|---|
| `PASS` | 0 | Actual changes are allowed and the effective risk needs no additional review. |
| `REVIEW_REQUIRED` | 2 | The change is explainable, but protected paths or `R3`/`R4` effective risk require independent approval. |
| `FAIL` | 1 | HEAD moved, an unknown object changed, user work was touched without acceptance, scope expansion is unexplained, or required verification is missing. |
| `BLOCKED` | 1 at start | Initial dirty work overlaps the required surface without an explicit safe continuation. |

`finish --result PASS` recomputes the boundary. It requires a matching final
`boundary_check`, every check to END resolved, and a bound approval for
`REVIEW_REQUIRED`. A stale or missing check denies completion.

**Resolved, not unblemished (owner decision, 2026-09-01).** A check that failed,
was fixed, and passed again does not block `PASS`. The rule used to refuse any
run containing a `FAIL` at all, and on 2026-09-01 that rejected finished,
reviewed, green work three times — each time because `TASKS.md` had crossed its
hot-context budget before being archived. The cost was not the delay. A rule
that punishes recording a failure teaches the thing running under it not to
record failures, which is the opposite of what an append-only evidence log is
for.

The same rule applies to scope expansions (fixed 2026-11-05): an expansion is satisfied when the
**latest** record of each named verification is `PASS`. Before, any historical `FAIL` of that check left
the expansion unverified forever, which forced closing finished, reviewed work as `BLOCKED` and opening a
fresh run carrying the same surface. Conversely, `check-boundary` now reports `FAIL` whenever any check's
latest record is `FAIL`; it used to answer `PASS` in that state and only `finish` refused.

What still denies `PASS`, unchanged:

- a check whose **latest** record is `FAIL`, including one that failed and was
  never re-run;
- an `UNVERIFIED` check not explicitly marked pre-existing;
- verification that does not describe the surface being shipped.

That last one is what stops the change from laundering anything: re-running a
check and then editing the code leaves the evidence stale, and stale evidence
still denies completion.

## Executed versus declared evidence

`record --check NAME --status PASS` takes the caller's word. That is unavoidable
for a browser observation, and it was the only shape available — so on
2026-08-31 this ledger accepted `installer-link-test PASS` with the detail
"pending run below", recorded before the check ran, by the session that was
building these gates. The run's own history keeps that entry, the checkpoint
naming it, and the re-recorded evidence, because an append-only log with a
visible error is worth more than a tidy one.

`record --check NAME --command '<cmd>'` runs the command in the repository,
derives `PASS`/`FAIL` from its exit code, and stores the command, the code, and
the last line of output on the event. `--status` alongside `--command` is
**refused**: an agent that may both run a check and name its result can skip the
first half, which is the whole failure being closed.

Prefer `--command` for anything with an exit code. Freshness proves evidence was
not stale; only execution proves it happened.

An executed check now fingerprints Git-visible dirty content and HEAD before
and after the command. A zero exit code with a net source/path/HEAD change is
`UNVERIFIED`, with `sourceChangedDuringExecution: true`; it cannot certify the
post-command source. This catches a passing test followed by code generation,
including new files and edits to already-dirty files. Run generation/formatting
first, then re-run a successful check that leaves the source unchanged. Staging
alone and ignored build/cache output do not invalidate a check. Historical
events without before-execution metadata remain historical evidence.

New verification events explicitly label `evidenceType` as `executed` or
`declared`; the CLI prints the distinction too. A declared browser observation
cannot satisfy an executable gate.

Bind every mandatory executable check from the task's Regression Checks when
starting a new run, for example `start ... --require-check auth-regression
--require-check persistence-integration`. Repeat the option for independent
functional, security, or visual checks with executable graders. Each named
check must end in an executed PASS; a manual PASS with the same name cannot
substitute. Do not label a screenshot command as visual acceptance unless its
grader actually evaluates the accepted visual criteria. Human visual acceptance
may be recorded separately as a declared observation.

## Verification freshness

The boundary has always refused a `PASS` whose change surface moved after the
last `check-boundary` ("change surface moved after boundary check"). Its
*verification* evidence carried no such rule until 2026-08-31: a suite that
passed three edits ago satisfied `PASS`, and nothing noticed, because `HEAD` does
not move while an agent works uncommitted.

Each `record --check` now stores the dirty paths it ran against (`checkedPaths`)
and a content digest of them (`checkedDigest`). `finish --result PASS` requires
**at least one passing check whose recorded paths still hash to the same
content**. Not every check must match — work legitimately interleaves editing and
testing — but the evidence justifying `PASS` must describe the code being
shipped.

Two properties are deliberate, and each cost a wrong first attempt:

- **The path list is fixed at check time and re-measured, never recollected.**
  Collecting "currently dirty" at both ends compares different questions:
  committing the verified work empties that set without changing a byte, and the
  first implementation duly called every commit-then-finish run stale.
- **A file created after the check does not mark it stale.** New paths are the
  boundary's concern, not the freshness rule's; conflating them would fail a run
  for adding a file the check never needed to cover.

Runs recorded before this existed carry no `checkedDigest` and are not judged by
it — the rule cannot retroactively invalidate evidence it never measured.

For runs declaring `--require-check`, **every required check** must match the
final surface. A new dirty file also invalidates required checks that did not
include it. Another fresh PASS cannot hide a stale required check. The fixed
recorded path list is retained, so committing verified content does not by
itself stale it. Historical runs and new runs without named required checks keep
the legacy minimum-one-fresh-PASS rule; the ledger does not infer mandatory tests
from arbitrary task prose. Selecting and binding those checks is part of the
task contract, not proof that every possible risk was tested.

## Agent obligations

This is the canonical statement the shared AI core points to; it used to be
always-loaded prose in `config/ai/AGENTS.md`. Routine `R0`–`R2` work uses the
fast lane without a ledger run. Every strict-lane or ledger-bounded run captures
its base HEAD and pre-existing dirty paths, declares its allowed change surface,
and passes the final boundary check before `DONE`. Unexplained out-of-scope or
unaccepted user changes fail; protected changes and `R3`/`R4` effective risk
require verification and one diff-only independent review pass (while routine
verified scope expansions, accepted dirty overlaps, and `R1`→`R2` escalations
are recorded without forcing review). A `PASS` run that changed a
browser-rendered surface must record `ui-validation` (enforced from observed paths
by `delivery-skill-usage`), and a passing check older than the last edit no longer
justifies `PASS`.

## Known limitations

- This is a completion/evidence gate, not a filesystem write interceptor. It
  proves the final surface and denies `PASS`; it cannot stop an editor at the
  instant of an accidental write.
- Pre/post fingerprints detect net changes; they do not observe transient source
  mutations reverted before a command returns. Check commands still need to
  test the intended code; a stable digest is not proof of their semantics.
- Ignored files are outside Git's change surface. Secrets and generated outputs
  remain governed by repository ignore and security policy.
- Worktree fingerprints distinguish initial user content from later content but
  do not attribute individual lines when both user and task edits share one
  accepted dirty file; such overlap stays flagged as `PREEXISTING` and requires
  review whenever a protected path is touched or effective risk is `R3`/`R4`.
- HEAD must remain fixed during a bounded run. Commit after the run finishes;
  otherwise start a fresh run against the new HEAD.
- Patterns deliberately use case-sensitive POSIX repository paths on Linux and
  macOS. No filesystem-dependent case folding is performed.
- Submodules and other non-file/non-symlink dirty objects fail safe as `UNKNOWN`
  until a dedicated invariant is added.
