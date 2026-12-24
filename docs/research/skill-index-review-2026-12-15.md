# Skill Index and Router Review — 2026-12-15

Reviews `development-kit` (router), `bin/skill-map` (`skills/local/README.md`),
and `bin/system-map` (`docs/DOTFILES_SITEMAP.md`) against the repository and
current primary sources. The findings describe the state before TASK-237 (contract at
the end); this review itself had no independent review (device rule). TASK-237 was
delivered on 2026-12-15 (PASS, run `RUN-20261215T070007Z-da49fc49`, independently
reviewed). TASK-240 later renamed `system-map` to `codemap` and moved the map to the
root `CODEMAP.md`.

## Local evidence (run 2026-12-15 on `rich`)

| Check | Result |
|---|---|
| `system-map --check` | PASS, 593 tracked members |
| `skill-map --check` | PASS, 68 owned skills |
| Owned + companion skills | 71 (`skills/local` 68, `dotads` repo 3: `dotads`, `meta-ads-cli`, `meta-ads-scout`) |
| Name + description characters, all 71 | 15,327; largest description 245 (`black-magic`) |
| `codex debug prompt-input` (codex-cli 0.177.4, no `omit_skill_descriptions` in `~/.codex/config.toml`) | 146 skill entries, every one `- <name>: (file: ...)`; **no description reaches Codex** |
| Skills never named in `development-kit` or its references | 19: `astro-development`, `nextjs-development`, `storefront-development`, `workers-best-practices`, `cloudflare-one`, `sandbox-next`, `turnstile-spin`, `threejs`, `mermaid-diagram`, `tiktok-ads-signal-engine`, `hydrogen-headless-tracking`, `automated-traffic-pipeline`, 7 × `gsap-*` |
| `config/ai/evals/workflow-scenarios.json` | 26 cases, 7 `development-routing`; no should/should-not trigger set for sibling skills |

## Findings

1. **Duplicate, drifting skill index.** `DOTFILES_SITEMAP.md` §6 hand-writes a
   note for all 68 skills beside the rendered `skills/local/README.md`. Notes
   already contradict the skills: `development-kit` "CLI onboarding" (absent
   from the skill), `vultr` "Coolify deployment" (its description excludes
   Coolify install). `system-map --find` returns these notes first, so agents
   receive the stale text. It also breaks the `system-map` docstring rule
   "each collection has one index". `--check` only requires a note to exist.
2. **Companion skills are invisible to both indexes.** The three `dotads`
   skills are live in every runtime (Codex lists them) but absent from
   `skills/local/README.md` and `--find`; `meta-ads-cli` and `meta-ads-scout`
   are named nowhere in dotfiles.
3. **Codex sees names only.** Since Codex CLI 0.176.0 the initial skill list
   omits descriptions by default; implicit selection keys on the name
   (verified above). The `skill-check` Codex guard (`CODEX_DESCRIPTION_CUT=240`,
   measured on Codex 0.154) protects text Codex no longer receives. Either
   restore descriptions (`omit_skill_descriptions = false`, budget 2% of
   context) or accept name-only and rely on names plus the router. Owner
   decision.
4. **Router does not point at the domain index.** `development-kit` never links
   `skills/local/README.md`; 19 skills are reachable only through the runtime
   listing, which on Codex carries no description.
5. **No collision eval.** Overlap between sibling skills is the measured main
   selection error; the repo has no near-miss trigger cases. Candidate sets:
   `seo-website-builder`/`ai-traffic-os`/`automated-traffic-pipeline`;
   `content`/`copywriting`/`writer`; `storefront-ux`/`storefront-development`;
   `cloudflare`/`workers-best-practices`/`wrangler`; `design-taste`/
   `admin-dashboard`; seven `gsap-*`.
6. **Claude Code listing budget is unmeasured here.** 15.3k characters across
   71 skills; Claude Code drops least-used descriptions past 1% of the model
   context. Likely fine at 1M context, at risk on 200k models and subagents.
   Measure with `/doctor` before acting.

## Primary sources (fetched 2026-12-15, quoted passages verified)

