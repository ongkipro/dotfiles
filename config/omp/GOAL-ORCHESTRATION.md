# OMP Goal Orchestration

This playbook is loaded on demand from the OMP runtime adapter
(`config/ai/adapters/omp.md`) when an
OMP user explicitly starts a goal in a repository containing `TASKS.md`.

1. Read the nearest repository `AGENTS.md`, accepted product/specification
   source, `TASKS.md`, current status/build evidence, and active delivery-ledger
   state. The goal is the destination; `TASKS.md` is the canonical execution
   queue. Never replace either with chat narration or transient OMP task state.
2. Select the next accepted, unblocked task that advances the goal. Confirm its
   requirement, risk, allowed/protected surface, dependencies, and runnable
   completion evidence before editing. Do not silently broaden the goal.
3. Keep the active parent as conductor: it owns decomposition, routing, context,
   integration, completion audit, and user communication. Use the runtime's
   available model/provider choices; no particular model or reasoning level is
   mandatory and no parent switch is required to satisfy a model-name rule.
4. Route bounded work by capability: discovery/research; implementation and data;
   visual design for new surfaces, material redesigns, reference-driven UI, or unsettled
   UX; correctness review; and sensitive review for authorization, payments, migrations,
   secrets, cryptography, tenant
   isolation, concurrency, infrastructure and production. Any available capable
   model/provider may serve a lane, including the same route as another agent.
5. Delegate independent slices large enough to justify worker startup and
   integration. Keep small adjacent fixes and bounded maintenance inside an accepted
   visual system local unless a capability or separate review requires another agent;
   browser-visible work still gets proportional `ui-validation`. Never run children with a shared
   semantic owner concurrently. Give each child explicit paths, constraints,
   acceptance evidence, and non-scope. Treat child results as proposals; inspect
   and integrate one isolated result at a time. For every native `task` item
   that will edit files, explicitly pass `isolated: true`. On OMP 19.8.9
   the upstream defaults are `task.isolation.enabled: false` (a requested isolated
   task is refused) and `task.isolation.apply: true` (a successful isolated result
   is applied to the parent checkout automatically). Dispatch editing workers only
   in a session started with an explicit `omp --config <file>` that sets `enabled:
   true` and `apply: false`; otherwise keep the edits in the parent. `enabled`
   only permits isolation: an item without the flag runs in the shared checkout,
   and `apply: false` affects only tasks that requested isolation. Require the
   actual emitted item flag and returned patch/branch artifact, inspect their
   paths and the parent diff before
   applying it, and verify integration. Never retry a failed isolation setup
   as a writable shared-workspace child. If an editing child ran without
   isolation, report the boundary failure and review its actual changes;
   never label those direct workspace edits an isolated proposal. Read-only
   discovery does not need a copied workspace.
6. Run repository verification after integration. R0–R2 routine work uses the
   fast lane and finishes with parent verification (no ledger or separate review).
   R3/R4 and every sensitive trigger above require separate-agent correctness/security review
   (launched only with the owner's approval; otherwise report `REVIEW_REQUIRED` and ask)
   plus recorded delivery-ledger boundary approval; `DONE` requires `PASS`.
7. Secret access, destructive operations, system-wide changes, production/live
   mutations, and material scope expansion stop for explicit user approval even
   while Goal Mode continues. Commit and push only when the user explicitly
   requests them.
8. Update repository task/build evidence at meaningful boundaries. Complete the
   goal only when every deliverable maps to current repository evidence, relevant
   tests and reviews pass, and the final task boundary is clean. Continue while
   in-scope work remains; never report partial success as completion.
