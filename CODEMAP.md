# Dotfiles Code Map & Engineering Dictionary

<!-- codemap:profile dotfiles -->

> The development dictionary for `ongkipro/dotfiles`: every tracked page, what
> it is for, and who owns it. Reviewed: 2026-10-25. Review the hand-written
> notes twice a year; `codemap --check` enforces everything derivable. Every
> repository keeps this file as `CODEMAP.md` at its root (this one was
> `docs/DOTFILES_SITEMAP.md` until 2026-12-15).

**Use it.** Ask, don't scan: `codemap --find <terms>` ranks this page and the
indexes it federates ([project memory](config/ai/project-memory/MEMORY.md),
[Kelola memory](config/ai/project-memory-kelola/MEMORY.md),
[skills](skills/local/README.md)); add `--json` for agents. Otherwise start at
**Quick find**, then the numbered sections.

In dotfiles, try a joined skill name (`developmentkit`) or a surface and
job (`uiux dasbor admin`, `cek uiux keranjang`, `uiux papan ketik`). A
score of zero is a spelling suggestion for one dropped letter in a long
skill name, only when nothing matched. Project maps keep literal terms.

**Change it.** Link every new tracked file here as a list item: the link, a
colon, then what it is for, in the words its source uses. `--check` fails
on an unlinked member, an entry without a note, a stale inventory, or a broken
link.

