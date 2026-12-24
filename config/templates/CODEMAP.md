# Code Map — {{PROJECT_NAME}}

The table of contents of this repository: where each part of the system and
each feature, route, data model, and job lives, and the rule that holds there.
Development records (`TASKS.md`, `STATUS.md`, `DECISIONS.md`, `.delivery/`)
keep their own files, indexed by `AGENTS.md`; this map links them, never copies
them.

- **Find before scanning:** `codemap --find <terms>` (from anywhere in the repository) ranks the
  entries below; open the named path instead of searching the tree.
- **Rules a change reaches:** `rg -lw <symbol> | codemap --owners` prints the
  entry covering each file that uses the symbol, edited or not.
- **Keep it current:** after a task, `codemap --changed <base>`
  lists the entries whose paths changed (re-read their notes) and the changed
  paths no entry covers (add one). `codemap --check` fails on an
  unlinked member, a broken link, or an entry without a note. A new file
  counts without staging; `codemap` then refreshes the counts below.
- **Entry shape:** a list item whose link text and target are the path, then
  a colon and what it is for and the rule that holds there. Link a directory
  when its files share one purpose; link a file when it is an entry point or
  owns a rule. Describe only what the code does today.
- **Companion map:** when the project also keeps a system map whose block is
  generated from the code (bindings, jobs, tables, routes, traceability), an
  entry here names the owning path and its rule and links that map; it never
  restates the generated facts, which would drift unchecked.

<!-- codemap:coverage
# This block and the profile directive start at column zero; an indented
# copy of either is an example. Never copy the inventory markers below. Every path a pattern selects must be linked below.
# `*` is one segment, `**`
# any depth, `!pattern` excludes a path and everything under it. A pattern
# that selects nothing costs nothing; add deeper ones as modules appear, e.g.
# `src/features/*`, `app/api/**/route.ts`.
*
src/*
app/*
apps/*
packages/*
services/*
workers/*
!**/.*
!**/*.md
!**/*.lock
!**/pnpm-lock.yaml
!**/package-lock.json
-->

<!-- codemap:inventory:start (rendered by codemap; do not edit) -->
<!-- codemap:inventory:end -->

## Quick find

One line per question an engineer or agent asks most, pointing at its owner.

## System and development

- [ARCHITECTURE.md](ARCHITECTURE.md): how the parts connect and where the trust boundaries are; read it before changing a boundary.
- [AGENTS.md](AGENTS.md): the sources of truth for development work (queue, state, decisions, run evidence) and the checks a task must pass.

## Entry points

## Features and modules

## Data

## API and routes

## Jobs and integrations

## Configuration and build

## Tests
