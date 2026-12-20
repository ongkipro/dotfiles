---
name: lean-code-review
description: >-
  Review diffs (or repos when asked) for unnecessary complexity and safe deletions: dead code, duplicate helpers, wrappers, avoidable deps. Not correctness, security, perf, or a11y.
---

# Lean Code Review

Find the smallest safe implementation without confusing fewer lines with better
code. Review the current diff by default. Scan the whole repository only when
the user explicitly requests a repo-wide audit.

## Workflow

1. Read the task and the changed flow end to end. Identify the behavior that
   must remain true.
2. Search every caller before judging a helper, wrapper, or abstraction.
3. Check the codebase, standard library, native platform, and installed
   dependencies before proposing new code or packages.
   For a repo-wide audit, run an unused-code tool the project already has
   configured (for example a `knip` script, which reports unused files,
   exports, and dependencies: https://knip.dev, verified 2026-10-02) and treat
   each hit as a lead to confirm by caller search, not a finding: dynamic
   imports, framework entry points, and public package exports produce false
   positives. Do not install one for a diff review.
4. Separate measurable complexity from taste. Report only findings with a
   concrete deletion or smaller replacement.
5. Treat a `lazy:` marker that names its ceiling as a recorded decision, not a
   finding, unless the expected load in the repository already crosses it.
6. Rank findings by maintenance reduction, dependency removal, and blast radius.
7. If the replacement depends on a stack-specific native feature, consult
   `native-first` for that stack.

## Shortcut ledger

When the user asks what was deferred, or as part of a repo-wide audit, list the
deliberate ceilings from tracked files:

```bash
git grep -nE '(#|//|/[*]) ?lazy:'
```

Output one row per hit, as `<file>:<line> — ceiling: <limit>. upgrade: <trigger>.`
Skip hits that only mention the convention (policy text, docs, reviews). Read
the whole comment block at each hit before judging; the trigger often sits on
the following lines (`git grep -n -A3`).
Tag `no-trigger` on a marker that names no upgrade path or trigger; those rot
silently. End with `<N> markers, <M> no-trigger.` Report only; change nothing.

## Finding tags

- `delete:` dead code, unused flexibility, or speculative functionality.
- `reuse:` logic already implemented elsewhere in the repository.
- `stdlib:` custom logic replaced by a standard-library feature.
- `native:` dependency or code replaced by a platform feature.
- `dependency:` package whose value does not justify its maintenance surface.
- `inline:` wrapper, interface, factory, or config layer with one real consumer.
- `shrink:` same behavior and edge-case correctness with materially less code.
- `comment:` a comment that restates the code, narrates steps, decorates
  (banners, emoji, end-of-block markers), narrates edit history (`// Added...`,
  `// Fixed...`, `// NEW:`), makes shortcut excuses (`// Simplified for brevity`,
  `// In a real production app...` — flag the underlying stub separately), pads
  a 1-line constraint into a multi-line essay, or promises vague future work.
  Delete or shorten it to 1–2 lines; keep comments that record a why, a
  constraint, or a deliberate ceiling (`// lazy:`). Never touch code under this
  tag.

## Output

Return one line per finding:

```text
<file>:<line> — <tag> <what to remove>. Replace with <specific smaller path>. <caveat or trigger, if any>
```

Do not invent savings. State line or dependency reduction only when it can be
calculated from the inspected change. If there are no defensible findings,
return:

```text
Lean already. Ship.
```

## Boundaries

- Never recommend removing trust-boundary validation, data-loss prevention,
  security controls, accessibility, or explicitly requested behavior.
- A small runnable check for non-trivial logic is not bloat.
- Do not report correctness, security, or performance defects as lean findings;
  route them to the appropriate review.
- Do not replace robust code with a shorter but weaker algorithm.
- Do not apply findings during a review-only request.
- When asked to fix findings, implement the smallest approved set and run the
  repository's own validation commands.