| Source | Verified fact |
|---|---|
| [Claude Code skills docs](https://code.claude.com/docs/en/skills) | Listing keeps every name; descriptions dropped least-invoked first past a budget that "scales at 1% of the model's context window"; `description`+`when_to_use` capped at 1,536 chars (`skillListingMaxDescChars`); `skillListingBudgetFraction`, `SLASH_COMMAND_TOOL_CHAR_BUDGET`; `skillOverrides` `on`/`name-only`/`user-invocable-only`/`off`; `disable-model-invocation: true` removes the description from context |
| [Codex skills docs](https://developers.openai.com/codex/skills) | 0.176.0 lists names and locations only; rename vague skills (`release` → `write-release-notes`); `omit_skill_descriptions = false` under `[features]` restores them; list budget 2% of context, 8,000 chars if unknown, `skills.max_context_tokens` up to 10,000; descriptions shortened first on overflow; `agents/openai.yaml` `policy.allow_implicit_invocation: false`; symlinked skill folders followed |
| [Agent Skills specification](https://agentskills.io/specification) | `name` ≤ 64, `description` ≤ 1024; metadata ~100 tokens per skill; SKILL.md < 500 lines, body < 5000 tokens |
| [anthropics/skills `skill-creator`](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) | 20 queries `{query, should_trigger}`, 8–10 each; should-not cases are near-misses; includes "competes with another but should win"; loop splits 60/40 train/held-out, 3 runs per query, up to 5 iterations, picks `best_description` by test score |
| [arXiv 2601.04748](https://arxiv.org/html/2601.04748v1) | No competitors: 100% at \|S\|=20; one competitor per skill −7–30%; two −17–63%; "semantic confusability … rather than library size alone"; initial hierarchical-routing results supportive. Synthetic skills, GPT-4o/4o-mini, not Claude Code |
| [Vercel, 2026-01-27](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) | Next.js 16 evals: baseline 53%, skill default 53% (never invoked in 56%), skill + explicit instruction 79%, 8 KB AGENTS.md docs index 100%. Vendor eval, method not published; broad framework knowledge, not workflows |

Secondary, used only as soft support: Scott Spence activation evals
(scottspence.com, 2025-11 and 2026-02), anthropics/claude-code issues #46952
and #68135, obra/superpowers `using-superpowers` (HEAD `522986d`),
SurveyMonkey/eslint-plugin-claude `skill-listing-budget` (`96b8214`).
Subagent reports: `~/Documents/work/research/skill-index-research-2026-12-15.task-{1,2}.md`.

## Decisions

| Item | Verdict | Reason |
|---|---|---|
| Generate or drop §6 skill notes; link `skills/local/README.md` | Done | Removes the drifting duplicate (finding 1) |
| Companion skills indexed | Done, revised | `skill-map` renders the committed registry; `system-map --find` reads installed skills live; collisions already fail closed in `skill-update` |
| Every owned skill named on a router surface | Done | Findings 3–4; 31 skills were unrouted; `skill-map --check` now gates it |
| Codex `omit_skill_descriptions` | Adopted 2026-12-15 (owner) | Restored on `rich`: 75 entries arrive with full descriptions; other devices need the same `[features]` line |
| Trigger eval file in skill-creator format for collision sets | Candidate | Finding 5; manual run, token cost |
| Listing budget measurement; GSAP merge or `name-only` | Candidate | Finding 6; measure first |
| Superpowers "1% rule / MUST invoke" | Reject | Over-triggers with 70 skills; Vercel saw "MUST invoke" anchor badly |
| Convert to plugin marketplace | Reject | Symlinks serve four runtimes; namespacing not needed |
| Third-party skill indexes or routers as dependencies | Reject | Unverified, adds drift |
| Assume agents read llms.txt-style maps | Reject | Weak evidence; the sitemap stays a human and drift-check artifact |

## TASK-237 contract

Completed 2026-12-15; kept because the archived task record links here for its
contract. Start new work from it only when one of its reopen conditions is met.

- **Requirement:** REQ-SKILL-INDEX (this review).
- **Risk Level:** R1 (tooling and skill text; no live side effect).
- **Allowed Paths:** `docs/DOTFILES_SITEMAP.md`, `bin/system-map`, `bin/system-map-test`, `bin/skill-map`, `bin/skill-map-test`, `skills/local/README.md`, `skills/local/development-kit/**`, `skills/agents-bin/skill-check`, `config/ai/evals/**`, `TASKS.md`.
- **Canonical Contract Owners:** `development-kit` (routing), `bin/skill-map` (skill index), `bin/system-map` (repository map).
- **Scope:** (1) replace hand-written §6 skill notes with the rendered index, which `system-map --check` now enforces; (2) companion skills: `skill-map` renders the committed `dot-ecosystem.json` modules (deterministic on every device) and `system-map --find` reads the installed set live from `dot-eco skill-dirs`; name collisions stay with `skill-update`, which already fails closed; (3) every owned skill is named on a `development-kit` routing surface (`SKILL.md`, `references/reference-map.md`), enforced by `skill-map --check`; (4) Codex descriptions restored on this device (owner decision) and the `skill-check` premise updated.
- **Accepted Invariants:** one index per collection: owned members are linked from their canonical collection index (sitemap, `MEMORY.md`, or `skills/local/README.md`), and installed companion skills are discoverable through live lookup, never the committed map; a foreign `--root` cannot select the executable `system-map` runs (companion discovery uses the trusted installation's `bin/dot-eco` only when inspecting that installation, or an explicit `SYSTEM_MAP_DOT_ECO` override); vendored skill text is not edited.
- **Non-Scope:** renaming or merging skills, editing vendored skill text, plugin-marketplace conversion.
- **Regression Checks:** `system-map --check`, `skill-map --check`, `skill-check`, `system-map-test`, `skill-map-test`, `ai-policy-lint`.
- **Verification:** `system-map --find coolify` returns no `vultr` note contradicting its description; a skill missing from `skills/local/README.md` fails `system-map --check`; `system-map --find` lists every matching companion skill once; an unrouted owned skill fails `skill-map --check` by name; each gate is shown to catch its mutation.
- **Reopen Conditions:** an index entry contradicts its skill, an owned skill is missing from its index or the router, or an installed companion skill is not found by `system-map --find`.
- **Escalation Conditions:** a fix needs editing vendored skill text, renaming a skill, or changing a runtime's global config.

## CODEMAP

Owner request (2026-12-15): full-stack projects need what `system-map` gives
dotfiles: a table of contents of development that agents search instead of
re-scanning, kept current while development runs. Project repositories had
`ARCHITECTURE.md` (narrative, boundaries) and optional Graphify (generated
call graph), but no curated, drift-checked "where is X" map.

### Name

| Candidate | Verdict | Reason |
|---|---|---|
| sitemap | Reject | Web projects ship a real `sitemap.xml`; collides with SEO work |
| development / codebase index | Reject | "Index" means generated retrieval (Cursor indexing, `codebase-index`, embeddings); `DECISIONS.md` is already "the canonical index" of ADRs in the template |
| system map | Keep for dotfiles only | Dotfiles is a system (memory, skills, devices, commands); in a project it reads as `ARCHITECTURE.md` / `04-SYSTEM-ARCHITECTURE.md` |
| repo map | Reject | aider's term for a generated symbol ranking |
| **codemap** | Adopt: `CODEMAP.md` | matklad's ARCHITECTURE.md "codemap" ("a map of a country, not an atlas"); proposed as a root `CODEMAP.md` in [arXiv 2604.07502](https://arxiv.org/html/2604.07502) and used by community `codemap` skills |

The tool keeps its name: `system-map --root <project>` reads `CODEMAP.md`.

### Evidence that a map reduces re-scanning

[arXiv 2606.22417](https://arxiv.org/html/2606.22417v1) (Claude Opus 4.7,
SWE-PolyBench Verified + SWE-bench Pro, 91 instances, three seeds): with a
structural index vs without, resolve 50.4% vs 41.9% (p=0.003), gold file in
top 5 84.5% vs 44.3%, turns 28.3 vs 36.2, per-case cost not different; largest
gain on changes touching 3+ files. That index is generated (symbols, graph),
Go/Java/Python only, so it supports the direction, not this format. Hence two
layers: `CODEMAP.md` (curated: where a feature lives, its rules) and Graphify
(generated: who calls what).

### Design

- `CODEMAP.md` at the project root covers code; contract documents stay
  indexed by `AGENTS.md` "Sources of truth" and are not repeated.
- Separate from `ARCHITECTURE.md`: matklad revises a codemap rarely; this one
  is updated every task, so the cadences conflict.
- Coverage patterns live in the file (`<!-- codemap:coverage ... -->`); each
  member a pattern selects (file or directory) must be linked with a note.
  `--check` fails on an unlinked member, a broken link, or a note-less entry.
- `--changed <base>` lists the entries whose paths changed since `<base>` and
  the changed paths no entry covers, so an agent updates only those.
- Scaffolded by `project-init`; `AGENTS.md` template: find before scanning,
  update the map in the Definition of done.

Delivered as TASK-238 (PASS, 2026-12-15). Hardening from review: the map is
never written through a symlink or outside `--root`; Git runs with
`core.fsmonitor`, external diff and textconv disabled; `--changed` resolves its
base to a commit and reports both sides of a rename; only noted entries outside
code fences map a member; paths with parentheses (Next.js route groups),
spaces, and percent-encoding are understood.

### One name (TASK-240)

Owner decision 2026-12-15: one name in every repository. The command is
`codemap` (`bin/system-map` stays as a symlink alias until every device has
synced, then is removed); the dotfiles map moved from
`docs/DOTFILES_SITEMAP.md` to the root `CODEMAP.md`, selected as the dotfiles
profile by `<!-- codemap:profile dotfiles -->` instead of by its location.
Without `--root`, `codemap` uses the working directory's Git root when it holds
a `CODEMAP.md`, else the installation. Archive and research records keep the
historical names.
