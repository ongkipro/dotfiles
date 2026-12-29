# Adaptive AI Workflow for Dotfiles

Created 2026-10-10 (`REQ-ADAPTIVE-AI-SYSTEM`, TASK-118); command options last
checked 2026-12-23.
This is the integration and operating guide; `TASKS.md` and `.delivery/` own
execution state. [Research and evidence limits](research/adaptive-ai-sources.md).

## Session focus and reference isolation (TASK-157)

Product scope stays in the repository's accepted PRD/TASKS/design contracts.
`focus` keeps a device-local, expiring session projection; it does not replace
those documents or enforce a filesystem sandbox.

```bash
export AI_FOCUS_SESSION=commerce-checkout
focus --repo ~/Projects/example claim --intent 'Repair checkout without reducing inventory workflows' \
  --allow 'src/checkout/**' --allow 'tests/checkout/**' \
  --preserve 'Accepted payment and inventory states remain intact' --task TASK-123
focus --repo ~/Projects/example status
resume-brief ~/Projects/example
focus --repo ~/Projects/example check src/checkout/cart.ts
focus --repo ~/Projects/example release
```

Exact paths and terminal subtrees are supported; two live sessions cannot claim
an overlapping surface. Claims expire after two hours by default (60 seconds to
24 hours configurable with `--ttl`). Use a stable explicit session ID for runtimes
that do not expose one; Pi/Codex session environment is a convenience fallback,
not an authentication boundary. No daemon, heartbeat, or background cleanup is
installed. Read-only status filters expired claims without deleting history.

A session can admit a foreign project with `claim --reference PROJECT_KEY` or a
single retrieval with `ai-memory-access --reference PROJECT_KEY`. Merely naming a
project in prose never grants reference access: negative mentions and ordinary
words such as "kelola" must not open another project's memory. References inform
implementation; they cannot replace the accepted product scope. Explicit flags
must reflect the user's intent, not override a prohibition in the prompt.

`ai-memory-route` loads the current session's focus when present and rejects a
conflicting `--project` override. `resume-brief` reports all live claims in this
checkout. `delivery-ledger start` captures the session focus in its immutable
boundary: later release or expiry cannot remove that completion constraint.
Out-of-focus changes require the existing requirement-linked `expand-scope`,
passing checks, and independent review. Claims do not intercept writes; sessions
that never call these tools are not mechanically constrained. Worktrees remain
the safest isolation for feature development; claims are per canonical checkout.

Telemetry uses `ai-memory-access --runtime RUNTIME` or `AI_MEMORY_RUNTIME`.
Inherited CLI environment variables cannot reliably attribute nested callers,
so unattributed events stay `unknown`. Routing selections are not read receipts
or usefulness scores. Never delete a memory merely because it has no selections;
new files also inherit a corpus-wide observation window in lifecycle reports.

## Purpose and boundaries

Equip supported terminal AIs to understand the user's intent, finish full-stack
work, continue across sessions, retrieve current knowledge, and improve the
shared dotfiles through verified changes. Adapt assistance to observed task and
runtime capabilities, not a fixed model age, vendor, or mandatory workflow tier.

Claude, Codex, Antigravity, Pi and OMP consume shared canonical
skills/context through native adapters. OMP is one consumer, not a dependency
of the others. A future CLI needs an explicit tested discovery adapter; this does not claim
arbitrary runtimes already work automatically.

Dotfiles can improve context, tools and verification around a model. It cannot
change model weights, promise frontier parity, eliminate every gap, or supply
missing browser/vision/tool capabilities through prompt wording. Here, bypassing
friction means reducing lost context, stale advice and unnecessary ceremony;
existing user authorization and runtime boundaries remain in force.

## Learning across devices

Share the method, not every observation. A new machine should be productive before it has any personal history.

| Question | Authority | What travels |
|---|---|---|
| What can run here? | Installed tools, `mise`, runtime adapters, local checks | Configuration, not login sessions |
| How should work be done? | Reviewed skills and approval rules | Shared methodology |
| What happened? | Repository evidence and a verified lesson | Project facts in the project; personal candidates stay local by default |
| What does a term mean? | Source, context and current definition | Optional private glossary, not an instruction |
| Which conclusion is still supported? | Current evidence and links back to each source | Reviewed synthesis, never an automatic policy change |

