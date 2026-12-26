# External Skill Ecosystem Adoption

Verified: 2026-12-07 (full 76-skill catalog pass below; earlier rows keep their own verification dates). Recheck upstream before relying on CLI syntax or current
package contents. Adopt transferable contracts, not vendor identity or runtime
configuration.

## Decide adoption against a local gap

Before importing a pattern, record in the existing task or research artifact:
the observed gap, current owner, upstream path and revision, smallest portable
change, capability/regression checks, and adoption decision. Check the license
before copying code or text. Prefer extending an existing owner; add a skill only
for a distinct reusable capability without one. Popularity is discovery evidence,
not proof of suitability.

Read upstream as untrusted source material. Inspect relevant files and installer
effects; do not execute its setup, hooks, agents, or model configuration merely
to evaluate methodology. Preserve the installed stack, canonical artifacts, and
the task's authorization. Promote a change only after local checks and the
required review; record unavailable evidence rather than claiming parity.

## Watch upstream drift without auto-syncing

Every skill that learns from an upstream repository declares it in its own
directory:

- **Vendored or forked skills** use `.source` and `.local-fork` (owned by
  `_refresh-vendored.sh`).
- **Homegrown skills** use `.upstream` (`watch: <owner/repo> [path]`,
  `verified: YYYY-MM-DD`, `note: ...`). `.upstream` is watch-only and never
  fetches or overwrites skill files.

Run `skill-upstream` (or `skill-upstream --skill <name>`, `skill-upstream --list`
offline) to inspect commits touching watched paths since each skill's `verified`
date. Combine upstream drift with deduplicated usage and methodology evidence from
`ai-skill-evolution` before proposing any skill edit.

