---
name: codebase-navigation
description: >-
  Trace cross-file calls, dependencies, and change impact via repo search or an optional code graph (CodeGraph, Graphify). Not test review (testing-engineering), ADRs (adr-record), or shipped binaries (black-magic).
---

# Codebase Navigation

`codemap` and this skill are two halves of one path, not alternatives:

| Question | Ask | It cannot tell you |
|---|---|---|
| Where does this live, and what rule holds there? | `codemap --find <terms>` | who calls it |
| Who depends on this, and what does a change reach? | a graph, or `rg -w` | why it is so, or the rule |
| Which rules hold where my change reaches? | `<paths> \| codemap --owners` | whether the code obeys them |

For a change that crosses modules:

1. `codemap --find <terms>`: the owning path and its rule. Entries come first;
   "Text matches" below them are plain word hits, so open them before relying
   on them. Check that a path belongs to the current repository.
2. Trace the symbol's callers with a graph (below), or `rg -w` in a small repository.
3. `rg -lw <symbol> | codemap --owners`: read each note. These are modules your
   change reaches without editing, so `codemap --changed` will not name them.
4. After editing, `codemap --changed <base>` and `codemap --check`.

Without a map, use `rg`; a miss in any tool is not proof the code is absent.
Pass paths to `--owners`, not to `--find`: `--find` ranks words and returned the
right owner for only about half of the paths tried. In dotfiles, use the skill slug or qualify `uiux`
with the surface or job (`landing`, `admin`, `storefront`, `keyboard`).
If `AGENTS.md` names a companion system map (dotmail: `SYSTEM-MAP.md`,
`bin/dotmail map --find`), ask it for runtime facts (bindings, jobs and
schedules, tables, routes, topic to proof); its generated block is checked
against the code, so prefer it over prose that restates those facts.
For a cross-layer change, follow one concrete path from the entry point to
its direct imports, consumer and nearest behavioral test. Check the current
source even if a popular shared module ranks higher. Map ownership is not
review approval. If the map misses a path, use `rg` and record the gap.
For a bounded lookup, stop there. Use a graph when relationships across modules are costly to reconstruct,
or the user explicitly asks for a graph. No graph is required for ordinary edits.
For shipped binaries, Electron `.asar` bundles, minified web bundles without
repository source, `.har`/`.saz` captures, Android `.apk`s, or `.sqlite`
snapshots, use `black-magic` instead.

## Pick a graph

| Repository | Use |
|---|---|
| TypeScript/JavaScript, or another language CodeGraph lists | CodeGraph |
| Shell, or scripts without a file extension (dotfiles) | Graphify; CodeGraph skips them without a warning |
| Small, or one symbol with a distinctive name | `rg -w`; no graph |

On two of three TypeScript codebases CodeGraph found clearly more caller files
than Graphify (76% against 42%, 90% against 84%; near-equal on the third), and
neither found all of them where names repeat or calls go through an interface.
`rg -w` found over 99% but mostly noise. So use a graph to understand, and
`rg -w` to prove nothing is left before a rename, a removal, or a signature
change. Figures and method:
`docs/research/codegraph-review-2026-12-24.md` in dotfiles.

## Optional CodeGraph lane

Upstream: [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph)
(MIT). Verified package: `@colbymchenry/codegraph@1.6.7`, run through `npx`; the
first run downloads about 300 MB unpacked (it bundles its own Node).

```bash
export DO_NOT_TRACK=1 CODEGRAPH_NO_DAEMON=1     # no telemetry, update check, or daemon
cg() { npx -y @colbymchenry/codegraph@1.6.7 "$@"; }
cd /project
cg init --yes --local-only       # writes only .codegraph/, which ignores itself
cg status --json                 # filesByLanguage: is your language really indexed?
cg callers persist               # call sites, tests included
cg impact persist --depth 2      # who a change reaches
CODEGRAPH_EXPLORE_MAX_CHARS=8000 cg explore "submit persist"   # source + call path
git diff --name-only HEAD | cg affected --stdin --quiet        # candidate test files
cg sync                          # after edits; there is no watcher in this lane
cg uninit --force                # removes .codegraph/
```

- A missing symbol prints "not found" and still exits 0. Read the output; never
  gate a script on the exit code.
- Name symbols in `explore` instead of asking in prose, and keep the cap: one
  answer can exceed 20,000 characters and stays in the context window.
- `affected` over-selects: on Hono it caught 98% of the tests that import a
  changed file, but about 45% of its list was not in that import chain. Use it to order
  tests, not to skip the suite.
- JSX usages can be reported at the import or the enclosing component's line.
- Run `sync` when the output says a file changed on disk.
- Its own guidance says not to re-check with grep. Ignore that here.

Never run bare `codegraph`, `codegraph install`, or `codegraph upgrade`: the
installer edits every agent's MCP config and instruction files, which dotfiles
owns, and can add a prompt hook.

## Optional Graphify lane

Upstream: [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify).
The verified package is `graphifyy==0.9.133` (Python >= 3.11.5, < 3.15; re-pinned from 0.9.128 on 2026-12-26 after the pilot passed; `0.9.131` adds secret redaction before extraction backends, `validate_url` credential redaction, and CLI/MCP input hardening; `0.9.133` bumps AST cache schema 70→71). `pipx run`
or `uvx` runs it in an isolated cached environment; the first run downloads dependencies.
If neither `pipx` nor `uvx` is installed, use repository search and report that limitation rather than
installing system packages. Recheck official CLI help before changing versions.