**Contents:** [Quick find](#quick-find) ·
[1 Topology](#1-system-topology-overview) ·
[2 Index](#2-directory-index) ·
[3 AI kernel](#3-core-policy--ai-kernel-configai) ·
[4 Durable memory](#4-durable-memory-dictionary-configaimemory) ·
[5 Project memory](#5-project-memory-knowledge-base-configaiproject-memory) ·
[6 Skills](#6-owned-skills-directory-skillslocal) ·
[7 Commands](#7-executable-toolchain-dictionary-bin) ·
[8 Devices](#8-multi-device-hardware-registry-devices) ·
[9 Docs](#9-architecture--governance-docs-docs) ·
[10 Templates](#10-project-scaffolding-templates-configtemplates) ·
[11 Environment](#11-environment-and-bootstrap) ·
[12 Reliability](#12-reliability-recovery-and-limits)

---

## Quick find

Each line answers one question with the page that owns it.

- [Change a rule every AI CLI follows](config/ai/CORE.md): approval gates, language, code discipline, Git rules; edit here, never a rendered context.
- [Change behavior for one runtime only](config/ai/adapters/claude.md): runtime adapters (Claude here; Codex, agy, OMP, Pi beside it) rendered by `ai-memory-link`.
- [Why a memory file loaded, or make one load](config/ai/memory-router.json): trigger routing with byte and file budgets; test with [`ai-memory-route`](bin/ai-memory-route).
- [Find a project's reference card](config/ai/project-memory/MEMORY.md): the one index of project memory.
- [Find which skill owns a domain](skills/local/README.md): rendered domain map of owned skills (`skill-map`).
- [UI/UX](skills/local/development-kit/SKILL.md): choose the workflow, visual direction and browser evidence owners by surface and change size.
- [shadcn AI SDK chat](skills/local/shadcn-ui/SKILL.md): local scripted conversations with `@shadcn/helpers/ai-sdk`, `createChat` and `useChat`; not provider integration.
- [Volum-admin dashboard starter template](skills/local/admin-dashboard/SKILL.md): starting a new admin UI from `ongkipro/volum-admin` (volumadmin); use the admin visual contract, not demo auth or data.
- [Add, update, or expose a skill](skills/agents-bin/skill-update): symlinks `skills/local` into every runtime; check with [`skill-check`](skills/agents-bin/skill-check).
- [See what is queued or next](TASKS.md): the sole executable task queue and its contracts.
- [Find code with codemap](bin/codemap): `dotmap` is a search term, not another executable. Start with `codemap --find`, then verify callers in source.
- [Admin permissions](skills/local/admin-product-ux/SKILL.md): role changes (hak akses, izin pengguna); check actor, scope and recovery.
- [Application security](skills/local/application-security/SKILL.md): test the defensive contract (uji keamanan, scurity, hak akses, izin pengguna); verify allowed and denied outcomes.
- [Regression testing](skills/local/testing-engineering/SKILL.md): turn accepted security contracts into local fixtures and state assertions (uji keamanan, scurity).
- [Know the current state](STATUS.md): dotfiles status authority; memory never overrides it.
- [Start, scope, or finish a task run](docs/task-change-boundary.md): ledger boundary contract enforced by [`delivery-ledger`](bin/delivery-ledger).
- [Run an authorized objective to verified completion](docs/ai-deliver.md): [`ai-deliver`](bin/ai-deliver) works the accepted task graph unattended; the ledger still decides PASS.
- [Rate the risk of a diff](bin/diff-risk): R0 to R4 tiers that decide review depth.
- [Keep the owner's locked rules on every device](bin/ai-rule-lock): restore, check, or re-sign with the password.
- [Run every policy check before a commit](bin/ai-policy-lint): policy, routing, skills, memory, templates, and this map.
- [Install dotfiles on a new machine](install.sh): idempotent installer for Linux and WSL2 (laptop baru); on macOS use [`install-macos.sh`](install-macos.sh), never `install.sh`.
- [Sync dotfiles across devices](bin/dotsync): update this device or push changes (sinkron antar device); `dotsync pull`, `status`, `doctor`.
- [Use a stored secret or API key](bin/secrets-env): `list`, `get`, `run -- <cmd>` (simpan secret); never source the file.
- [Check this device's AI setup](bin/ai-doctor): links, tools, hooks, and environment health.
- [Record a verified lesson](bin/ai-learn): capture and promote reusable lessons; never unverified diagnosis.
- [Map a project's code so agents find before scanning](config/templates/CODEMAP.md): the `CODEMAP.md` table of contents; `codemap --find`, `--changed`, `--brief`, `--check` from the project root; `codemap --audit ~/Projects` shows which projects have one.
- [Start a new project with contracts](bin/project-init): scaffolds from [`config/templates/`](config/templates) without overwriting.
- [Decide where a PRD, plan, or ADR goes](config/ai/policies/planning-artifacts.md): planning-artifact policy; one document per purpose.
- [Ask another AI CLI for a second opinion](bin/ai-ask): one read-only lane to claude, codex, agy, pi, or omp.
- [Install or check AI CLI hooks](bin/ai-hooks-install): wires the canonical hooks in [`claude-hooks.json`](config/ai/claude-hooks.json) (Git, package, lint, memory, session).
- [Sync MCP servers across runtimes](bin/ai-mcp-sync): one global MCP list, checked per runtime.
- [Record tasks and IDR ledger entries](bin/dottask) (+ [`test`](bin/dottask-test)): sole write path for the dottask team app; guardrails in [`skills/local/dottask`](skills/local/dottask/SKILL.md).
- [Sync companion `dot*` repos (`dotads`, `dottask`, future `dotagent`)](bin/dot-eco) (+ [`registry`](config/dot-ecosystem.json)): manifest-driven companion repo sync, `dot-module.json` validation, command linking, and skill discovery.
- [Gate a production deploy](bin/production-gate): safety verification before anything live.
- [Understand learning, recall, and scheduled checks](docs/adaptive-ai-system.md): how verified lessons, recall, and offline jobs fit together.
- [Checkout flow](skills/local/storefront-ux/SKILL.md): cart, order handoff and recovery.
- [Git working tree](config/ai/CORE.md): checkout safety and approval boundaries before discarding changes.
- [Peta memori](bin/ai-memory-map): rebuild or verify the public knowledge graph; inspect [links](config/ai/MEMORY-MAP.md) on demand.
- [Memori usang](bin/ai-memory-lifecycle): review infrequently used notes; low use alone never authorizes deletion.
- [Sinkronisasi memori privat](docs/ai-memory-sync.md): dotmemory owner sync, stale-memory handling and per-project grants.
- [`_dotmemory.py`](bin/_dotmemory.py) (+ [`test`](bin/dotmemory-sync-test), [`legacy cache digests`](config/ai/legacy-recall.sha256)): private device registration, reviewed outbox, isolated Git publication, expiring read leases and time-limited `dot-eco memory audit` / cache cleanup.
- [Kamus pribadi](docs/adaptive-ai-system.md): private vocabulary, sources and conflicting meanings; definitions are not permissions.
- [Update this map](bin/codemap): renders the inventory, gates coverage, answers `--find`, `--owners`, `--changed`, and `--brief`, and audits project adoption (`--audit`); design sources in [map references](docs/research/system-map-references-2026-10-25.md) and [keeping it active](docs/research/codemap-auto-2026-12-16.md).

---

## 1. System Topology Overview

The `dotfiles` repository shares developer configuration, AI policy, owned skills, and verified tooling across Linux and macOS. Native adapters connect **Claude Code**, **Codex**, **Antigravity `agy`**, **OMP**, and **Pi**; each runtime keeps ownership of its execution and provider configuration.

```mermaid
graph TD
    Kernel["Shared Policy<br/><code>config/ai/CORE.md</code>"] --> Runtimes["AI CLI Runtimes<br/>Claude · Codex · Antigravity · OMP · Pi"]
    Kernel --> Memory["Durable Memory<br/><code>config/ai/memory/</code>"]
    Kernel --> ProjectMemory["Project Memory<br/><code>config/ai/project-memory/</code>"]
    Kernel --> Skills["Owned Skills Registry<br/><code>skills/local/</code>"]
    Kernel --> Bin["Executable Toolchain<br/><code>bin/</code>"]
    Kernel --> Ledger[".delivery/ & TASKS.md<br/>Autonomous State & Verification"]
    Kernel --> Devices["Device Profiles<br/><code>devices/</code>"]
    Ledger -->|"explicit lesson and PASS"| Learning["Verified Learning<br/><code>delivery-learning</code>"]
    Learning --> Candidates["Private Review Candidates<br/><code>ai-memory-harvest</code>"]
    Candidates --> Review["Reviewed Adoption"]
    Review --> Memory
    Review --> Skills
    Contracts["Selected Repository Contracts"] --> Recall["Curated Recall<br/><code>ai-recall</code>"]
    Ledger --> Recall
    Learning --> Recall
    Bin --> Schedule["Offline Checks<br/><code>ai-schedule</code>"]
    Schedule --> Reports["Private Job Summaries"]
```

---

### Architecture invariants

Rules that hold by absence; the code rarely states them.

- Memory never owns status, requirements, or decisions; repository contracts and checks do.
- Owned skills live only in `skills/local/`; runtimes see them through links.
- Rendered files (`config/ai/context/*`, `skills/local/README.md`, this page's inventory) are never edited by hand.
- `delivery-ledger` is the only writer of `.delivery/`; a run never resets, stashes, or commits.
- Each collection has one index; no second list of the same members exists.
- Recall and harvest are advisory: they cite and propose, never apply canonical changes.
- Each runtime keeps its own execution and provider configuration; the shared core only sets policy.
- Canonical hooks are wired for Claude Code, Codex, and Antigravity (`agy` — `git-guard`); Codex also requires trust of the exact definitions. OMP relies on policy text; Pi has tracked extensions instead (compaction model, code-map brief).

### Inventory

Counts and completeness are checked, not remembered: `bin/codemap --check`
runs in `ai-policy-lint`. Members are the worktree files Git can see (tracked or
new, not ignored), so a new file counts without staging: link it here, then run
`bin/codemap`.

<!-- codemap:inventory:start (rendered by codemap; do not edit) -->

| Collection | Path | Tracked | Completeness enforced by |
|---|---|---|---|
| Durable memory | [`config/ai/memory/`](config/ai/memory/) | 30 | linked from this page |
| Project memory | [`config/ai/project-memory/`](config/ai/project-memory/) | 52 | [`MEMORY.md`](config/ai/project-memory/MEMORY.md) |
| Kelola memory | [`config/ai/project-memory-kelola/`](config/ai/project-memory-kelola/) | 16 | [`MEMORY.md`](config/ai/project-memory-kelola/MEMORY.md) |
| Owned skills | [`skills/local/`](skills/local/) | 68 | [`README.md`](skills/local/README.md) |
| Commands | [`bin/`](bin/) | 73 | linked from this page |
| Command tests | [`bin/`](bin/) | 89 | linked from this page |
| Device profiles | [`devices/`](devices/) | 11 | linked from this page |
| Project templates | [`config/templates/`](config/templates/) | 11 | linked from this page |
| Top-level docs | [`docs/`](docs/) | 15 | linked from this page |
| AI control files | [`config/ai/`](config/ai/) | 45 | linked from this page |
| Runtime references | [`config/omp/`](config/omp/) | 16 | linked from this page |
| Skill commands | [`skills/agents-bin/`](skills/agents-bin/) | 7 | linked from this page |
| Skill tooling | [`skills/local/`](skills/local/) | 3 | linked from this page |
| Registry indexes | [`devices/`](devices/) | 1 | linked from this page |
| Command helpers | [`bin/`](bin/) | 7 | linked from this page |
| Research records | [`docs/research/`](docs/research/) | 9 | linked from this page |
| Environment and bootstrap | [`config/`](config/) | 46 | linked from this page |
| Device reports | [`docs/device-reports/`](docs/device-reports/) | 3 | count only |
| Archived task records | [`docs/archive/`](docs/archive/) | 78 | count only |

<!-- codemap:inventory:end -->

---

## 2. Directory Index

| Section | Directory / File | Description & Function | Target Audience / Consumer |
|---|---|---|---|
| **Core Kernel** | [`config/ai/CORE.md`](config/ai/CORE.md) | Canonical cross-CLI operating rules, approval gates, coding standards. | All AI CLIs & Developers |
| **CLI Adapters** | [`config/ai/adapters/`](config/ai/adapters) | Runtime-specific context adapters (`claude`, `codex`, `antigravity`, `omp`, `pi`). | AI CLI Runtimes |
| **Durable Memory** | [`config/ai/memory/`](config/ai/memory) | Cross-session, durable operational facts. | `ai-memory-access`, AI sessions |
| **Project Memory** | [`config/ai/project-memory/`](config/ai/project-memory) | Project reference documents indexed by [`MEMORY.md`](config/ai/project-memory/MEMORY.md); a file count is not a count of client systems. | On-demand context retrieval |
| **Kelola Memory** | [`config/ai/project-memory-kelola/`](config/ai/project-memory-kelola) | Specialized knowledge pack for Kelola HRIS infrastructure. | Kelola deployment & maintenance |
| **Skills Registry** | [`skills/local/`](skills/local) | Owned skills categorized into engineering domains; domain map in [`skills/local/README.md`](skills/local/README.md). | AI CLI tool calling & workflows |
| **Skill Management**| [`skills/agents-bin/`](skills/agents-bin) | CLI tools for managing, checking, updating, and removing skills. | Developers & AI toolchain |
| **Executable CLI**  | [`bin/`](bin) | Bash, Python, and Node.js commands, tests, and helpers for verification and automation. | Terminal workflow & CI |
| **Runtime References** | [`config/omp/`](config/omp), [`config/pi/`](config/pi) | OMP references are never installed automatically. Pi settings, model template, and extension may be seeded by the explicit `DOTFILES_SETUP_PI=1` installer option. | OMP and Pi runtimes |
| **Device Registry** | [`devices/`](devices) | Hardware manifests, OS specs, and per-machine configurations. | `dotsync`, `device-register` |
| **Project Templates** | [`config/templates/`](config/templates) | Contract scaffold for new projects (`PRD`, `TASKS`, `ARCHITECTURE`, `CODEMAP`, etc.). | `project-init` |
| **System Docs**     | [`docs/`](docs) | Architecture blueprints, security policies, install SOPs, audit logs. | Architecture & Governance |
| **Delivery Engine** | [`.delivery/`](.delivery) | Run ledger, verification checkpoints, task boundary states. | `delivery-ledger` |
| **Active Tasks**    | [`TASKS.md`](TASKS.md) | Single executable task queue for dotfiles evolution. | All contributors & AI agents |
| **User Environment**| [`home/`](home), [`config/`](config) | Shell, terminal, editor, Git, and toolchain settings (section 11). | Terminal-first developer setup |
| **CI** | [`.github/workflows/`](.github/workflows) | Core runtime and spec-suite checks: Ubuntu on pushes and pull requests that match the path filters; macOS weekly and on demand. | Path-filtered pushes and PRs, weekly schedule |

---

## 3. Core Policy & AI Kernel (`config/ai/`)

Central repository for AI behavior, context distribution, and safety guards.

### 3.1 Policy & Context Files
- [`config/ai/CORE.md`](config/ai/CORE.md) *(formerly `AGENTS.md`)*:
  **Function:** Canonical system prompt & operating contract for all AI models.
  **Features:** Operating profile (Gus Ongki), language rules (Indonesian conversation, English code/docs), approval gates (secrets, destructive actions, production deploys), lazy senior dev ladder, delivery ledger constraints.
- [`config/ai/README.md`](config/ai/README.md):
  **Function:** Overview of the shared AI context architecture and memory link paths.
- [`config/ai/locked-rules.json`](config/ai/locked-rules.json):
  **Function:** Owner-locked rules (address "Gus Ongki", `dotads` and `dotuiux` names) with their password signature; restored by `ai-memory-link`.
- [`config/ai/memory-router.json`](config/ai/memory-router.json):
  **Function:** Prompt/path-trigger mapping with file and byte budgets (`maxFiles: 3`, `maxBytes: 12000`).
- [`config/ai/memory-hygiene.json`](config/ai/memory-hygiene.json):
  **Function:** Memory budget, scope, privacy-marker, stale-claim, authority, and duplicate/conflict rules; link and secret checks have separate owners.
- [`config/ai/MEMORY-MAP.md`](config/ai/MEMORY-MAP.md): Generated graph index of tracked memory nodes, summaries, links, backlinks, hubs, and superseded entries; rendered by `ai-memory-map`.
- [`config/ai/claude-hooks.json`](config/ai/claude-hooks.json):
  **Function:** Canonical Claude Code hook declarations, adapted by `ai-hooks-install` for Codex, and for Antigravity (`agy`, `git-guard` only): `PreToolUse` git-guard and pkg-guard, `PostToolUse` post-edit-lint, `UserPromptSubmit` memory-usage, and `SessionStart` session-restore (compact, resume) and codemap-brief (startup, clear).
- [`config/ai/claude-home-memory/MEMORY.md`](config/ai/claude-home-memory/MEMORY.md):
  **Function:** Read-only bootstrap for Claude sessions started at `$HOME` to prevent accidental auto-memory clutter in dotfiles.

- [`config/ai/AGENTS.md`](config/ai/AGENTS.md): Symlink to `CORE.md` kept for tools that look for the old name.
- [`config/ai/mcp-servers.json`](config/ai/mcp-servers.json): The one global MCP server list that `ai-mcp-sync` writes into each runtime.
- [`config/ai/runtime-commands.txt`](config/ai/runtime-commands.txt): Canonical commands every installer links into `~/.local/bin`, one per line.
- [`config/ai/policies/planning-artifacts.md`](config/ai/policies/planning-artifacts.md): Where PRD, PLAN, TASKS, ADR, and spec-suite documents live; never a rival beside an existing one.

- **Rendered runtime contexts (never edit):** [`claude.md`](config/ai/context/claude.md), [`codex.md`](config/ai/context/codex.md), [`antigravity.md`](config/ai/context/antigravity.md), [`omp.md`](config/ai/context/omp.md), [`pi.md`](config/ai/context/pi.md): `ai-memory-link` renders CORE plus each adapter here; edit the sources instead.

### 3.2 AI Runtimes Adapters (`config/ai/adapters/`)
- [`config/ai/adapters/antigravity.md`](config/ai/adapters/antigravity.md): Adapter for Antigravity (`agy`).
- [`config/ai/adapters/claude.md`](config/ai/adapters/claude.md): Adapter for Claude Code (`~/.claude/CLAUDE.md`).
- [`config/ai/adapters/codex.md`](config/ai/adapters/codex.md): Adapter for OpenAI Codex CLI (`~/.codex/AGENTS.md`).
- [`config/ai/adapters/omp.md`](config/ai/adapters/omp.md): Adapter for OMP user context (`~/.omp/agent/AGENTS.md`).
- [`config/ai/adapters/pi.md`](config/ai/adapters/pi.md): Adapter for Pi CLI via `pi()` shell wrapper.

### 3.3 Security & Telemetry Hooks (`config/ai/hooks/`)
- [`config/ai/hooks/git-guard.sh`](config/ai/hooks/git-guard.sh):
  **Function:** Inspects recognized shell Git invocations. Denies force flags, `--amend`, and AI-attribution commit trailers (`Co-Authored-By`, `Generated-By`, `AI-Assisted-By`, `Assisted-By`); requests approval for forced refspecs, remote deletion, `git reset --hard`, `git clean -f`, `git stash drop/clear`, and `git add -A/.` from `HOME` (Codex converts asks to denials). Interpreter wrappers and aliases remain outside its parser coverage.
- [`config/ai/hooks/memory-usage.sh`](config/ai/hooks/memory-usage.sh):
  **Function:** `UserPromptSubmit` hook that records selected memory paths and byte sizes without logging prompts. Selection does not prove a model opened or benefited from a file.

---
- [`config/ai/hooks/git-guard.test.sh`](config/ai/hooks/git-guard.test.sh): Regression check for `git-guard.sh`; run after touching the guard.
- [`config/ai/hooks/pkg-guard.sh`](config/ai/hooks/pkg-guard.sh): `PreToolUse(Bash)` anti-slopsquatting hook; verifies explicit npm/PyPI package installs against the registry (denies 404 hallucinated names, asks on packages <7d old) while fast-pathing non-install commands in <2ms.
- [`config/ai/hooks/pkg-guard.test.sh`](config/ai/hooks/pkg-guard.test.sh): Offline localhost-mock regression test for `pkg-guard.sh` across Claude, Codex, and Antigravity payload shapes.
- [`config/ai/hooks/post-edit-lint.sh`](config/ai/hooks/post-edit-lint.sh): `PostToolUse(Edit|Write)` fast single-file deterministic linter (JSON syntax, `ruff` for Python, `shellcheck` for shell, `actionlint`+`zizmor` for GitHub workflows); read-only, capped, fails open.
- [`config/ai/hooks/post-edit-lint.test.sh`](config/ai/hooks/post-edit-lint.test.sh): Offline regression test for `post-edit-lint.sh`.
- [`config/ai/hooks/session-restore.sh`](config/ai/hooks/session-restore.sh): Injects a bounded repository-state brief after compact/resume; `STATUS.md`, `TASKS.md`, and delivery evidence must be rechecked.
- [`config/ai/hooks/session-restore.test.sh`](config/ai/hooks/session-restore.test.sh): Sandboxed regression check for the session-restore hook.
- [`config/ai/hooks/codemap-brief.sh`](config/ai/hooks/codemap-brief.sh): On a fresh or cleared session in a repository with a `CODEMAP.md`, injects `codemap --brief` (find code first, Quick find, check status, changes since HEAD); silent without a map or at `$HOME`, capped, fails open.
- [`config/ai/hooks/codemap-brief.test.sh`](config/ai/hooks/codemap-brief.test.sh): Sandboxed regression check for the codemap-brief hook, including failing, missing, and hanging `codemap`.

### 3.4 Evaluation Fixtures (`config/ai/evals/`)

- [Cross-repository navigation benchmark](config/ai/evals/navigation-benchmark.py): compare explicit dotfiles, dotads and Volum source ownership queries, not live account data.
- **Local chat browser fixture:** [instructions](config/ai/evals/chat/README.md), [runner](config/ai/evals/chat/browser.mjs), [demo](config/ai/evals/chat/demo.jsx), [packages](config/ai/evals/chat/package.json), [lock](config/ai/evals/chat/package-lock.json): synthetic SDK streaming, stop, error and retry without a live provider.
- [`workflow-scenarios.json`](config/ai/evals/workflow-scenarios.json): Decision-eval scenarios graded by `ai-workflow-eval`.
- **Local execution fixture:** [`README.md`](config/ai/evals/execution/README.md), [`app.py`](config/ai/evals/execution/app.py), [`index.html`](config/ai/evals/execution/index.html), [`browser.mjs`](config/ai/evals/execution/browser.mjs): synthetic loopback app an agent repairs during execution evals; fake sessions, never production auth.

### 3.5 Runtime References (`config/omp/`, `config/pi/`)
OMP runs upstream-native; installers link none of these files.
- [`config/omp/README.md`](config/omp/README.md): How OMP uses its own config, what dotfiles still provides, and how to repair drift.
- [`config/omp/config.yml`](config/omp/config.yml): Empty reference (OMP runs on upstream defaults; no override), used only when passed with `omp --config`.
- [`9router-compat.yml`](config/omp/9router-compat.yml): Secret-free `modelOverrides` reference for Claude models behind 9router (chat-compatible transport, reasoning efforts); never installed or auto-loaded.
- **OMP records:** [`STATUS.md`](config/omp/STATUS.md), [`BUILD-LOG.md`](config/omp/BUILD-LOG.md), [`GOAL-ORCHESTRATION.md`](config/omp/GOAL-ORCHESTRATION.md): integration status, build log, and the on-demand goal-orchestration playbook.
- [`config/pi/README.md`](config/pi/README.md): Optional Pi setup; Pi is a standalone fallback CLI, not an OMP prerequisite.
- **Pi files:** [`settings.json`](config/pi/settings.json), [`models.template.json`](config/pi/models.template.json), [`pi-fff.json`](config/pi/pi-fff.json), [`pi-lsp.json`](config/pi/pi-lsp.json): the shared Pi stack (package set and version pins, `reviewer`/`oracle` subagent overrides, prompt directory, model cycling list, rewind retention) that `pi-9router-restore` applies on every device after each `dotsync` pull, the machine-local model template, the FFF opt-out of `$HOME` indexing, and the `pi-lsp` language-server routes.
- **Pi prompt templates:** [`prompts/review.md`](config/pi/prompts/review.md): `/review`, a cross-family `ai-ask review` dispatch (AGY Neon or Claude Sonnet) loaded through `prompts` in `settings.json`.
- [Pi todo progress](config/pi/extensions/todo-progress.ts): session totals, scoped duplicate hints, project and milestone breakdown, dependency and linked job state. Tested by [pi-extensions-test](bin/pi-extensions-test).
- **Pi extensions:** [`extensions/agy-compaction.ts`](config/pi/extensions/agy-compaction.ts): routes Pi's compaction summary to an Antigravity model (`PI_COMPACT_MODEL`, `off` disables) and falls back to Pi's default compaction on any failure. [`extensions/codemap-brief.ts`](config/pi/extensions/codemap-brief.ts): gives a session's first run in a repository with a `CODEMAP.md` the `codemap --brief` as a `codemap` prompt section, once per session; tested by [`pi-extensions-test`](bin/pi-extensions-test) without starting Pi. [`extensions/google-ai-ultra-usage.ts`](config/pi/extensions/google-ai-ultra-usage.ts): `/google-ai-ultra.usage`, checks the Google AI Ultra monthly allowance (`v1alpha:getUsagePerUserQuota`) via Pi's own Bearer auth header without DPoP or redirects, separate from `/antigravity.usage`; tested offline by [`pi-extensions-test`](bin/pi-extensions-test).

## 4. Durable Memory Dictionary (`config/ai/memory/`)

Cross-project durable facts loaded selectively on demand by `ai-memory-access`.

| Page / File | Purpose & Main Knowledge Content |
|---|---|
| [`identity.md`](config/ai/memory/identity.md) | Signed form of address and the boundary for personal bios. |
| [`preferences.md`](config/ai/memory/preferences.md) | Terminal-first preferences: Helix (`hx`), Bash, Mise, lazygit, formatting, diff conventions. |
| [`goals.md`](config/ai/memory/goals.md) | How to check current objectives without inferring personal goals. |
| [`business.md`](config/ai/memory/business.md) | Business evaluation criteria, not private strategy. |
| [`development.md`](config/ai/memory/development.md) | House stack (Postgres + Drizzle + Better Auth, Astro, Next.js, Cloudflare Workers), lazy developer guidelines. |
| [`parallel-terminals.md`](config/ai/memory/parallel-terminals.md) | Shared-machine heavy jobs: `heavy-run`, `ai-testdb`, `dev-freeze`, `ai-capacity` (split from `development.md`, TASK-207). |
| [`development-lessons.md`](config/ai/memory/development-lessons.md) | Astro and Node test-harness lessons promoted via `ai-learn`. |
| [`ui-design-invariants.md`](config/ai/memory/ui-design-invariants.md) | Owner web UI & design invariants (solid star ratings, Zero AI-Slop, shape language, CTA & tag rules, inline Lucide SVG), split from `preferences.md`. |
| [`ui-lessons.md`](config/ai/memory/ui-lessons.md) | CSS, component geometry and font lessons, selected within retrieval budgets. |
| [`ui-interaction-lessons.md`](config/ai/memory/ui-interaction-lessons.md) | Interactive hover, active, focus-visible, menu, and forced-colors UI invariants. |
| [`communication.md`](config/ai/memory/communication.md) | Owner-confirmed two-way communication and localization preferences. |
| [`cloudflare-lessons.md`](config/ai/memory/cloudflare-lessons.md) | Workers, D1, KV and caching lessons split from `development-lessons.md`. |
| [`ops-lessons.md`](config/ai/memory/ops-lessons.md) | Coolify, Postgres, PostgREST, Better Auth and mise lessons promoted via `ai-learn`. |
| [`workflow.md`](config/ai/memory/workflow.md) | Pre-dev staging contract (`~/Documents/work/prd/<slug>/` -> `~/Projects/<slug>/`), delivery ledger lifecycle. |
| [`decisions.md`](config/ai/memory/decisions.md) | Advisory cross-project decisions, preferences, and working assumptions; each project's repository owns its technical decision records. |
| [`skills.md`](config/ai/memory/skills.md) | Capability ownership, skill discovery and technical calibration. |
| [`meta-ads.md`](config/ai/memory/meta-ads.md) | On-demand Meta Ads knowledge map: algorithm sources, campaign decisions, Indonesia priors, ROAS economics and reviewed private-to-shared learning. |
| [`meta-ads-lessons.md`](config/ai/memory/meta-ads-lessons.md) | Reviewed Meta Ads lessons split from `meta-ads.md` to stay routable: CPAS purchase columns and creative swap, website-conversion liquidity and scaling, CPAS hybrid `1-1-2`. |
| [`shopify.md`](config/ai/memory/shopify.md) | Shopify standards: Dawn baseline, Storefront API, Hydrogen, no CTA in descriptions, brand-generic SEO. |
| [`environment.md`](config/ai/memory/environment.md) | Hardware & software toolchains, installed packages, mise plugins, cross-platform parity. |
| [`environment-ai-runtimes.md`](config/ai/memory/environment-ai-runtimes.md) | OMP, optional Pi, 9Router, and Antigravity: availability, credential boundary, and the official install method. |
| [`environment-devices-git.md`](config/ai/memory/environment-devices-git.md) | Device registry conventions and shared Git identity. |
| [`parallel-research.md`](config/ai/memory/parallel-research.md) | Parallel research agents, source order, polite scraping defaults (proposal) and browser concurrency. |
| [`projects.md`](config/ai/memory/projects.md) | Checkout and folder conventions under `~/Projects/`. |
| [`projects-platforms.md`](config/ai/memory/projects-platforms.md) | How to verify platform and installation boundaries. |
| [`projects-sites.md`](config/ai/memory/projects-sites.md) | How to verify website repository and domain ownership. |
| [`long-task-system.md`](config/ai/memory/long-task-system.md) | Architecture for multi-hour autonomous tasks, state persistence, error boundaries. |
| [`long-task-efficiency.md`](config/ai/memory/long-task-efficiency.md) | Token economics, context pruning, prompt compaction strategies. |
| [`long-task-security.md`](config/ai/memory/long-task-security.md) | Security constraints during autonomous runs, preventing file creep and accidental leaks. |
| [`long-task-debugging.md`](config/ai/memory/long-task-debugging.md) | Investigation playbooks, isolated reproduction techniques, root cause analysis. |

---

## 5. Project Memory Knowledge Base (`config/ai/project-memory/`)

Project-specific references and platform gotchas; [`MEMORY.md`](config/ai/project-memory/MEMORY.md) is the complete index and the sections below are curated highlights.

### 5.1 Project & Business Reference Cards
- [`MEMORY.md`](config/ai/project-memory/MEMORY.md): The central index for all project memories.
- **TokoΦ (Commerce SaaS):** [`tokophi.md`](config/ai/project-memory/tokophi.md), [`tokophi-dev-gotchas.md`](config/ai/project-memory/tokophi-dev-gotchas.md).
- **Logistics & Payment Integrations:** [`kiriminaja-integration.md`](config/ai/project-memory/kiriminaja-integration.md), [`autolaris-payment-integration.md`](config/ai/project-memory/autolaris-payment-integration.md), [`mengantar-documentation.md`](config/ai/project-memory/mengantar-documentation.md), [`formalinads-malaysia-gateway.md`](config/ai/project-memory/formalinads-malaysia-gateway.md).
- **Shopify & Storefronts:** [`pixsgo-shopify-store.md`](config/ai/project-memory/pixsgo-shopify-store.md), [`pixsgo-rebrand-play-and-go.md`](config/ai/project-memory/pixsgo-rebrand-play-and-go.md), [`pixsgo-categories-from-producttype.md`](config/ai/project-memory/pixsgo-categories-from-producttype.md), [`pixsgo-layout-width.md`](config/ai/project-memory/pixsgo-layout-width.md), [`petcue-shopify-site.md`](config/ai/project-memory/petcue-shopify-site.md), [`petcue-dawn-rebuild.md`](config/ai/project-memory/petcue-dawn-rebuild.md), [`mystore10-furniture-shopify.md`](config/ai/project-memory/mystore10-furniture-shopify.md), [`revenleather-shopify-hk-payments.md`](config/ai/project-memory/revenleather-shopify-hk-payments.md), [`revenleather-catalog-data.md`](config/ai/project-memory/revenleather-catalog-data.md).
- **Client & Marketing Sites:** [`dealerhinoofficial.md`](config/ai/project-memory/dealerhinoofficial.md), [`dealertrukhino.md`](config/ai/project-memory/dealertrukhino.md), [`aussie-sawit-malaysia.md`](config/ai/project-memory/aussie-sawit-malaysia.md), [`petanisejahtera.md`](config/ai/project-memory/petanisejahtera.md), [`rtqalhadi-project.md`](config/ai/project-memory/rtqalhadi-project.md), [`ongki-pro-site.md`](config/ai/project-memory/ongki-pro-site.md), [`kamus-almanak.md`](config/ai/project-memory/kamus-almanak.md), [`formalin.md`](config/ai/project-memory/formalin.md).

### 5.2 Engineering Rules & Tooling Gotchas
- [`additive-commits-no-history-rewrite.md`](config/ai/project-memory/additive-commits-no-history-rewrite.md): Prohibition on force-pushes and history mutation.
- [`worktrunk-worktree-tooling.md`](config/ai/project-memory/worktrunk-worktree-tooling.md): Configuration for `worktrunk` (`wt`).
- [`playwright-browser-setup.md`](config/ai/project-memory/playwright-browser-setup.md): Playwright & headless browser testing guidelines.
- [`cloudflare-pages-direct-upload-lock.md`](config/ai/project-memory/cloudflare-pages-direct-upload-lock.md): Direct Upload vs Git integration rules.
- [`coolify-vps-dev.md`](config/ai/project-memory/coolify-vps-dev.md): Self-hosted Coolify VPS rules, SSH keys, password recovery.
- [`antigravity-cli-agy.md`](config/ai/project-memory/antigravity-cli-agy.md): Rules for `agy` binary and avoiding `@google/gemini-cli`.

### 5.3 Specialized Pack: Kelola HRIS (`config/ai/project-memory-kelola/`)
Advisory references and lessons for Kelola (`kelolatim.com`); the Kelola repository owns deployment truth:
- [`MEMORY.md`](config/ai/project-memory-kelola/MEMORY.md): Index of Kelola operational files.
- [`reference_deploy.md`](config/ai/project-memory-kelola/reference_deploy.md): Deployment boundary; live topology and recovery commands belong to the Kelola repository.
- [`feedback_deploy_collision.md`](config/ai/project-memory-kelola/feedback_deploy_collision.md), [`feedback_deploy_nginx_patch.md`](config/ai/project-memory-kelola/feedback_deploy_nginx_patch.md), [`reference_tatacuan_api.md`](config/ai/project-memory-kelola/reference_tatacuan_api.md), [`reference_telegram_bot_pool.md`](config/ai/project-memory-kelola/reference_telegram_bot_pool.md): deploy collision and nginx patch lessons, plus Tatacuan API and Telegram bot pool references.

---

## 6. Owned Skills Directory (`skills/local/`)

Owned capabilities are grouped by domain; `skills/local/README.md` is auto-rendered by `bin/skill-map`. Every runtime accesses these skills via symlinks. [`.size-debt`](skills/local/.size-debt): per-skill `SKILL.md` byte ceilings above the default, enforced by `skill-check`; entries may only shrink.

[`skills/local/README.md`](skills/local/README.md) is the one index of owned
skills: rendered by `bin/skill-map` from each `SKILL.md` description, grouped by
domain, with the siblings each skill routes to. This page links that index
rather than restating it; a hand-written copy here drifted from the skills it
described (`docs/research/skill-index-review-2026-12-15.md`).
`codemap --find` reads the index directly.

- [`copywriting/references/meta-ads.md`](skills/local/copywriting/references/meta-ads.md): Meta ad text house rules — soft CTA, no link/LP/price, ID vs MY locale, Flexible Format/DCO combination safety.

---

## 7. Executable Toolchain Dictionary (`bin/`)

Commands, their tests, and helpers; counts live in the Inventory block and describe repository inventory, not installed software or device readiness.

### 7.1 AI, Policy & Memory Management
- [`ai-doctor`](bin/ai-doctor) (+ [`test`](bin/ai-doctor-test)): Read-only health report for AI runtime wiring: links, tools, hooks, environment; never repairs or installs.
- [`ai-policy-lint`](bin/ai-policy-lint) (+ [`test`](bin/ai-policy-lint-test)): Structural lint of the tracked AI control plane: workflows, routing, agent frontmatter, skills, memory, templates, and this map.
- [`ai-rule-lock`](bin/ai-rule-lock) (+ [`test`](bin/ai-rule-lock-test)): Checks, restores, signs and verifies the owner-locked rules in `config/ai/locked-rules.json`; a rule change needs the owner's password.
- [`ai-learn`](bin/ai-learn) (+ [`test`](bin/ai-learn-test)): Captures, lists, digests, and promotes reviewed lesson candidates; never ingests session logs.
- [`delivery-learning`](bin/delivery-learning) (+ [`test`](bin/delivery-learning-test)): Stages explicit reusable lessons, finalizes verified PASS signals, and supports idempotent candidate retry.
- [`ai-memory-harvest`](bin/ai-memory-harvest) (+ [`test`](bin/ai-memory-harvest-test)): Publishes verified lesson signals as private review candidates in the lesson inbox; never applies canonical changes.
- [`ai-recall`](bin/ai-recall) (+ [`test`](bin/ai-recall-test)): Searches selected contracts, verified evidence, public memory (`--memory`), the private notebook and its device notes (`--private`) or a named notes folder (`--notes`) with SQLite FTS5; returns advisory citations and labels partial matches.
- [`ai-schedule`](bin/ai-schedule) (+ [`test`](bin/ai-schedule-test)): Manages explicit offline `repo-status` and `dotads-validate` jobs, foreground ticks/loop, private history, and isolated failures; no service or real job is installed automatically.
- [`ai-memory-access`](bin/ai-memory-access) (+ [`test`](bin/ai-memory-access-test)): Routes a request to the smallest relevant memory files and records privacy-minimal usage telemetry.
- [`ai-memory-check`](bin/ai-memory-check) (+ [`test`](bin/ai-memory-check-test)): Verifies Markdown links in canonical memory by default, explicit paths, or the repository with `--all`.
- [`ai-memory-hygiene`](bin/ai-memory-hygiene) (+ [`test`](bin/ai-memory-hygiene-test)): Checks memory budgets, scope, privacy markers, volatile or stale claims, authority conflicts, and duplicate/conflicting content. Routing coverage belongs to `ai-policy-lint`; secret scanning to `security-check`.
- [`ai-memory-lifecycle`](bin/ai-memory-lifecycle) (+ [`test`](bin/ai-memory-lifecycle-test)): Analyzes memory access logs to recommend file retention or pruning.
- [`ai-memory-link`](bin/ai-memory-link) (+ [`test`](bin/ai-memory-link-test)): Renders and links native contexts; reconciles manifest command links and prunes only dangling repository-owned links, removes managed duplicate/shadow instruction links, warns on unmanaged shadows, and handles the first upgrade from older sync code.
- [`ai-memory-map`](bin/ai-memory-map) (+ [`test`](bin/ai-memory-map-test)): Generates and checks `config/ai/MEMORY-MAP.md` with deterministic link, backlink, hub, and supersede summaries (`--check`, `--stdout`, `--json`).
- [`ai-memory-mcp`](bin/ai-memory-mcp) (+ [`test`](bin/ai-memory-mcp-test)): Read-only MCP stdio server exposing `memory_route` and `memory_recall` across all MCP-capable AI CLIs.
- [`ai-memory-route`](bin/ai-memory-route) (+ [`test`](bin/ai-memory-route-test)): Selects scoped memory references using prompt/path triggers and file/byte budgets; resolves `Supersedes` links and returns bounded 1-hop `related` pointers within project isolation.
- [`ai-skill-evolution`](bin/ai-skill-evolution) (+ [`test`](bin/ai-skill-evolution-test)): Reports advisory recurring-pattern candidates for skill improvement; it does not promote or rewrite skills automatically.
- [`ai-hooks-install`](bin/ai-hooks-install) (+ [`test`](bin/ai-hooks-install-test)): Installs and checks canonical Claude Code and Codex hooks, plus the `git-guard` hook for Antigravity (`agy`); native Codex trust remains an interactive runtime step.
- [`ai-mcp-sync`](bin/ai-mcp-sync) (+ [`test`](bin/ai-mcp-sync-test)): Synchronizes and checks global MCP servers across AI CLI runtimes.
- [`ai-ask`](bin/ai-ask) (+ [`test`](bin/ai-ask-test)): Hands one lane of work to another AI CLI, read-only by default. [Neon PNG transport](bin/_ai-ask-png.py): `ai-ask review claude --cwd DIR --png-manifest --attach MANIFEST -- BRIEF` for approved synthetic screenshots only. Use 1–8 SHA-256 rows relative to DIR, 2 MiB per PNG, no secrets. Isolated plan-mode ACP, no tool calls, no fallback. Text reviews are unchanged.
- [`ai-health-daily`](bin/ai-health-daily) (+ [`test`](bin/ai-health-daily-test)): Daily read-only health report for this device, built from existing checks.
- [`ai-workflow-eval`](bin/ai-workflow-eval) (+ [`test`](bin/ai-workflow-eval-test)): Portable decision evals with guidance-read labels, plus an explicit local execution fixture; never certifies model reliability.

### 7.2 Delivery Ledger, Safety Gates & Testing
- [`delivery-ledger`](bin/delivery-ledger) (+ [`test`](bin/delivery-ledger-test)): Repository-local run evidence and resume ledger: boundaries, verification, review, and finish; strict-lane review gating triggers on protected surfaces or `R3`/`R4` effective risk (routine verified expansions, accepted dirty overlaps, and `R1`→`R2` escalations record without forcing review); `start` names the code map on stderr when the repository keeps one; `STATUS.md` stays the state authority.
- [`project-check`](bin/project-check) (+ [`test`](bin/project-check-test)): Discovers and runs a repository's own checks: exit 0 verified, 1 failed, 2 unverified; `--changed`, `--full`, `--ui` modes.
- [`diff-risk`](bin/diff-risk) (+ [`test`](bin/diff-risk-test)): Classifies code diffs into fast lane (`R0`–`R2`) vs strict lane (`R3`–`R4`), capping size at `R2`, exempting prose docs-only changes from `R3+`, and locking auth, payments, migrations, secrets, CI/deploy, guard hooks, data-loss device ops, and control-plane files at `R3+`.
- [`mutation-sweep`](bin/mutation-sweep) (+ [`test`](bin/mutation-sweep-test)): Stubs each `bin/<name>` that has a test and reports any test that still passes with its subject gone.
- [`project-init`](bin/project-init) (+ [`test`](bin/project-init-test)): Initializes new projects with standard engineering contracts without overwriting, including a `CODEMAP.md` whose inventory it renders in a Git worktree.
- [`production-gate`](bin/production-gate) (+ [`test`](bin/production-gate-test)): Enforces safety verification before production deployments.
- [`release-check`](bin/release-check) (+ [`test`](bin/release-check-test)): Post-deploy verification: every probe in `OBSERVABILITY.md` must succeed for the state in `STATUS.md`.
- [`release-manifest`](bin/release-manifest) (+ [`test`](bin/release-manifest-test)): Validates the repository-local `RELEASE.md` (exit 0 valid, 1 invalid, 2 missing evidence).
- [`rollback-check`](bin/rollback-check) (+ [`test`](bin/rollback-check-test)): Verifies safety of rollbacks and rollback scripts.
- [`migration-risk`](bin/migration-risk) (+ [`test`](bin/migration-risk-test)): Audits database migration scripts for destructive operations.
- [`resume-brief`](bin/resume-brief) (+ [`test`](bin/resume-brief-test)): Answers "where am I?" from repository state alone when resuming work, including the code map's check status and what the work since HEAD asks of it when the repository keeps a `CODEMAP.md`; `--json` gives the same task states to programs.
- [`ai-deliver`](bin/ai-deliver) (+ [`test`](bin/ai-deliver-test)): Persistent objective supervisor: runs bound tasks through one worker at a time, retries, recovers crashed or timed-out workers, and completes only on ledger PASS plus integration.
- [`delivery-benchmark`](bin/delivery-benchmark) (+ [`test`](bin/delivery-benchmark-test)): Evidence-driven delivery telemetry and advisory routing comparisons.
- [`delivery-skill-usage`](bin/delivery-skill-usage) (+ [`test`](bin/delivery-skill-usage-test)): Immutable skill-attribution evidence for finished delivery runs.
- [`inspect-project`](bin/inspect-project) (+ [`test`](bin/inspect-project-test)): Read-only snapshot of the current directory: Git state, project files, and toolchain.
- [`codemap`](bin/codemap) (+ [`test`](bin/codemap-test)): Renders this page's inventory and fails lint on unlinked collection members, unindexed project memory or skills, or broken links; `--find` also searches this installation's companion skills; `--changed [BASE]` lists, once per changed path and without ledger evidence, the most specific entry to re-read and the members to add after a task; `--brief [BASE]` prints a capped orientation (entries, Quick find, check status, changes) for a session or task start; `--audit DIR...` reports which repositories have a missing, failing, or current map; `--root <project>` runs render, `--check`, `--find`, `--changed`, and `--brief` on that project's `CODEMAP.md` (no companion lookup). Inside a Git repository without a map it stops (not adopted) instead of reading this one.
- [`system-map`](bin/system-map): compatibility alias of `codemap` (a symlink). Delete it only when every device page (`devices/*.md` except `README.md`) has a `Dotfiles` row whose commit descends from the rename (`git merge-base --is-ancestor cdec077b <sha>` passes) and a `command codemap` row marked ok; a missing row, `bukan repo Git`, or an unknown commit keeps it.
- [`focus`](bin/focus), [`focus-test`](bin/focus-test): Session-scoped local claims, explicit references, and isolated boundary regression checks.
- [`ai-testdb`](bin/ai-testdb), [`ai-testdb-test`](bin/ai-testdb-test) (+ [`lifecycle test`](bin/_ai-testdb-lifecycle-test.py)): Shared RAM-backed throwaway Postgres test database for test suites: template clones per run, durability off, dropped afterwards.
- [`ai-capacity`](bin/ai-capacity), [`ai-capacity-test`](bin/ai-capacity-test) (+ [`RAM sweep`](bin/_ai-capacity-sweep-test.py)): Per-device plan for AI terminals, subagents and heavy jobs from RAM/CPU; status estimates terminals by TTY and flags WebKit bursts; `apply` writes device-local limits (heavy slots, heavy-slice memory cap, pi-subagents concurrency).
- [`dev-freeze`](bin/dev-freeze), [`dev-freeze-test`](bin/dev-freeze-test): Read-only snapshot of every project (all-ref bundles, uncommitted patches, untracked files, worktrees, RESUME.md) before maintenance or a pause.
- [`heavy-run`](bin/heavy-run), [`heavy-run-test`](bin/heavy-run-test): Machine-wide queue for heavy work across AI terminals: pool slots, per-repo concurrency caps (`--repo`, `--repo-slots`, `AI_HEAVY_REPO_SLOTS[_<REPO>]`, shared across linked worktrees via git common dir), named exclusive locks (kernel flock, no stale locks), `--browser` serialization and Playwright worker bounds, `--status`, timeouts, a low-CPU-weight systemd user scope when a user manager is running (unscoped in containers and CI), and isolated regression checks.
- [`ci-local`](bin/ci-local), [`ci-local-test`](bin/ci-local-test): Run a repository's own push/pull_request GitHub Actions workflows locally with `act` in Docker against an exact commit (temporary local clone) on a runner-like derived image (iproute2, PyYAML, pinned Playwright Chromium; tagged by a hash of its recipe), running one job at a time and, where its literal values allow, a single-job matrix once per value (act's setup-time action clones race otherwise), with the image setting `UI_CDP_NO_SANDBOX=1` so `bin/_ui-cdp.mjs` may run Chrome as root there; records a per-SHA pass stamp, `--status`, and an opt-in pre-push hook, so pushes and deploys do not depend on hosted GitHub Actions.

### 7.3 Multi-Device Sync & Credentials
- [`dotsync`](bin/dotsync) (+ [`test`](bin/dotsync-test)): Pulls, merges, and reconciles dotfiles cross-device; after each pull it syncs enabled `dot*` companion repos (`dot-eco`), then relinks runtime context, companion commands, unified skills, MCP servers, (where Pi is set up) Pi config, and the hooks of each AI CLI already set up on the device (`ai-hooks-install`).
- [`dot-eco`](bin/dot-eco) (+ [`test`](bin/dot-eco-test)): Manifest-driven companion repository manager for the `dot*` ecosystem (`config/dot-ecosystem.json`): bounded ff-only sync, `dot-module.json` validation, collision-safe `~/.local/bin` linking, skill directory discovery, and read-only `doctor`.
- [`dotpush`](bin/dotpush) (+ [`test`](bin/dotpush-test)): Commits and pushes dotfiles in one step: refreshes machine snapshots, scans the staged changes for secrets, commits, merges the remote, then pushes.
- [`device-register`](bin/device-register) (+ [`test`](bin/device-register-test)): Registers current machine specs into `devices/`, including the dotfiles commit the device runs. Tests isolate version probes from tool installers.
- [`device-verify`](bin/device-verify) (+ [`test`](bin/device-verify-test)): Runs every repository gate on this device and writes a report other devices can read.
- [`dev-ready`](bin/dev-ready) (+ [`test`](bin/dev-ready-test)): Read-only readiness summary for runtime wiring, available checks, and ledger state. Reports unknown provider health and existing dirty paths; `delivery-ledger` enforces task-surface overlap.
- [`ai-local-backup`](bin/ai-local-backup) (+ [`test`](bin/ai-local-backup-test)): Writes one `age`-encrypted archive of `~/.config/ai-local`, `~/.ssh` and project env files under `~/Projects` to `~/Documents/backups` (copy it off the device yourself), and verifies or restores one.
- [`secrets-env`](bin/secrets-env) (+ [`test`](bin/secrets-env-test)): Safely inspects and injects credentials from `~/.config/ai-local/secrets.env`.
- [`security-check`](bin/security-check) (+ [`test`](bin/security-check-test)): Audits repositories for staged credentials and secret leaks.
- [`teman`](bin/teman) (+ [`test`](bin/teman-test)): Opens reconnecting tmux sessions on the `teman` desktop over Tailscale SSH and tunnels its localhost ports.

### 7.4 Skill & Runtime Plumbing
- [`skill-map`](bin/skill-map) (+ [`test`](bin/skill-map-test)): Compiles the domain map in `skills/local/README.md`, lists companion modules from the registry, and fails `--check` on an owned skill the `development-kit` router never names.
- [`skill-surface-check`](bin/skill-surface-check) (+ [`test`](bin/skill-surface-check-test)): Reports stale dotfiles command references in owned `SKILL.md` files; advisory.
- [`omp-runtime-report`](bin/omp-runtime-report) (+ [`test`](bin/omp-runtime-report-test)): Reports native OMP routes and validates their declared registry capabilities.
- [`pi-managed-migrate`](bin/pi-managed-migrate) (+ [`test`](bin/pi-managed-migrate-test)): Moves a device from npm global Pi to the pi.dev managed install side by side; removes the npm copy only when no Pi session still runs from it.
- [`pi-update-safe`](bin/pi-update-safe) (+ [`test`](bin/pi-update-safe-test)): Wraps `pi update` with a backup of Pi's runtime skill directories under `~/.pi/agent/skill-backups`.
- [`tmux-setup`](bin/tmux-setup) (+ [`test`](bin/tmux-setup-test)): Installs and configures tmux from zero: binary, clipboard tool, `tmux.conf` link, TPM, plugins; idempotent.
- [`tmux-clip`](bin/tmux-clip) (+ [`test`](bin/tmux-clip-test)): The clipboard seam every tmux copy path goes through (pbcopy, wl-copy, xclip or xsel, or WSL clip.exe).
- [`tmux-battery`](bin/tmux-battery) (+ [`test`](bin/tmux-battery-test)): Battery segment for the tmux status bar; silent and exit 0 on machines without a battery.
- [`vps-pgdump`](bin/vps-pgdump) (+ [`test`](bin/vps-pgdump-test)): Pulls a Postgres backup and the stack config off a VPS over SSH, because provider snapshots failed silently.
- [`dotfiles-a1-vultr`](bin/dotfiles-a1-vultr) (+ [`test`](bin/dotfiles-a1-vultr-test)): `vultr-cli` for the `dotfiles-a1` account (99ribu-prod); injects `VULTR_DOTFILES_A1_API_KEY` from `secrets-env` into that one process and blocks `reserved-ip delete` on `vultr-cli < 3.12.0`.
- [`dotfiles-a1-coolify`](bin/dotfiles-a1-coolify): `coolify` CLI for the `99ribu-prod` instance (host recorded device-locally); the CLI context holds only the URL and the token comes from `secrets-env` (`COOLIFY_99RIBU_PROD_TOKEN`) per call.
- [`shopify-content-helper`](bin/shopify-content-helper) (+ [`test`](bin/shopify-content-helper-test)): Shopify SEO and content utilities: SEO audit and limits, sitemap entries, meta and brief templates, RSS and JSON-LD skeletons.
- [`ui-audit`](bin/ui-audit) (+ [`test`](bin/ui-audit-test)): Consolidated zero-dependency UI/UX workflow & gate checker on `_ui-cdp.mjs`: `init` scaffolds `design/brief.md` and `DESIGN.md`, `teardown` captures live references at 360/768/1440, `check` runs floor (fail) and slop-signal (warn, `allow:`-able) gates with optional `--contract`, `geometry` runs numeric admin size/surface contracts, `compare` writes reference-vs-build sheets and an independent-review prompt, `validate` checks project files.
- [`_ui-cdp.mjs`](bin/_ui-cdp.mjs): Shared zero-dependency Chrome/Chromium DevTools Protocol client used by `ui-audit`, `ui-ref.mjs`, and `admin-geometry.mjs`.
- [`rea-skill-sync`](bin/rea-skill-sync) (+ [`test`](bin/rea-skill-sync-test)): Deterministic upstream auto-sync and drift checker synchronizing `skills/local/black-magic/` with `morluto/rea`.
- [`skill-upstream`](bin/skill-upstream) (+ [`test`](bin/skill-upstream-test)): Read-only drift report for skills that declare a watch-only `.upstream` or a vendored source; never edits a skill.
- [`pi-9router-restore`](bin/pi-9router-restore): Applies the tracked Pi stack to the device-local `settings.json` (tracked pins and agent overrides win; device model and extras stay; model rows only for authenticated providers) and restores the 9Router model integration.
- [`pi-9router-sync.js`](bin/pi-9router-sync.js): Refreshes Pi's existing 9Router providers from their public catalogs in the machine-local `models.json`.

### 7.5 Skill Commands (`skills/agents-bin/`)
- [`skill-help`](skills/agents-bin/skill-help): Prints the skill commands and the one-source symlink model.
- [`skill-list`](skills/agents-bin/skill-list): Lists every skill with what it is for.
- [`skill-open`](skills/agents-bin/skill-open): Opens a skill's `SKILL.md` in the editor.
- [`skill-check`](skills/agents-bin/skill-check) (+ [`test`](bin/skill-check-test)): Validates one or all owned skills offline: frontmatter, reference links, and description length against the 1024-character limit and Codex's ~250-character cut.
- [`skill-new`](skills/agents-bin/skill-new): Creates a skill with a trigger description.
- [`skill-remove`](skills/agents-bin/skill-remove) (+ [`test`](bin/skill-remove-test)): Removes a skill from every CLI at once.
- [`skill-update`](skills/agents-bin/skill-update) (+ [`test`](bin/skill-update-test)): Builds the unified skill symlink farm (`~/.local/share/dot/skills`) from core `skills/local` plus enabled companion module skills and reconciles every AI runtime.

### 7.6 Helpers and Cross-Cutting Tests
- [`_toolchain-path.sh`](bin/_toolchain-path.sh) (+ [`test`](bin/toolchain-path-test)): Sourced, never run: the one definition of where this machine's runtimes are.
- [`_workflow-execution.py`](bin/_workflow-execution.py): Trusted local behavioral oracle for `ai-workflow-eval`; stdlib only.
- [`delivery-gate-test`](bin/delivery-gate-test): Exercises `project-check` and delivery gates against fixture projects.
- [`release-safety-test`](bin/release-safety-test): Covers `release-manifest`, `migration-risk`, and `rollback-check` together.
- [`installer-link-test`](bin/installer-link-test): Backup-before-link helpers used by the installers.
- [`shell-wrapper-test`](bin/shell-wrapper-test): Cross-shell setup fixtures and transparent OMP execution.
- **OMP boundary tests:** [`omp-routing-test`](bin/omp-routing-test), [`omp-effective-routing-test`](bin/omp-effective-routing-test), [`omp-9router-claude-test`](bin/omp-9router-claude-test), [`omp-workspace-test`](bin/omp-workspace-test): dotfiles may add context and skills but never installs routing or alters OMP arguments.
- [`pi-9router-restore-test`](bin/pi-9router-restore-test): Machine-local Pi seeding, the tracked-versus-device ownership rule, and the 9Router boundary.
- [`memory-usage-hook-test`](bin/memory-usage-hook-test): Regression check for the `UserPromptSubmit` memory-usage hook.
- [`turnstile-secret-test`](bin/turnstile-secret-test): Secret handling in the `turnstile-spin` skill scripts.
- [`development-spec-suite-test`](bin/development-spec-suite-test): Runs the `development-spec-suite` skill's own test script.
- [`_refresh-vendored.sh`](skills/local/_refresh-vendored.sh) (+ [`test`](bin/vendored-refresh-test)): Re-fetches vendored skills byte for byte from their `.source`, reports index drift, and preserves managed forks (`.local-fork`).

---

## 8. Multi-Device Hardware Registry (`devices/`)

Managed by `bin/device-register`, documenting exact hardware and OS specs:

- [`devices/README.md`](devices/README.md): Registry index written by `device-register`.

| Host Profile | Device Hardware | Operating System | Primary Purpose |
|---|---|---|---|
| [`rich.md`](devices/rich.md) | Dell OptiPlex 7050 (i7-7700T, 32GB RAM) | Ubuntu 24.04 LTS | Heavy workstation, local test runner, long background tasks |
| [`Fantastico.md`](devices/Fantastico.md) | Lenovo ThinkPad X280 (i7-8650U, 16GB RAM) | Ubuntu 26.04 LTS | Portable Linux dev machine |
| [`cuan.md`](devices/cuan.md) | Lenovo ThinkPad T480 (i7-8650U, 16GB RAM) | Ubuntu 26.04 LTS | Secondary Linux workstation |
| [`ongkis-MacBook-Air.md`](devices/ongkis-MacBook-Air.md) | Apple MacBook Air (M1, 8GB RAM) | macOS 26.5 | Gus Ongki's primary macOS laptop |
| [`irwansyahs-MacBook-Air.md`](devices/irwansyahs-MacBook-Air.md) | Apple MacBook Air (M4, 16GB RAM) | macOS 26.5 | Irwansyah's primary machine |
| [`feris-MacBook-Air.md`](devices/feris-MacBook-Air.md) | Apple MacBook Air (M1, 8GB RAM) | macOS 27.2 | Secondary macOS workstation |
| [`Olans-MacBook-Pro.md`](devices/Olans-MacBook-Pro.md) | Apple MacBook Pro (M2, 8GB RAM) | macOS 26.5 | Secondary macOS workstation |
| [`lenovo.md`](devices/lenovo.md) | Intel i7-1355U, 9.7 GB RAM | Ubuntu 26.04.1 LTS on WSL2 | Windows-hosted Linux dev environment |
| [`dot.md`](devices/dot.md) | Lenovo Yoga Book 9 13IRU8 (i7-1355U, 15.3 GB RAM) | Ubuntu 26.04.1 LTS | Dual-screen OLED convertible Linux laptop |
| [`ongki.md`](devices/ongki.md) | Dell Latitude E7250 (i7-5600U, 7.1 GB RAM) | Ubuntu 26.04.1 LTS | Registered portable dev machine |
| [`teman.md`](devices/teman.md) | MSI MS-7E84 desktop (Ryzen 9 9950X, 120.9 GB RAM, RTX 5080) | Ubuntu 26.04.1 LTS | Registered desktop dev machine |

---

## 9. Architecture & Governance Docs (`docs/`)

- [`task-change-boundary.md`](docs/task-change-boundary.md): Rules governing fast lane (`R0`–`R2`) vs strict lane (`R3`–`R4`/protected), task scope, file modifications, and risk boundaries.
- [`ai-deliver.md`](docs/ai-deliver.md): Persistent objective execution: authority split, lifecycle, recovery, and limits.
- [`ai-memory-sync.md`](docs/ai-memory-sync.md): Multi-device memory synchronization protocol.
- [`project-init.md`](docs/project-init.md): Standard repository initialization contract.
- [`repo-visibility.md`](docs/repo-visibility.md): Public vs private repository security protocol.
- [`shopify-ai-development-repos.md`](docs/shopify-ai-development-repos.md): Mapping of Shopify open-source repositories and theme tools.
- [`linux-dev-setup.md`](docs/linux-dev-setup.md): Linux environment and hardware-adaptive tuning runbook. [`macos-install-step-by-step.md`](docs/macos-install-step-by-step.md): Clean-install guide for macOS.
- [`parallel-ai-dev-machine.md`](docs/parallel-ai-dev-machine.md): Running several AI terminals across projects on one machine, per-device sizing, and how to reproduce it on Linux and macOS.
- [`ai-execution-evaluation.md`](docs/ai-execution-evaluation.md): Local execution evaluation procedure and its evidence limits.
- [`chatgpt-inbox.md`](docs/chatgpt-inbox.md): Phone capture from a ChatGPT "Dotfiles Inbox" into `ai-learn import`.
- [`linux-install-step-by-step.md`](docs/linux-install-step-by-step.md): Linux install from zero, step by step.
- [`linux-maintenance-log.md`](docs/linux-maintenance-log.md): Linux maintenance log.
- Dated audit (historical): [`skill-efficiency-audit-2026-10-30.md`](docs/skill-efficiency-audit-2026-10-30.md) (skill size/description budget pass; cited by the skills' `.local-fork` notes). Older audits and the AUSSIE Sawit Malaysia session history moved to [`docs/archive/`](docs/archive/) on 2026-10-29; the other dated audits were deleted on 2026-12-23 and remain in Git history.
- **Research records:** [`parallel-ai-dev-machine-2026-11-07.md`](docs/research/parallel-ai-dev-machine-2026-11-07.md), [`adaptive-ai-sources.md`](docs/research/adaptive-ai-sources.md), [`development-kit-audit-2026-10-25.md`](docs/research/development-kit-audit-2026-10-25.md), [`dotfiles-reliability-sources.md`](docs/research/dotfiles-reliability-sources.md), [`system-map-references-2026-10-25.md`](docs/research/system-map-references-2026-10-25.md), [`memory-focus-architecture-2026-10-29.md`](docs/research/memory-focus-architecture-2026-10-29.md), [`skill-index-review-2026-12-15.md`](docs/research/skill-index-review-2026-12-15.md), [`codemap-auto-2026-12-16.md`](docs/research/codemap-auto-2026-12-16.md), [`codegraph-review-2026-12-24.md`](docs/research/codegraph-review-2026-12-24.md): adaptive-AI adoption, development-kit audit, reliability sources, the references behind this map, the memory-precision / focus-system proposal, the skill index and router review including the CODEMAP name and design, how the map stays active while development runs, and CodeGraph measured against Graphify and `rg`.
- Directories: [`docs/archive/`](docs/archive/) (immutable task contracts), [`docs/research/`](docs/research/) (source and trial evidence), [`docs/device-reports/`](docs/device-reports/).

---

## 10. Project Scaffolding Templates (`config/templates/`)

Standardized contract files copied to the root of every new project by `project-init`:
- [`AGENTS.md`](config/templates/AGENTS.md): Project-level AI operating guidelines, Test strategy table, and Definition of done (including the `CODEMAP.md` update).
- [`PRD.md`](config/templates/PRD.md): Product requirements template with EARS-style requirements and a conditional Quality attributes menu (Web Vitals, ASVS level, WCAG, latency, recovery).
- [`TASKS.md`](config/templates/TASKS.md): Executable task queue structure.
- [`STATUS.md`](config/templates/STATUS.md): Current build, test, and release state.
- [`ARCHITECTURE.md`](config/templates/ARCHITECTURE.md): As-built architecture log with a conditional Threats and controls table.
- [`CODEMAP.md`](config/templates/CODEMAP.md): Code map, the table of contents of a project's code: coverage patterns, entries searched by `codemap --find` and refreshed from `--changed` after each task.
- [`DECISIONS.md`](config/templates/DECISIONS.md): Architectural decision records.
- [`OBSERVABILITY.md`](config/templates/OBSERVABILITY.md): Probe contract plus a Runbook for probes whose failure needs more than the rollback command.
- [`RELEASE.md`](config/templates/RELEASE.md): Deployment and release log.
- [`BUILD-LOG.md`](config/templates/BUILD-LOG.md): Durable implementation notes and blameless incident notes.
- [`README.md`](config/templates/README.md): Project README scaffold.

## 11. Environment and Bootstrap

What a new machine gets, and where each terminal, editor, and Git setting lives.

### 11.1 Bootstrap and Repository Files
- [`README.md`](README.md): Concise visual repository overview with dark/light engineering SVGs, architecture schematic, 5-stage install pipeline, AI runtime matrix, daily workflow, security invariants, and collapsible reference.
- **README visual assets:** [`readme-hero-dark.svg`](docs/readme-hero-dark.svg), [`readme-hero-light.svg`](docs/readme-hero-light.svg), [`readme-architecture-dark.svg`](docs/readme-architecture-dark.svg), [`readme-architecture-light.svg`](docs/readme-architecture-light.svg), [`readme-install-flow-dark.svg`](docs/readme-install-flow-dark.svg), [`readme-install-flow-light.svg`](docs/readme-install-flow-light.svg): GitHub dark/light adaptive engineering hero banner, architecture schematic, and 5-stage bootstrap pipeline diagrams rendered via `<picture>` in `README.md`.
- [`install.sh`](install.sh): Idempotent installer for Linux and WSL2 (bash and zsh; macOS uses `install-macos.sh`): places config and patches shell rc files.
- [`install-macos.sh`](install-macos.sh): Light macOS bootstrap for shared memory, skills, `dotsync`, and shell hooks.
- [`config/dot-ecosystem.json`](config/dot-ecosystem.json): Declarative registry of `dot*` companion repositories (URL, branch/ref, profiles, `autoClone`/`autoPull`, dev override env var) synced alongside `dotfiles` by `dot-eco`.
- [`config/agent-browser/config.json`](config/agent-browser/config.json): Points `agent-browser` at the system Chrome (`/usr/bin/google-chrome`). `install.sh` links it to `~/.agent-browser/config.json` only when that binary exists, so it applies to Ubuntu and not to macOS.
- [`.gitignore`](.gitignore): Keeps SSH keys and other per-device secrets out of the repository.
- [`.gitattributes`](.gitattributes): Keeps the local machine's version of machine-specific snapshots on sync merges.
- **Home snapshots:** [`home/bashrc.snapshot`](home/bashrc.snapshot), [`home/zshrc.snapshot`](home/zshrc.snapshot), [`home/profile`](home/profile), [`home/gitconfig`](home/gitconfig): reference copies of shell rc files, login profile, and Git identity.

### 11.2 Shell and Terminal
- [`config/shell-tools.sh`](config/shell-tools.sh): Cross-shell, cross-OS tool setup sourced by bash and zsh; idempotent.
- **Shell entry points:** [`bashrc.tools.sh`](config/bashrc.tools.sh), [`zshrc.tools.sh`](config/zshrc.tools.sh): compatibility shims that source `shell-tools.sh`.
- [`config/wsl-tools.sh`](config/wsl-tools.sh): WSL2-only bashrc additions.
- [`config/tmux.conf`](config/tmux.conf): tmux prefix, mouse and copy bindings, status bar.
- [`config/starship.toml`](config/starship.toml): Prompt that reads clearly without a Nerd Font.
- [`config/btop/btop.conf`](config/btop/btop.conf): btop system monitor settings.
- **Search defaults:** [`config/ripgreprc`](config/ripgreprc), [`config/fd-ignore`](config/fd-ignore): ripgrep flags and the fd ignore list that keeps heavy artifacts out of fd, fzf, and AI CLI searches.

### 11.3 Editors, Git, and Toolchains
- **Helix editor:** [`config/helix/config.toml`](config/helix/config.toml), [`config/helix/languages.toml`](config/helix/languages.toml): editor settings and language servers (`hx --health` checks them).
- [`config/vscode-settings.json`](config/vscode-settings.json): VS Code user settings.
- [`config/lazygit/config.yml`](config/lazygit/config.yml): lazygit diff renderers and behavior.
- [`config/gh/config.yml`](config/gh/config.yml): GitHub CLI settings; the OAuth token stays in `hosts.yml`, never here.
- [`config/gitignore_global`](config/gitignore_global): Global Git ignore for OS and editor cruft.
- [`config/mise-config.toml`](config/mise-config.toml): Toolchain versions installed through mise.

### 11.4 Scheduled Health Report
- **Daily ai-health-daily:** [`config/systemd/ai-health-daily.service`](config/systemd/ai-health-daily.service), [`config/systemd/ai-health-daily.timer`](config/systemd/ai-health-daily.timer), [`config/launchd/com.dotfiles.ai-health-daily.plist`](config/launchd/com.dotfiles.ai-health-daily.plist): Linux timer and macOS launchd job that run the read-only daily health report.
- **Hourly dotsync autopull:** [`config/systemd/dotsync-autopull.service`](config/systemd/dotsync-autopull.service), [`config/systemd/dotsync-autopull.timer`](config/systemd/dotsync-autopull.timer): opt-in Linux user timer that runs `dotsync autopull` without waiting for a new shell; setup in [`docs/ai-memory-sync.md`](docs/ai-memory-sync.md).
- **Codex sandbox AppArmor profile:** [`config/apparmor/codex-sandbox`](config/apparmor/codex-sandbox): grants user namespaces to the Codex CLI binary only, so its sandbox starts on Ubuntu 23.10+; manual sudo install, commands in the file.

### 11.5 Windows and WSL
- [`docs/.wslconfig.template`](docs/.wslconfig.template): WSL2 host configuration template, edited on the Windows side.
- [`docs/win-debloat.ps1`](docs/win-debloat.ps1): Administrator script that optimizes Windows and WSL for a dev workstation.

### 11.6 CI Workflows (`.github/workflows/`)
- [`core-runtime.yml`](.github/workflows/core-runtime.yml): Core runtime CI: repository self-tests on Ubuntu and macOS runners.
- [`development-spec-suite.yml`](.github/workflows/development-spec-suite.yml): CI for the development-spec-suite skill on Ubuntu and macOS across Python versions.

---

## 12. Reliability, Recovery, and Limits

### Learning workflow and limits

The completed TASK-133 workflow is:

`explicit lesson -> verified PASS -> immutable signal -> private candidate -> review`

Recall reads curated contracts and verified history; it does not ingest raw chat
or command output and cannot establish current build success. Scheduled checks
run only when a device explicitly registers jobs and invokes `tick` or keeps
`serve` running. Cross-device `dotsync` distributes tool links, not private
indexes, candidate inboxes, scheduler jobs, or credentials. Checkpoint and mobile
access remain deferred. See [usage and recovery](docs/adaptive-ai-system.md#verified-learning-recall-and-scheduled-checks)
and the [update log](CHANGELOG.md).

### Whole-system reliability and recovery

[Research evidence](docs/research/dotfiles-reliability-sources.md) maps F1–F9 and
W1–W16 to their regression owners and records community/thread/video experience.
TASK-135 and the delivery ledger own implementation and verification status.

| Surface | Current protection / check |
|---|---|
| Device migration | Ownership-aware legacy retirement, malformed-block refusal, explicit fresh Claude/Codex hook wiring, visible context-link collisions. |
| Shell/editor | Installed tmux path resolution, symlinked sysfs batteries, bounded OMP completion, dedicated JSON/HTML/CSS language servers. |
| Backup | Per-container dump paths and explicit incomplete counts; archive checks remain distinct from restore drills. |
| Memory/MCP | Managed-value reconciliation, private writes, merged retrieval budgets, protected telemetry descriptors, repository status priority. |
| Evidence/release | Canonical verification before summaries/statistics; cross-stack UI requirement; address-pinned HTTP/TLS probes; fenced templates inactive. |
| Meta operations | Account/parent-bound state, effective-default drift, unique keys and a local single-writer lock with explicit crash recovery. |
| Skill maintenance | Complete download staging, visible transport failures, managed fork preservation. |
| Design tooling | [`design-tools-test`](bin/design-tools-test) checks contrast, references, geometry and CMS keyboard navigation at 390/768/1024/1366/1536. Set `CMS_CAPTURE_PREFIX` to a fresh output prefix for PNGs; dedicated CI requires Pillow and a working browser. |

The Node toolchain pin is 24.22.3. Hosted CI, macOS installation/mutation evidence,
provider availability and production restore drills remain distinct from local
fixture results. Checkpoint/mobile and future advertising platforms stay deferred.

TASK-136 covers CI portability across Git search dependencies, canonical temporary
paths, telemetry creation, numeric-loopback evaluation startup, SQLite lifecycle,
and private toolchain probe homes. `config/wsl-tools.sh` edits trigger the core
workflow and Bash syntax checks. Native touchscreen behavior still requires WSL.