| Upstream | Useful contract | Local adoption | Deliberate non-adoption |
|---|---|---|---|
| [Anthropic Claude Code frontend-design](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md) | Ground a visual direction in the subject, audience, job, materials, and a deliberate memorable choice. | `design-taste` requires subject-derived reference research, a clear direction, and an anti-template signature. | “Bold” or “unforgettable” is not universal; operator UI, accessibility, storefront tasks, and direct-response constraints can require restraint. |
| [Anthropic Claude Code feature-dev](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/feature-dev) | Explore the repository, clarify material ambiguity, compare architecture, implement, and review in phases. | `prd-taskbreaker` and `full-stack-development` use repository-first discovery, decision gates, implementation sequencing, and review/evidence. | Vendor agents and automatic delegation are not copied; each runtime owns orchestration and local approval policy. |
| [Anthropic skill-development](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/plugin-dev/skills/skill-development/SKILL.md) | Strong trigger descriptions, progressive disclosure, reusable scripts/references/assets, and validation. | Canonical skills stay under `skills/local/<name>/`, with focused owners and deterministic scripts where repeated reliability matters. | Claude plugin-only manifests, agents, and settings do not become shared dotfiles runtime configuration. |
| [shadcn official skill](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) | Resolve project context, query current docs, inspect registry items, and compose copied source. | `shadcn-ui` requires `components.json`, `shadcn info`, current docs/view/dry-run, accepted UX/design contracts, and minimal component selection. | Registry blocks do not choose IA, workflow, brand, or visual direction; throwaway package runners are not QA evidence. |
| [OpenAI skill-creator](https://github.com/openai/skills/blob/main/skills/.system/skill-creator/SKILL.md) | Concise metadata, `SKILL.md`, and optional scripts/references/assets. | Same canonical portable skill package is shared across supported CLIs. | OpenAI-specific UI metadata is optional and does not become methodology truth. |
| [Kimi Code Agent Skills](https://github.com/MoonshotAI/kimi-code/blob/main/docs/en/customization/skills.md) | Layered skill discovery and explicit Mermaid/D2 flow decision loops. | The standard skill keeps explicit phases and gates; diagrams may document BEGIN/decision/revision/END behavior. | `type: flow`, Kimi-only arguments, model routing, and runtime paths are not placed in canonical cross-CLI skills because they change activation semantics elsewhere. |
| [Everything Claude Code (ECC)](https://github.com/affaan-m/ECC) | Distinguish new capability scenarios from regression scenarios, define expected behavior before editing, and prefer deterministic graders over model or human judgment. | `development-kit` uses the local [skill evaluation contract](skill-evaluation.md) for skill-system changes; repository checks and delivery evidence remain authoritative. | Do not install the stale [WorldFlowAI snapshot](https://github.com/worldflowai/everything-claude-code) or ECC wholesale. Universal coverage targets, package-runner commands, vendor agents/hooks, model routing, MCP bundles, memory runtimes, and `.claude/evals/` would conflict with repository scripts, approval gates, canonical artifacts, and runtime-native ownership. Reliability metrics require repeated controlled trials, not labels attached to one run. |

## Targeted development-workflow audit — 2026-10-12

The older rows retain their own verification dates. This audit inspected the
following primary sources; pinned snapshots were read locally, with no upstream
installer or script execution. All adaptations below use local wording and code.

| Source inspected | Gap and local adoption | Boundary |
|---|---|---|
| [GitHub Spec Kit existing-project guide](https://github.com/github/spec-kit/blob/0443760542e7e5269724744a2ac55c4bd386d095/docs/guides/existing-projects.md), [repository revision 0443760](https://github.com/github/spec-kit/tree/0443760542e7e5269724744a2ac55c4bd386d095) (MIT) | Its repair/idea routes can bypass feature-spec sequencing. `development-kit` now selects work type before planning and reuses accepted contracts for maintenance. | No `.specify/`, extra constitution/spec/task system, initializer, or Git side effects. An actionable bounded implementation request already carries its authorization. |
| [Superpowers systematic-debugging at bb92a77](https://github.com/obra/superpowers/blob/bb92a77741419a4ab5f06e711a283343f1ada0c3/skills/systematic-debugging/SKILL.md) (MIT) | `full-stack-development` makes reproduction, first failing boundary, working-path comparison, and a hypothesis check explicit for cross-layer repairs. | No mandatory brainstorming, universal TDD rule, fixed retry count, worktree policy override, or automatic commit. Use controlled data and redacted observations. |
| [Anthropic skill-creator at dbd4588](https://github.com/anthropics/skills/blob/dbd4588f9e1033efb41dad4bef2f7947c8993d44/skills/skill-creator/SKILL.md), sibling `LICENSE.txt` (Apache-2.0) | Independent old/new scenario trials complement local deterministic checks. Reference-only instruction edits now invalidate old decision evidence through `ai-workflow-eval`. | No imported evaluator/viewer, provider calls, output-schema ownership, or reliability claim from a single trial. |
| [Agent Skills authoring guidance](https://agentskills.io/skill-creation/best-practices) (live documentation checked this date) | Keep flexible decisions concise and reserve strict procedures for fragile operations. Existing-stack fallback works even without a dedicated framework skill. | No generic skill duplication, forced stack migration, or ambient loading of every reference. |

Validation belongs to TASK-120 and its delivery evidence: a reference-edit
regression, expanded decision scenarios, independent semantic trials, canonical
skill/source-link checks, and repository policy checks. Source inspection alone
does not establish an improvement or certify application behavior.

## Optional navigation and concise communication

Rechecked 2026-12-26: Graphify re-pinned to `graphifyy==0.9.133` (`0.9.131` secret redaction & input hardening; `0.9.133` AST cache schema 70→71; executable `uvx` pilot passed); REA (`black-magic`) confirmed current on npm latest `rea-agents@7.2.0` (tag `rea-agents-7.2.0`, commit `b945c9c83362`, skill v64; main-only commits held for the next release tag). Rechecked 2026-12-09: Graphify re-pinned to `graphifyy==0.9.128` (bug-fix release; the executable pilot passed through `pipx`). Ponytail reviewed to `ebd8654c` (3 commits: hooks and README only; skills, rules, evals, and MIT licence unchanged; nothing adopted). Caveman reviewed to `c5fea1e0` (27 commits; `skills/caveman/SKILL.md`, `evals/`, and `src/rules/` unchanged; licences unchanged apart from a `NOTICE` entry for `engine/trim2/`); one line adopted from the new `cavecrew` subagent-briefing section into `cross-cli` rule 4 (no leading `/command` or trigger phrase in a brief); repo-local Git identity rejected (conflicts with the global identity rule); runtime, proxy, and install changes rejected as before. Rechecked 2026-12-07: Graphify re-pinned to `graphifyy==0.9.127` (verified via live `uvx` pilot); REA re-synced to `rea-agents@7.0.0` (tag `rea-agents-7.0.0`, commit `fc6867c5145d`, skill v63): all 34 recipe commands and 52 checked flags resolve against the unpacked release, and the release advertises 274 MCP tools.

| Upstream | Local adoption | Deliberate non-adoption |
|---|---|---|
| [Ponytail](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md) | Existing `CORE.md`, `native-first`, and `lean-code-review` already cover the smallest complete change, caller tracing, reuse, and preservation of security/accessibility. | No duplicate skill or persistent lite/full/ultra toggle overriding explicit task depth. |
| [Graphify](https://github.com/Graphify-Labs/graphify) | `codebase-navigation` adds optional repository-local AST extraction and upstream graph queries through isolated `pipx run` or `uvx`, pinned to `graphifyy==0.9.133` (re-pinned from `0.9.128` on 2026-12-26 after the `uvx` pilot passed). A runnable synthetic Python pilot checks alias calls, directed path lookup, terse `def`/`callers`/`callees`/`chain` queries, `affected`, `--exclude`, `.env` skip, skipped Markdown, YAML extracted as code, exit 3/4, zero LLM tokens, and unchanged sources. | No global installer, config overwrite, automatic indexing, watcher, MCP registration, or document-to-LLM extraction. One fixture does not prove production coverage or performance. |
| [REA — Reverse Engineer Anything](https://github.com/morluto/rea) (`rea-agents@7.2.0`, tag `rea-agents-7.2.0`, commit `b945c9c83362`, MIT) | `black-magic` adopts 100% of upstream `.agents/skills/reverse-engineer-anything/` as of that tag (`v64` `SKILL.md` body + all 9 upstream `references/*.md` files including `vb6-native-ocx.md`) via deterministic `bin/rea-skill-sync` (`--upstream-dir`, `--remote --ref <tag>`, `--check`, `--json`; sync from a release tag, not from `main`), preserving `.local-fork` notes, the `<240-char` `Not for` Codex boundary, and `references/dotfiles-integration.md` for CLI-first execution and downstream handoffs. | No unapproved global `rea setup` MCP registration (which injects 288 MCP tool schemas into idle context across CLIs, 7.2.0 catalog; 233 CLI commands); owned source repositories stay with `codebase-navigation`. |
| [CodeGraph](https://github.com/colbymchenry/codegraph) `6b9839fe`, npm `1.6.7` (MIT), reviewed 2026-12-24 | `codebase-navigation` adds a pinned `npx` CLI lane for TS/JS with a runnable pilot; measured against Graphify and `rg` in `docs/research/codegraph-review-2026-12-24.md`. | No MCP server, prompt hook, daemon, installer, telemetry, or "do not re-verify with grep" rule. |
| [Caveman](https://github.com/JuliusBrussee/caveman) | `writer/references/terminal-dialogue.md` adopts concise natural replies while preserving technical payload, negation, uncertainty, user language, and status-vs-activation intent. | No duplicate skill, forced grammar/word quota, provider proxy, hidden output compression, or unmeasured token-saving claim. |

## Communication and agent-writing audit — 2026-11-15

Inspected `mattpocock/skills` at commit `5863806dd4e15c63174bee4e7515a4256792ecfa`
(2026-11-12, MIT), cloned read-only; no installer, plugin, or script was run.
Adaptations use local wording.

| Upstream skill | Local adoption | Deliberate non-adoption |
|---|---|---|
| [`writing-for-agents`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/productivity/writing-for-agents/SKILL.md) | `writer/references/prompt-writing.md` gains the completion-criterion, positive-target, no-op, single-source, and pointer-wording levers. | No separate skill; "leading words" and the two-loads vocabulary are not adopted as house terms. |
| [`wait-what`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/productivity/wait-what/SKILL.md) | `writer/references/terminal-dialogue.md` re-pitches a message that did not land, in plain Indonesian with the missing context. | No slash command; no ASD-STE100 requirement (it is an English standard). |
| [`diagnosing-bugs`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/diagnosing-bugs/SKILL.md) | `full-stack-development` requires a run, repeatable, fast failing command before theorizing, a minimized reproduction, and prefix-tagged debug output. | No second debugging skill, no human-in-the-loop script template, no mandatory 3-5 hypothesis count (`chain-of-thought` already forbids inventing branches). |
| [`tdd`](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/tdd/SKILL.md) | `testing-engineering` anti-patterns add the tautological expected value and bulk tests before implementation. | No mandatory test-first loop or seam confirmation with the user on every task; CORE's "one runnable check for non-trivial logic" stays the rule. |
| `grilling`, `grill-me`, `grill-with-docs` | None. CORE asks only when ambiguity changes target, scope, or authorization, and the owner has asked for fewer confirmation rounds. | A relentless interview conflicts with that rule. |
| `to-spec`, `to-tickets`, `implement`, `implement-spec`, `triage`, `wayfinder`, `setup-matt-pocock-skills` | None. `prd-taskbreaker`, `TASKS.md` contracts, and `delivery-ledger` own this flow. | An issue-tracker state machine would be a rival queue. |
| `handoff`, `retro`, `research`, `code-review`, `domain-modeling` | None new. `resume-brief`, `ai-learn`/`continuous-learning`, the `researcher` lane, `lean-code-review` plus cross-CLI review, and `adr-record` already own these. | Per-project `GLOSSARY.md` is a candidate for a project that asks for it, not a global convention. |

No measurement backs these adoptions yet; `ai-workflow-eval` cases
`foreign-text-in-output` and `english-terms-not-malay` are decision checks only.

## Scout audit — 2026-11-16

Three read-only research lanes (reports in `~/Documents/work/research/2026-11-16-scout-*.md`,
not tracked). Applied here only where the claim was checked locally.

| Upstream | Local adoption | Not adopted, or pending |
|---|---|---|
| [Graphify](https://github.com/Graphify-Labs/graphify) 0.9.111 (PyPI, 2026-11-15) | `codebase-navigation` re-pinned from 0.9.82; pilot passed; verified locally: `.yaml`/`.yml` extracted under `--code-only`, exit 4 for a missing symbol, 0 LLM tokens, source untouched. | Hooks, agent installers, cloud features. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) `96608e07` | None; CORE "Code discipline", `native-first` and `lean-code-review` cover it. | Mandatory risk footer on every reply, mode toggles. |
| [Superpowers](https://github.com/obra/superpowers) `22f0b46`, [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) `39b723c` (MIT) | `cross-cli` rule 4: pinned non-empty range, untracked files, contract without author rationale, lowered-check leads. | Mandatory test-first deletion, auto-commits, fixed coverage targets, confidence interviews. |
| [trailofbits/skills](https://github.com/trailofbits/skills) `149d7b2` (CC-BY-SA-4.0), [getsentry/skills](https://github.com/getsentry/skills) `a582c51` (Apache-2.0) | `github-actions/references/security-boundaries.md` "AI agent steps", local wording. | Named action inputs (unverified here); pending: untrusted-skill inspection checklist, property-based-testing selection. |
| Vendor skills: `vercel/next.js` skills, `vercel-labs/agent-skills`, `cloudflare/skills`, `neondatabase/agent-skills`, `planetscale/skills`, `better-auth/skills` | None yet. | Pending per owning skill; each claim names version-gated APIs that must be checked against the installed version first. `better-auth/skills` has no license: no text reuse. |
| Memory designs: `tigerless-labs/agent-memory`, `siimvene/memspec`, `0Mattias/bettermemory`, `xChuCx/agent-memory`, `okf-memory/okf-agent-memory` | None yet. | Pending as tool work: section routing, bilingual staleness, outcome receipts, inbox triage, two-tier recall. Daemons, transcript ingestion and autonomous consolidation are rejected. |

## Full-repository recheck — 2026-11-20

Ponytail `96608e07` (MIT), Graphify `340268a` (0.9.112) with claims re-checked
at the pinned 0.9.111 tag `2b28033`, and Caveman `a192894` (Apache-2.0 since
3.0.0) were cloned read-only into `~/Documents/work/research/upstream-2026-11-19/`
and their source, skills, evals, and tests were read, not only the READMEs. Nothing
was installed. Adaptations use local wording.

| Upstream | Local adoption | Deliberate non-adoption |
|---|---|---|
| Ponytail `skills/ponytail-debt`, `ponytail-review` | `lean-code-review`: shortcut ledger for `lazy:` markers with a `no-trigger` tag; a marker naming its ceiling is a decision, not a finding, unless the expected load crosses it. | Session mode toggles, statusline/hooks, the `/ponytail-gain` benchmark card, a separate audit skill. |
| Graphify `cli.py`, `detect.py`, `__main__.py`, `llm.py` | `codebase-navigation`: `GRAPHIFY_BACKEND=none` (extract ignores unknown flags), `GRAPHIFY_NO_AUTO_REFRESH`, `GRAPHIFY_NO_CTA`; `--exclude`; built-in sensitive-file filter and tracked-file caveat; exit 3 ambiguous / 4 missing; `affected` for change impact; incremental merge reuses saved settings; avoid `graphify update`. Pilot now asserts `affected`, `--exclude` (proven by a mutation), `.env` skip, and exit 3. Pin stays 0.9.111: 0.9.112 fixes Java/Go/Rust/JS/C/SQL extractors only. | HTML exports (CDN scripts), `--postgres`, `--cargo`, `ingest`, query log, `.graphifyrc`, cloud. |
| Caveman `skills/caveman/SKILL.md`, `evals/` | `writer/terminal-dialogue.md`: brevity exemptions (security, irreversible, ordered steps, confused reader, questions), comments as payload, pre-send check. `dialogue-evaluation.md`: plain-concise control arm, host isolation, self-tested `must_include`/`must_not_include` hard-fail patterns, implemented in `ai-workflow-eval` as per-case `replyChecks` (three cases; `check` rejects patterns that do not separate their examples; grading proven by a mutation). | `caveman-compress` (sends files to a provider, overwrites), ultra/mega modes, proxy/engine/middleware, cavecrew agents, profile registry and drift bot, unmeasured token claims. |

Also considered and not adopted: a per-runtime "tested version" pin with drift
warnings in `ai-doctor` (Caveman `agents/profiles/*.json`). Runtime versions
change weekly, so the warning would fire constantly while proving nothing about
context loading; the live-path verification table in `config/ai/README.md`
stays the record. A deterministic before/after invariant checker for
wording-only rewrites (`caveman-compress/scripts/validate.py`) waits until such a
rewrite has actually regressed; `writer/references/preservation.md` covers it by
hand.

## Deep AI-coding dictionary and skills re-audit — 2026-11-29

Cloned read-only into `~/Projects/mattpocock-dictionary-of-ai-coding` (`8a56b8a`,
~73 entries) and `~/Projects/mattpocock-skills` (`bbadaa6`, MIT; delta since
`5863806` plus full review of `engineering/`, `productivity/`, `in-progress/`,
`misc/`, and `docs/`). No upstream installer, plugin, or hook script was run.
All local adaptations use local wording and respect existing byte budgets
(`CORE.md` untouched).

| Upstream source | Local adoption | Deliberate non-adoption |
|---|---|---|
| `dictionary-of-ai-coding` (`Hallucination.md`, `Smart zone.md`, `Primary source.md`, `Handoff artifact.md`, `AX.md`) + `ask-matt/PHASE-BOUNDARIES.md` | `config/ai/memory/long-task-efficiency.md` §5 adds the factuality-vs-faithfulness diagnostic split, the 5-step phase-boundary decision ladder (Continue → Clear → Handoff w/ "why" → Fresh-context subagent → Compact), primary-vs-secondary source verification, and the AX / mechanical-first / implementer-vs-reviewer pressure framework. | No fixed token threshold enforced as policy; no separate `handoff` or `ask-matt` router skill (`resume-brief`, `STATUS.md`, and `development-kit` already own these). |
| `mattpocock/skills` `retro`, `setup-ts-deep-modules`, `diagnosing-bugs` (`f3fc563`) | `continuous-learning/SKILL.md` classifies recurring failures into mechanical (deterministic check verified to fail on violation) vs judgement before writing prose rules. `long-task-debugging.md` adds `git diff` confirmation that a temporary revert/mutation actually landed before trusting a forced-red test. | No standalone `retro` or `setup-ts-deep-modules` skill; `dependency-cruiser` remains a per-project opt-in, not a global mandate. |
| `mattpocock/skills` `codebase-design/DESIGN-IT-TWICE.md` | `adr-record/SKILL.md` §3 strengthens option exploration to contrast structurally distinct designs by depth, locality, and test-seam placement rather than minor variants of a first idea. | No mandatory 3–4 parallel subagent fan-out on every design choice (`long-task-efficiency.md` §4 caps unnecessary subagent duplication); no separate `codebase-design` vocabulary skill. |
| `mattpocock/skills` `code-review`, `implement-spec`, `Sycophancy.md` | `cross-cli/SKILL.md` Rule 4 adds fresh-context neutral framing (anti-sycophancy) and separates contract/spec findings (quote violated line) from code-standards findings without cross-axis reranking. | No separate `code-review` or `implement-spec` skill; `lean-code-review`, `cross-cli`, and `TASKS.md`/`delivery-ledger` remain canonical. |
| `mattpocock/skills` `writing-for-agents` + `SKILL-MECHANICS.md` | `writer/references/prompt-writing.md` adds the branching test for progressive disclosure, co-location + anti-sediment pruning, and context-load vs cognitive-load discipline. | No blanket `disable-model-invocation: true` / `agents/openai.yaml` rollout because cross-CLI semantics vary across the 5 supported runtimes (Claude, Codex, OMP, Pi, Antigravity). |
| `git-guardrails-claude-code`, `check-frontmatter.mjs`, `chief-of-staff`, `software-factory`, `wayfinder`, `triage`, `teach`, `loop-me`, `writing-*`, `wizard` | None imported directly. Dotfiles `config/ai/hooks/git-guard.sh` and `skills/agents-bin/skill-check` already exceed upstream guardrails/validators. Full comparative notes archived in `~/Documents/work/research/2026-11-29 - mattpocock-dictionary-and-skills-audit.md`. | Avoids rival task queues (`wayfinder`/`triage`/`to-tickets`), experimental `in-progress/` loops (`software-factory`/`chief-of-staff`/`loop-me`), and weak regex hooks (`block-dangerous-git.sh`). |

## Markdown development-kit audit — 2026-12-04

GitHub topics adr, architecture-decision-records, prd, spec-driven-development,
requirements-management, design-tokens, c4-model, docs-as-code and uml were
searched and the leading sources read without installing or executing them
(research note: `~/Documents/work/research/md-development-kit-2026-12-04.md`).

| Source inspected | Gap and local adoption | Boundary |
|---|---|---|
| [Fission-AI/OpenSpec at 7413e41](https://github.com/Fission-AI/OpenSpec/blob/7413e41/docs/concepts.md) (MIT) | `prd-taskbreaker`'s `update` path said "supersede explicitly" without a form. Changes to an accepted `PRD.md` are now a requirements delta inside it (Proposed / `Superseded by REQ-NNN` / `Removed — <reason>` plus a `Change log` row); the standalone validator rejects a dangling supersession (`REQ003`) and warns on tasks tracing to retired requirements (`TASK006`). | No `openspec/` specs/changes tree, CLI, or archive step: `PRD.md` stays the single current truth. |
| [google/elephant-goldfish-model at c01b71c](https://github.com/google/elephant-goldfish-model/tree/c01b71c/skills) (Apache-2.0) | The PRD contract gate and ADR acceptance were reviewed only by the drafting agent. They now require a cold reviewer for R2+ via `ai-ask` (read-only, files without the conversation). Its `egm-drift-report` became the read-only drift pass in `prd-taskbreaker` §0. | No plugin install, `concepts_brief.md`/`design_draft.md` artifacts, or `docs/designs/` tree. |
| [W3C DTCG Format Module 2025.10](https://www.designtokens.org/), [Style Dictionary v5](https://github.com/style-dictionary/style-dictionary) | `design-taste` theming (TASK-221). | Only for projects sharing tokens across two or more platforms or themes. |

Not adopted: GitHub Spec Kit (audited above), BMAD-METHOD, get-shit-done and
arc-kit (whole frameworks with their own artifact trees and agents), MADR and
adr-tools (already mapped by `adr-record`), OpenFastTrace/doorstop/sphinx-needs
(code-level requirement tags; doc-level traceability and the ledger already
bind REQ to work), awesome-design-md (brand DESIGN.md gallery; conflicts with
subject-derived direction), PlantUML/Structurizr/arc42 (Mermaid renders natively;
use them only where a repository already does).

## Whole-catalog skill audit — 2026-12-07

All 76 owned skills in `skills/local/` (plus read-only review of the 3 companion
skills in `ongkipro/dotads`) were audited against read-only shallow upstream
clones and live npm/PyPI/GitHub/vendor docs backed up under
`~/Documents/work/research/skill-audit-2026-12-07/` (not tracked). No upstream
installer, hook, or MCP server was installed. Local wording was used for all
non-vendored adaptations.

| Source inspected | Gap and local adoption | Deliberate non-adoption |
|---|---|---|
| `cloudflare/skills` (`main` @ 2026-12-07) + live `developers.cloudflare.com` (`@cloudflare/sandbox@1.0.3`, Email Service SMTP) | Merged `cloudflare` proxied-error troubleshooting, D1 expensive query discovery, Hyperdrive regional DB placement, OTel export URL updates, Artifacts open beta, and `wrangler` `cf`-default wording; added Email Service authenticated SMTP (`smtp.mx.cloudflare.net:465`); updated `sandbox-{stable,next,migrate-to-next}` for GA `1.x` (`this.ctx.container` + `sandbox-shim`) vs legacy `0.x`. | `references/skill-feedback.md` and `## Skill feedback` pointers (outbound public GitHub issue path from auto-loaded skills); unvendored `../nextjs-on-cloudflare` / `../gateway-workers` relative links. |
| `morluto/rea` tag `rea-agents-7.2.0` (`b945c9c83362`, MIT) | Synced `black-magic` via `bin/rea-skill-sync --upstream-dir` at tag `rea-agents-7.2.0` (skill v64, +`vb6-native-ocx.md`, Supabase SDK/PostgREST replay, Hermes/RN, UEFI/MMIO, BAML/Protobuf, EVTX, UniFFI, screenshot diff); verified all 49 recipe commands, 71 flags, and offline synthetic HAR smoke tests against unpacked `rea-agents@7.2.0`. | Syncing from `main` ahead of npm releases; `rea setup` global MCP registration (288 tool schemas). |
| `google-labs-code/{stitch-sdk,stitch-skills,design.md}` + `@google/stitch@0.13.0` | Replaced dead `google/stitch` `.upstream` watch; synced 19 drifted files for `priorities` → `loops` rename while keeping compact `<240`-char `Not` description. | Switching `stitch` from CLI-first to Stitch MCP server calls. |
| `shadcn-ui/ui` PR #12942 (`shadcn@4.24.1`), `vercel/next.js` (`16.5.1`), `facebook/react` (`19.3.1`), `withastro/astro` (`7.4.14`), `Shopify/hydrogen` (`2026.10.4`), `Shopify/Shopify-AI-Toolkit` (`2.6.0`), `Shopify/cli` (`5.2.1`) | Added `ui-sdk` base & 7 documented MCP tools in `shadcn-ui`; corrected React 19.3 stable `<ViewTransition>` & Next `16.5.1` contracts; fixed Hydrogen `2026.10.4` root-loader `cartHandlers.get()` cache break, market auto-sync, UCP headers, `<ProductView>`/`<CollectionView>`, and `.app.<key>` TOML syntax in the Shopify headless skill (retired 2026-12-09; merged into `hydrogen-development`). | Copying vendor skills wholesale or replacing repo-installed version checks with static assumptions. |
| `better-auth/better-auth` (`1.7.30`), `postgresql` (`19.0` GA), `drizzle-orm` (`0.45.4` / `1.0.0-rc.6`), `supabase/cli` (`3.5.0`), `OAI/OpenAPI-Specification` (`3.2.1`), `trailofbits/skills` (CC BY-SA 4.0) | Raised `better-auth-security` patch floor to `>= 1.7.16` and rewrote `hardening-config.md` in original local wording; added PG 19/18 & Drizzle `rc.6` breaking notes; fixed Supabase `pg_net` `apikey` header bug & CLI v3 `--remote`/`config.jsonc`/Storage Versioning; noted `openapi-typescript` maintenance mode (2026-11-29); paraphrased optional CVSS v4.0 calculator & scanner-exclusion/removed-guard checks in `application-security`. | Verbatim reuse from unlicensed `better-auth/skills`; Trailmark-specific toolchain or Sentry `SECURITY_MODEL.md`. |
| `Graphify-Labs/graphify` (`0.9.128`), `adr/madr` (`bbe2ae63`), `agentskills/agentskills` (AAIF/LF donation `2026-11-04`), `open-telemetry/opentelemetry-js` (`3.1.2`), `coollabsio/coolify` (`4.7.10`), `vultr/vultr-cli` (`3.12.0`), `vercel` (`68.7.0`), `zizmor` (`1.33.1`), Google Search Central (`2026-12-01..02`), `googleads/data-manager-python` (`ba46f7ea`), `api.webstatus.dev` | Re-pinned `codebase-navigation` to `graphifyy==0.9.127` with passing live `uvx` pilot; adopted MADR rejected-options line; fixed P0 operational bugs in `vercel`, `observability-engineering`, `vps-deploy`, `vultr`, `dottask`, `google-ads-signal-engine`, `meta-ads-signal-engine`, `seo-website-builder`, `ai-traffic-os`, `copywriting`, `cross-cli`, `native-first`, `development-spec-suite`, `autolaris-h2h`, and `mengantar-api`. | Global `graphify` installers/hooks; MADR optional `type`/`tags` frontmatter bloat; speculative unverified pre-release defaults. |

## PRD conclusion

No first-party Anthropic, OpenAI, shadcn, or Kimi source above defines a
generally superior PRD schema. Claude Feature Development contributes the
repository exploration and option/review sequence; Kimi contributes an explicit
decision-loop representation. Canonical product requirements remain owned by
`prd-taskbreaker` for bounded work and `development-spec-suite` for traceable
multi-domain systems.

## Recheck triggers

Recheck this file when an upstream changes skill discovery, frontmatter,
official component commands, feature-development phases, or publishes a
first-party PRD/design workflow that materially conflicts with these decisions.
For ECC, follow the active `affaan-m/ECC` repository rather than mirrors or
snapshots whose README, license, and implementation may be out of sync.