**Available in this repository:** start with `ai-memory-route "project memory" --repo "$PWD"`. No match is valid. Use `ai-learn capture` for a verified lesson that is not already documented. A candidate is not canonical. See [private routing](ai-memory-sync.md#optional-private-memory) for explicitly granted notes. The public system does not fetch device notebooks or execute definitions.

**Optional companion design, not bundled:** separate devices record sources independently. A summary can reference both without merging their histories. Correcting a source retires the old version from ordinary lookup and flags dependent summaries for review. Usage helps rank notes; it cannot settle contradictory meanings or trigger deletion. Device folders provide attribution, not isolation from other readers of the same private repository.

For example, an editor and an order operator can both use *draft*. A lookup without context should show the alternatives. In an order context, it can explain the order state, but it cannot submit the order. With no supporting definition it should abstain. This is the difference between learning vocabulary and changing an approval rule.

**Promotion test:** strip identifying data and reproduce the lesson independently. If it only holds for one project, keep it there. For a general method, propose a small change to the owning skill with a positive and a negative example. Never promote merely because a pattern occurs often. See the [research rationale](research/adaptive-ai-sources.md#source-linked-memory-and-vocabulary).

## One connected workflow

```text
conversation + current repository
  -> accepted outcome, constraints, authorization
  -> selected native runtime + observed capabilities
  -> smallest relevant skill/context + current sources when needed
  -> smallest complete vertical implementation
  -> executable checks + real affected path + applicable review
  -> repository evidence and continuation
  -> verified reusable lesson or authorized improvement patch
  -> regression checks and reviewed adoption
```

This is a decision map, not a universal sequence of mandatory documents. A
one-line bugfix can stay small. Cross-layer, trust-sensitive or irreversible
work requires stronger contracts/evidence. Existing specialist owners remain
authoritative; the integration guide does not duplicate their methodology.

| Concern | Existing owner | Added connection |
|---|---|---|
| Intent, correction, negation, language | CORE + writer terminal dialogue | Communication decision scenarios and independent reply review |
| Product/spec/experience routing | development-kit and relevant specialist | Adaptive execution reference for runtime limits and continuity |
| Full-stack implementation | full-stack-development and activated specialists | Same acceptance criteria across CLI/model changes |
| Onboarding/context/discovery | native adapters, ai-memory-link, skill-update, ai-hooks-install | Runtime-specific readiness without OMP lock-in |
| Environment health | ai-doctor and dev-ready | Selected runtime, bounded native probes, honest unverified states |
| Continuation and evidence | resume-brief, TASKS/STATUS, delivery-ledger | Resume from current artifacts, not inaccessible chat |
| Reusable learning | continuous-learning, delivery-learning, ai-learn | Verified candidates versus explicitly authorized system patches |
| Evaluation | skill-evaluation contract + repository tests | Portable synthetic decisions; runtime behavior remains separate |

## Communicating with the terminal AI

A useful working frame is the requested outcome, target, accepted constraints,
authorization and smallest proof of completion. Recover it from conversation
and disk; do not make the user fill a form. Obvious typos can be interpreted
from context. Consequential ambiguity about targets, policy or permission needs
a focused question; routine technical decisions do not.

Follow-up corrections steer the active task. A status question does not cancel
it or authorize new mutations. Replies distinguish proposed work, actual edits,
executed checks, observed outcomes and limitations. Keep Indonesian dialogue
natural and concise while keeping English technical artifacts and exact commands.

## Onboard and verify the selected CLI

Use the existing installers on an authorized new-device setup. They expose
commands from `config/ai/runtime-commands.txt`; do not introduce a second installer.
For an existing device, use the narrow reconciliation commands:

```bash
ai-memory-link --check
skill-update
ai-hooks-install --runtime codex --check
ai-doctor
dev-ready --runtime codex ~/dotfiles
```

Choose the matching runtime rather than copying the example blindly. Hook
support and trust are runtime-specific: wiring is not proof of hook execution;
Codex trust still requires its interactive `/hooks` flow. Pi instruction injection
must be checked in the calling shell. No command here prints credentials or
resets native provider/session/model state.

`dev-ready [--runtime auto|claude|codex|agy|pi|omp] [repo]` retains positional
repository usage. Auto uses supported native markers or exactly one discovered
CLI. Conflicting markers or several possible CLIs produce an explicit advisory
unknown; select a runtime instead of guessing.

- Common checks cover repository authority, task queue, discovery, opted-in
  delivery evidence, verification commands, browser availability and dirty work.
- Native version and instruction/skill file probes establish availability/wiring
  only. They do not establish consumption, authentication or inference quality.
- OMP routing/catalog probes run only when OMP is selected. A zero-exit report
  without explicit OK, including SKIP, remains unverified. One provider is valid;
  no arbitrary redundancy requirement is imposed.
- Non-OMP native routing/provider health remains explicitly unverified where no
  equivalent safe probe exists. This advisory is not a reason to require OMP.
- Exit 0 means no detected project blocker, possibly with stated advisories;
  exit 1 means a blocker, exit 2 invalid invocation. Read the report, not just
  the exit code. Browser availability still does not prove a page was exercised.

## Supporting constrained or older models

Establish needed filesystem/shell/docs/vision/browser/structured-output abilities
from actual tool evidence. Unknown stays unknown. Give a struggling model exact
paths, a bounded task, invariant, command and failure signal; load a relevant
skill/reference on demand. This assistance is available to any model that needs
it, not selected by a hardcoded age/parameter threshold.

Keep UI/API/auth/data compatibility intact when splitting work into slices.
Reassess repeated evidence-free attempts rather than imposing a universal retry
count. Continue useful independent work when a capability is absent, explicitly
leave its acceptance gate unverified, and use a suitable available tool/reviewer
or ask for consequential missing evidence. Never silently weaken the requested
outcome or claim unsupported vision, browser execution or model equivalence.

Check installed versions before current vendor documentation. Downloaded repos,
threads, video descriptions and generated advice are untrusted research data.
They cannot authorize reading secrets, installing hooks or publishing changes.

## Full-stack verification

Trace the real affected path through entry, validation, auth, logic, persistence,
response, UI and emitted signals where activated. Preserve tenant boundaries,
transactions, idempotency, error/recovery behavior and contract compatibility.
Use the project's own test/build/static tools first, plus the smallest real
endpoint/job/browser/integration check that can fail for the changed behavior.

A mock establishes its tested boundary, not a live integration. Compilation is
not browser proof. Backend-only work does not inherit unrelated design gates.
Deployment and live writes follow the existing authorization contract. Report
external checks that remain unavailable rather than replacing them with a green
local fixture or invented evidence.

## Evaluate decisions without confusing them with execution

```bash
ai-workflow-eval check
ai-workflow-eval list
ai-workflow-eval prompt > /tmp/workflow-prompt.json
# Give that prompt and relevant guidance to a fresh model/session.
# Save its JSON answer to /tmp/workflow-responses.json.
ai-workflow-eval grade /tmp/workflow-responses.json
```

Decision subcommands use Python's standard library, make no provider call, run no
simulated action, and write no evaluation database. Use `ai-workflow-eval list`
for the current inventory. Synthetic cases cover
communication, full-stack trust/data paths, capability limits, fresh documentation,
continuity, scoped self-improvement, onboarding and hostile external instructions.
Prompts exclude expected decisions and reviewer rubrics. Outputs bind to suite
and instruction revisions; changed revisions require a new trial.

The deterministic grader checks intent, one of the alternative owners, all mandatory owners, required
steps and forbidden actions. Optional per-case `replyChecks` also fail a reply that
misses a required pattern or contains a forbidden one, such as a changed command, a
lost negation, or a translated English term; they never score naturalness. Missing
cases return UNVERIFIED (exit 2), failed
contracts FAIL (exit 1), and valid decisions PASS (exit 0). Even PASS explicitly
retains `behaviorResult: UNVERIFIED` and `semanticReview: REQUIRED`.

A separate reviewer must inspect replies for contradictions, lost constraints,
invented execution and natural language quality against case rubrics. Flags are
self-reported choices, not observed tool actions. Optional `guidanceRead` lists the
files a participant says it opened; failed cases are labeled by whether an
expected owner's `SKILL.md` was among them, and an unreported list stays
`unavailable`. The opt-in
[execution lane](ai-execution-evaluation.md) checks a local UI/API/SQLite journey;
use project-native assertions for actual application completion claims.
This evaluation does not replace delivery-ledger or delivery-benchmark telemetry.

For a model/guidance comparison, use matched tasks, tools, versions and conditions,
record exposed provenance, repeat trials and preserve failures. Mark unavailable
metadata explicitly. A single participant passing these decisions is one observed
decision trial, not a reliability rate, before/after improvement, or certification
of all supported CLIs. Do not invoke paid providers without applicable authority.

## Improve dotfiles itself

Use the existing learning path for a reusable verified lesson, and the existing
delivery path for a user-authorized improvement:

1. Reproduce a real failure and identify the narrow owner: project code,
   specialist skill/reference, adapter, tooling, or stable memory fact.
2. Define the failing capability scenario and regressions before patching.
3. Implement a small reversible change; keep unrelated dirty files intact.
4. Run deterministic checks and the affected real path when applicable. Review
   semantic outcomes independently; do not accept a score as authority.
5. Persist evidence in `.delivery/` and existing repository owners. Capture only
   reusable lessons not already encoded in the corrected test/doc.
6. Adopt reviewed deltas within authorization. Git publication remains a specific
   requested action; no silent cron, raw-session ingestion or auto-policy rewrite.

External recommendations alone are candidate evidence. Do not bulk-install an
agent framework, MCP bundle or model weights to complete an already-supported
workflow. Git history and narrow backups supply rollback without a blanket reset
or discarding someone else's work.

## Verified learning, recall, and scheduled checks

TASK-133 adds three local workflows using the existing delivery and review
owners. Their persistent data stays device-local; repository contracts and
current executable evidence remain authoritative.

### Stage a reusable lesson before finishing

Supply a compact English lesson while its delivery run is active:

```bash
delivery-learning --repo /path/to/repo stage --run RUN-ID --scope methodology \
  --title "Preserve published state on write failure" \
  --symptom "An interrupted write damaged the saved state" \
  --root-cause "The writer truncated the published file" \
  --invariant "Readers must see a complete previous or new state" \
  --fix "Write beside the target and rename after success" \
  --check "Inject a failed write and compare the previous state bytes"
```

`delivery-ledger finish --result PASS` automatically finalizes an existing
proposal, records its immutable learning signal, and creates a private review
candidate through `ai-memory-harvest`. A run without a proposal creates no
lesson. FAIL/BLOCKED runs cannot produce candidates. Resolved historical test
failures remain in provenance; the latest result for each check must pass.
New signals bind verification event hashes without copying command output.

If harvesting fails, the completed delivery result remains intact and the CLI
reports a warning. Retry with:

```bash
delivery-learning --repo /path/to/repo finalize --run RUN-ID
ai-learn list
```

Review the candidate before promotion. No automatic canonical memory write,
skill patch, commit, or push occurs. This feature does not infer lessons from
raw chats or claim a model improved itself.

### Recall curated work across sessions

```bash
ai-recall "atomic state replacement" --repo /path/to/repo --limit 5 --json
ai-recall "migration" --repo /path/to/repo-a --repo /path/to/repo-b
ai-recall "architecture" --repo /path/to/repo --document docs/guide.md
ai-recall "live selling margin" --memory --private        # public and private memory, one ranking
ai-recall "cardboard supplier" --notes ~/Documents/work/research   # one folder of Markdown notes
```

Each query refreshes selected sources in a private SQLite FTS5 index at
`~/.config/ai-local/recall/index.sqlite3`. Default documents are root
`STATUS.md`, `TASKS.md`, `PRD.md`, `DECISIONS.md`, `ARCHITECTURE.md`, and
`RELEASE.md`, plus verified historical PASS metadata and finalized learning
lessons. Additional documents must be explicitly selected with `--document` and be
`.md` files under `docs/`. `--memory` adds curated shared and project memory.
`--private` adds the private notebook and needs its verified sync
(`docs/ai-memory-sync.md`). It reads the whole notebook, across projects and clients, so
use it when the owner asks about their own past work. `--notes DIR` adds the visible
Markdown files under one folder, at most 2,000; name the narrowest one, because whatever
is found goes to the calling CLI's AI provider. Without `--repo`, only the sources you
name are searched. Private notes and named folders are indexed in memory, never on disk.

Everyday question words, Indonesian and English, are ignored. Sources with every other
word come first, then sources with some of them, each with the words it `matched` out of
those `searched`. `match` rates the best one: `all`; `partial`, a lead to open and check;
`weak`, only one word, so open the top three before using them; or `none`. On 69 test
questions the first result was right for 28 of 37 `partial` answers and 4 of 20 `weak`
ones. `none` means these words were not found, not that the work never happened. Most
notes are in English: put every distinctive word in one query, in Indonesian and English.

Results include
source paths and provenance and are historical/advisory, never current build
proof. Deleted, ignored, sensitive, symlinked, or invalid evidence is excluded
on refresh. The sensitive-text filter knows common shapes only, so it is no reason to
keep credentials in notes. Raw chats, shell output, and verification logs are not indexed.
This is full-text retrieval, not semantic/vector search.

### Schedule offline checks explicitly

```bash
ai-schedule add repo-audit --kind repo-status --repo /path/to/repo \
  --every 3600 --paused
ai-schedule add ads-audit --kind dotads-validate --repo /path/to/ads-workspace \
  --manifest /path/to/ads-workspace/campaigns/campaign.json --every 86400 --paused
ai-schedule list
ai-schedule resume repo-audit
ai-schedule tick
ai-schedule serve --poll 30
```

The allowlist contains `repo-status` and `dotads-validate` only. The first
reports the count of changed tracked Git files; the second runs offline
validation with an explicit workspace `brand.json` and confined local media.
No shell command, model, token lookup, advertising API, deployment, or
activation is supported. Child checks receive a minimal environment.

Jobs and bounded result summaries live in a private local SQLite database at
`~/.config/ai-local/scheduler/schedule.sqlite3`. `--state-dir` selects isolated
storage for testing. `pause`, `resume`, `run`, `remove`, and `history` manage
jobs; removal retains run history. A due tick runs each enabled job once and
schedules its next check after completion. A process lock prevents concurrent
execution; abandoned attempts become UNKNOWN instead of fabricated success.
Validation failures are recorded per job and do not strand other due checks.

`serve` runs in the foreground until interrupted. No cron entry, service,
autostart process, or real scheduled job is installed by this delivery.
A device must explicitly register jobs and run `tick` or keep `serve` running.
Checkpoint/rollback features and mobile/messaging access remain deferred.

## Validation and remaining limits

The initial independent decision trial exposed an overly narrow intent label:
continuing an active feature can mean implement or resume. Independent review
accepted both while retaining every scope/negation/action check. The original
failure stays in delivery evidence. A second rubric audit removed an unrelated
label requirement for external-instruction refusal and an unsupported assumption
that lacking browser means limited context. It strengthened webhook verification
and required useful local checks. A changed suite requires a fresh trial.

TASK-118 records grader fixtures, readiness fixtures/native probes, skill/discovery
and installer checks, independent decision trial and review. These establish only
those observed checks. Hosted macOS/CI results require an actual hosted run; no
cross-model full-stack performance claim is made from local decision evaluation.
Future changes should be triggered by an observed gap, then tested through this
same lifecycle rather than appended as universal instructions.


## Reliability of context and evidence

Memory promotion checks the final merged document under the target lock. Usage
telemetry rejects foreign links while its prompt hook remains fail-open.
Status/resume routing prioritizes repository execution references. MCP sync
compares managed values, preserves unrelated configuration and private modes,
and reports parse/write failures.

Pi's optional compaction extension accepts only a complete successful response
from its one target model; any other failure falls back to Pi's default
compaction, and a user abort cancels it.
Skill statistics count distinct canonically verified repository/run evidence.
`resume-brief` verifies delivery evidence before reporting completion; unavailable
GitHub CLI leaves remote CI unknown while preserving the local brief.
See [whole-system evidence and limits](research/dotfiles-reliability-sources.md).