Select the smallest authorized source subtree first. Inspect its file inventory
and upstream exclusions before extraction: `--code-only` skips documents and
LLM extraction, but is not a secret filter: JSON, `.yaml`/`.yml`
(compose files, CI workflows, manifests), `.liquid` / Shopify theme JSON, and
`.css` are extracted as code. Do not
scan a home directory, credentials, customer exports, or an unaudited mixed
data tree. Narrow the input or prepare an explicitly selected source-only copy.
Exclude paths with repeatable `--exclude <gitignore-pattern>` (it overrides
ignore files) rather than committing a `.graphifyignore`. Parent `.gitignore`
files up to the VCS root apply, but ignore rules never drop files Git already
tracks. A built-in filter skips `.env*`, key/cert files, and credential
dotfiles; it is a heuristic, so read extract's "potentially sensitive" and
"ignored" output lines. `extract` silently ignores unknown flags, so a typo in
`--code-only` would enable the LLM pass: always set `GRAPHIFY_BACKEND=none`.

Example, with a real selected source directory substituted for `/project/src`:

```bash
export GRAPHIFY_BACKEND=none GRAPHIFY_NO_AUTO_REFRESH=1 GRAPHIFY_NO_CTA=1
graph_work=$(mktemp -d)
# Use pipx when available, or uvx on machines without pipx:
gfy() { uvx --from graphifyy==0.9.133 --python '>=3.11.5,<3.15' graphify "$@"; }
# gfy() { pipx run --spec graphifyy==0.9.133 graphify "$@"; }
gfy extract /project/src --code-only --no-cluster --exclude 'vendor/' --out "$graph_work"
graph="$graph_work/graphify-out/graph.json"

# Preferred low-token read-only file:line lookups (added in 0.9.127):
gfy def persist --graph "$graph"                      # definition file:line + source line
gfy callers persist --depth 2 --graph "$graph"        # call sites + automatic rg cross-check
gfy callees submit --graph "$graph"                   # outbound call sites
gfy chain submit persist --graph "$graph"             # shortest call path, one hop/line
gfy importers storage.py --graph "$graph"             # files importing a file/module
gfy outline storage.py --graph "$graph"               # file symbols with line numbers
gfy cycles --graph "$graph"                           # circular file-level imports

# Broader traversal / impact commands:
gfy path 'submit()' 'persist()' --graph "$graph"
gfy explain 'persist()' --graph "$graph"
gfy affected 'persist()' --depth 2 --graph "$graph"   # change impact: who reaches this
```

The environment keeps the run offline (no LLM backend), stops graphify from
rewriting skill copies it installed earlier, and suppresses the cloud prompt
and its counter file.

Do not use `gfy tests` on TypeScript: calls inside `it(() => ...)` callbacks get
no edge, so it answers "no tests found" with exit 0 for a function that has
dozens. Use the `rg` section of `callers`, or CodeGraph.

Prefer the terse `file:line` lookups (`def`, `callers`, `callees`, `chain`,
`importers`, `outline`) over `query` for structural questions: they
read `graph.json` read-only with tens of tokens, and `callers` runs an automatic
`rg` cross-check that flags call sites the graph missed. Disambiguate names with
`Class.method` or `FILE:NAME`. Replace example symbols with actual repository
symbols. `path`, `explain`, `affected`, `query`, `callers`, and `callees` exit 3
when a name is ambiguous (whereas `def` exits 0 and lists all matching
definitions), and all lookup commands exit 4 when no node matches; neither
means "no dependency". `affected` also accepts
a file path and `--relation`; most lookup commands emit text (while `cycles`
and `god-nodes` accept `--json`), so parse
`graph.json` (NetworkX node-link) when structured data is needed. Skip the HTML
exports: they load scripts from CDNs when opened.
Keep graph output outside the repository. Record input root, revision, and dirty
state with retained evidence; re-extract after relevant source changes. Use a
fresh output directory (or `--force`): an existing one triggers an incremental
merge that reuses its saved `--exclude`/`--code-only` settings. Do not use
`graphify update`; it writes `graphify-out/` into the current directory.

Graph edges are navigation leads. Read the cited source and search callers
before changing behavior; dynamic calls, framework wiring, reflection, and
unsupported syntax may be missing. An absent edge does not prove no impact.
Compare usefulness against the same task with `rg`; do not claim universal
speed, token savings, or complete dependency coverage from one fixture.

For either tool, do not run upstream `install`, runtime installers, hook installers, global
indexing, watchers, or MCP configuration as part of this lane. Those change
shared configuration or background behavior beyond repository navigation.

## Executable pilots

`python3 scripts/check-codegraph-pilot.py` runs the pinned CodeGraph on a
synthetic TypeScript repository: call chain, test caller, `affected`, the
stale-file warning, exit 0 for a missing symbol, skipped shell scripts, a clean
`git status`, and `uninit`. When re-pinning, change the version there and above.

`python3 scripts/check-pilot.py` (path relative to this skill) runs the pinned
upstream (`graphifyy==0.9.133`, via `pipx` or `uvx`) against synthetic Python
files in a temporary directory. It verifies an imported alias call chain,
directed path lookup, terse `def`/`callers`/`callees`/`chain` lookups,
`affected` callers, `--exclude`, the `.env` filter, skipped Markdown, exit 3
(ambiguous) and 4 (missing), zero LLM tokens, and unchanged fixture sources;
compares plain text search hits.
It downloads the package through `pipx` or `uvx` when uncached. It does not
establish performance or language coverage for a user's application.
