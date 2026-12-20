---
name: codebase-navigation
description: >-
  Trace cross-file calls, dependencies, and change impact via repo search or optional Graphify. Not test review (testing-engineering), ADRs (adr-record), or shipped binaries (black-magic).
---

# Codebase Navigation

When the repository has `CODEMAP.md` (its curated table of contents of the
code), ask it first: `codemap --find <terms>` names the owning path
and its rule. Check that the returned path belongs to the current repository.
No map, tool, or relevant hit? Search the repository directly; a miss is not
proof the code is absent. In dotfiles, use the skill slug or qualify `uiux`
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
or the user explicitly asks for Graphify. No graph is required for ordinary edits.
For shipped binaries, Electron `.asar` bundles, minified web bundles without
repository source, `.har`/`.saz` captures, Android `.apk`s, or `.sqlite`
snapshots, use `black-magic` instead.

## Optional Graphify lane

Upstream: [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify).
The verified package is `graphifyy==0.9.128` (Python >= 3.11.5, < 3.15; re-pinned from 0.9.127 on 2026-12-09 after the pilot passed; a bug-fix release for the terse lookups and the Go and Python extractors). `pipx run`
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
gfy() { uvx --from graphifyy==0.9.128 --python '>=3.11.5,<3.15' graphify "$@"; }
# gfy() { pipx run --spec graphifyy==0.9.128 graphify "$@"; }
gfy extract /project/src --code-only --no-cluster --exclude 'vendor/' --out "$graph_work"
graph="$graph_work/graphify-out/graph.json"

# Preferred low-token read-only file:line lookups (added in 0.9.127):
gfy def persist --graph "$graph"                      # definition file:line + source line
gfy callers persist --depth 2 --graph "$graph"        # call sites + automatic rg cross-check
gfy callees submit --graph "$graph"                   # outbound call sites
gfy chain submit persist --graph "$graph"             # shortest call path, one hop/line
gfy importers storage.py --graph "$graph"             # files importing a file/module
gfy tests persist --graph "$graph"                    # test files exercising symbol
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

Prefer the terse `file:line` lookups (`def`, `callers`, `callees`, `chain`,
`importers`, `tests`, `outline`) over `query` for structural questions: they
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

Do not run upstream `install`, runtime installers, hook installers, global
indexing, watchers, or MCP configuration as part of this lane. Those change
shared configuration or background behavior beyond repository navigation.

## Executable pilot

`python3 scripts/check-pilot.py` (path relative to this skill) runs the pinned
upstream (`graphifyy==0.9.128`, via `pipx` or `uvx`) against synthetic Python
files in a temporary directory. It verifies an imported alias call chain,
directed path lookup, terse `def`/`callers`/`callees`/`chain` lookups,
`affected` callers, `--exclude`, the `.env` filter, skipped Markdown, exit 3
(ambiguous) and 4 (missing), zero LLM tokens, and unchanged fixture sources;
compares plain text search hits.
It downloads the package through `pipx` or `uvx` when uncached. It does not
establish performance or language coverage for a user's application.
