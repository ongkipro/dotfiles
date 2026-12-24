# CodeGraph Review — 2026-12-24

Owner request (paraphrased): analyse the CodeGraph repository, clone it if
needed, learn from it, and improve dotfiles where it helps.

**Verdict:** adopt the CLI as an optional, pinned lane for TypeScript and
JavaScript. Keep Graphify for shell and extensionless scripts, and `rg` as the
final check. Reject the MCP server, prompt hook, daemon, and installer.

## What was reviewed

[colbymchenry/codegraph](https://github.com/colbymchenry/codegraph), MIT, commit
`6b9839fe` (2026-12-12), and the published npm package
`@colbymchenry/codegraph@1.6.7`. GitHub showed about 81,000 stars. The name is
shared by many projects; this one was chosen as the most used and because it
supports the CLIs in this repository.

Read: README, `AGENTS.md`, `TELEMETRY.md`, the SQLite schema, MCP server
instructions, the Pi installer target, the instruction block it writes, and the
adoption, A/B, and context-occupancy documents. The resolver (its largest part)
was sampled through behaviour, not read line by line. `black-magic` was not
needed: the source is public.

## How it works

1. **Extract.** Tree-sitter parses each file into symbols, in a Rust kernel for
   about 20 languages and WebAssembly for the rest. No LLM is involved.
2. **Resolve.** References become edges through imports, names, types, and
   framework rules (Next.js, Hono-style routes, React, and others).
3. **Synthesize.** Extra passes add edges that a parser cannot see, such as
   callbacks, events, and JSX children. They are stored as
   `provenance: heuristic`, so a guess is distinguishable from a parsed fact.
4. **Store.** One SQLite file with full-text search in `.codegraph/`.
5. **Serve.** A CLI, or an MCP server with one tool, `codegraph_explore`, that
   returns source, call path, and dependents together.

## Measurements

Linux x64, 32 cores, CodeGraph 1.6.7 against `graphifyy==0.9.128` and
`rg -l -w`. The answer key is the TypeScript language service
(`findReferences`, call, `new`, and JSX sites only). Up to 300 functions or
methods with at least one call site were sampled per codebase with a fixed
seed. The unit is a file that contains a caller.

| Codebase | Functions | CodeGraph recall / precision | Graphify | `rg -w` |
|---|--:|--:|--:|--:|
| vercel/commerce `f7521d5` (65 files) | 80 | 100% / 100% | 97% / 100% | 100% / 58% |
| honojs/hono `602ee77` (399 files) | 300 | 76% / 88% | 42% / 87% | 99.5% / 23% |
| CodeGraph's own `src/` (352 files) | 300 | 90% / 98% | 84% / 99.7% | 100% / 13% |

- **Repeated names are the weak spot.** For names declared more than once,
  CodeGraph's recall fell to 59% on Hono and 50% on its own source.
- **Interface calls are missed** on the concrete method.
- **Some counted errors are not errors.** At least one group of "extra" Hono
  callers was real: `Jwt.sign()` through a re-exported object, which the answer
  key does not follow. Precision there is a lower bound.
- **Its own source favours it**; read that row with care.

| Other checks | Result |
|---|---|
| Index time, 399 to 435 files | 1.8 s, 30 MB (Graphify 1.7 s, 3.7 MB) |
| Sync after one new file | 0.3 s |
| Lookup (installed binary; `npx` adds start-up time) | about 75 ms; `explore` about 190 ms |
| `affected` on 40 Hono files, against the import closure | 98% recall, 55% precision |
| `explore "compose dispatch"` | 20,877 characters |
| dotfiles `bin/` (166 files) | CodeGraph indexed **5**, Graphify all 166 |
| Missing symbol | exit **0** (Graphify exits 4) |
| npm signatures and provenance attestations | verified with `npm audit signatures` |

These measure the graph, not an agent. Whether an agent finishes work faster
here was not measured. Upstream reports 44% lower cost and 62% fewer tokens on
its own benchmark; it also reports, candidly, that about 80% *more* retrieved
context stays in the window in long sessions.

## A defect found in our own skill

`codebase-navigation` recommended `graphify tests <symbol>`. For Hono's
`compose`, it answers "no tests found" with exit 0, although
`src/compose.test.ts` calls it dozens of times. Graphify creates no edge for calls
inside `it(() => ...)` callbacks. An agent could have concluded that tested code
was untested. The recommendation is removed and the trap documented.

## Decisions

| Upstream feature | Decision | Reason |
|---|---|---|
| CLI: `callers`, `impact`, `explore`, `affected` | **Adopt**, pinned, through `npx` | Clearly better recall than Graphify on Hono |
| Replace Graphify | Reject | CodeGraph has no shell support and skips extensionless scripts silently |
| `codegraph install` | Reject | Edits the MCP config and instruction file of every agent; dotfiles owns those |
| MCP server, daemon, watcher | Reject for now | A permanent tool schema in every session; the CLI prints the same answer |
| Prompt hook | Reject | Adds source to the context before the agent has chosen to look |
| "Trust results, don't re-verify with grep" | Reject | Contradicted by the 76% recall above |
| Telemetry | Off (`DO_NOT_TRACK=1`) | On by default; documented as anonymous, no code or paths |
| Response cap | Adopt, 8,000 characters | Large answers stay in context |

Reconsider the MCP server only if agents repeatedly use the CLI lane and an A/B
on our own tasks shows a benefit.

## Follow-up: codemap or codebase-navigation?

Owner question, same day. **Neither replaces the other; the join was missing.**
`codemap` holds what no parser can derive: purpose and rules. A graph holds what
no curated page can keep current: callers. Two measurements led to two changes.

**Finding by words.** The label is independent of the map's author: for the 39
commits since the map existed, does a search with the subject's words, run on
the parent commit, name a file that the commit changed?

| Search | First 3 words | First 8 words |
|---|--:|--:|
| Map, 8 entries (before) | 18 | 25 |
| Text only, 8 files | 17 | 21 |
| Map 5 + text 3 (same size) | 20 | 28 |
| Map 8 + text 3 (**shipped**, measured on the real command) | **22** | **31** |

A first run on today's files favoured text heavily (98 of 120 against 27). It
was discarded: those files already contain the words of their own commits.

**From a path back to its rule.** `codemap --find <path>` returned the most
specific owning entry for 318 of 599 sampled paths (53%) across four mapped
repositories, because it ranks words. `codemap --owners` uses the exact lookup
that `--changed` already had, and reads paths from stdin, so
`rg -lw <symbol> | codemap --owners` lists the rules of modules that a change
reaches without editing.

Rejected: a call graph inside `codemap` (TASK-245 decided this; still right),
CodeGraph as a `codemap` dependency (300 MB, no shell support), and merging the
skill into the tool. The sample of 39 commits is small and from one repository.

## Ideas worth keeping

- **Adapt the tool to the agent.** Upstream measured that rewording tool
  descriptions rarely changes which tool an agent picks; making a tool it
  already uses more complete does. `codemap --find` follows the same idea.
- **Blocking `Read` to force a tool backfired** in upstream's two runs per arm:
  more tool calls and about three times the duration on a simple edit. Do not add such a hook here.
- **Control arms leak.** In 14 of 15 early runs, the "without" agent found the
  CLI through Bash. An `ai-workflow-eval` comparison of a tool must block it in
  the control arm and count attempts.
- **Measure context left behind**, not only tokens processed.

## Changes made

- `codebase-navigation`: a choice table, the CodeGraph lane, its traps, and the
  `graphify tests` correction.
- `scripts/check-codegraph-pilot.py`: a runnable check of every claim the lane
  depends on.
- `codemap`: `--owners`, and text matches after the entries of `--find`.
- `.upstream` watch, global gitignore for `.codegraph/`, adoption ledger, and
  durable memory.

## Limits

- Accuracy was measured on TypeScript only. Python, PHP, Liquid, and Astro were
  not tested.
- No network trace was taken; the telemetry statement rests on the source, the
  upstream document, and an unchanged throwaway `HOME`.
- Tests ran on public code only, not on owner projects.
- The benchmark scripts were throwaway and are not tracked; the pilot is.
