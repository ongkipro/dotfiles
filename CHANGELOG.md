# Changelog

Dated releases, newest first. `vYYYY.MM.DD`. Repository tests and runtime
evidence outrank anything written here; where this file and `TASKS.md` disagree,
`TASKS.md` and the `.delivery/` run records are authoritative.

## 2027-01-01 — Hourly sync on long-running devices

- **`dotsync-autopull.timer`** (opt-in, Linux user timer) runs `dotsync autopull` every hour. Shell start was the only trigger, so a device whose terminals stay open for days did not sync dotfiles or the private notebook. Setup: `docs/ai-memory-sync.md`.

## 2026-12-30 — Past work can be found again

- **`ai-recall --private`** searches the private notebook, including its current device notes, alone or ranked together with `--memory`. **`--notes DIR`** searches one folder of Markdown notes, such as `~/Documents/work/research` or an Obsidian vault. Neither is written to the on-disk index.
- **A question finds its note.** Everyday Indonesian and English question words are ignored. Notes with every other word come first, then partial matches with the words they matched, and `match` says `all`, `partial`, `weak` or `none`. `--any` no longer changes anything, and `memory_recall` drops `any_term`. On 53 synthetic questions the right note was in the top three for 43; before, for 3 by default and 36 with `--any`. A second set of 28 went from 0 and 25 to 26. Notes with credentials in more shapes (JSON, `.env`, URLs, common tokens) are left out, and at most 10 excluded sources are listed next to their total.
- **Paused private memory is reported.** While private memory was paused, the router answered as if nothing was recorded. It now says `PAUSED private memory` for approved projects. The usual cause was a dotfiles tree that could not update. `dotsync autopull` now runs the notebook's own verified sync in that case, with the sync code committed on `main` only (TASK-263).
- **Ad work finds its notes.** `meta-ads.md` now also loads for `ads`, `adset`, `kampanye`, `iklan`, `roas`, `cpr`, `winning` and `audience`: about 1 in 10 of the owner's past prompts. An automatic text search for prompts without a trigger was measured and not built: it would fire on 12% of them, and these words give most of its value.
- **Obsidian** is optional and for people; agents read the Markdown directly. `docs/ai-memory-sync.md` names the two folders that must not be opened as a vault.
- **Fixed:** `ai-recall --repo` on the managed notebook skipped its read lease and wrote to the on-disk index. `dot-eco remember` blamed the note when the real reason was a missing sync. `ai-memory-route-test` failed under umask 0002.

## 2026-12-26 — Skill refresh against upstream, motion references, MCP pins

- **All 50 watched skills** were compared with their upstreams (`skill-upstream`) and the links of the 18 local-only ones were checked. Dead and moved documentation links are replaced.
- **Astro on Cloudflare**: `@astrojs/cloudflare` 15 is stable and drops Wrangler. The skill keeps existing Wrangler projects on `^14.4.11` until a migration is requested, the same rule as `cloudflare` (TASK-226). `wrangler` and `workers-best-practices` now mention `cf` 1.0 GA under that rule.
- **Cloudflare Containers**: `@cloudflare/containers` is deprecated. The references now teach the Durable Object Container API; upstream only swapped the URLs and left dead anchors.
- **Vercel CLI 69**: destructive commands take `--confirm-name <NAME>`; `-y` is deprecated there and does not work for agents.
- **Security floors**: Coolify `v4.7.13`, `@shopify/mini-oxygen` 4.5.0, `@astrojs/vercel` 12.0.2, `@astrojs/node` 11.2.0. `graphifyy` is pinned to 0.9.133 after its pilot passed. Mermaid guidance covers v13.
- **`design-taste`**: new `motion-library.md` (Motion API rules) and `animation-vocabulary.md` (loose descriptions to effect names), interruption checks in `motion-craft.md` and `ui-validation`, and a review of Rewamp UI (reference only: unclear licence, unsafe CLI in shadcn projects).
- **`ai-ask review --png-manifest`**: sends 1–8 hash-checked PNG screenshots to the Neon review route, without tool access. Usage: `cross-cli`.
- **Changes wanted from another repository**: project sessions capture lessons with `ai-learn` and edit dotfiles only after the owner agrees (`continuous-learning` §4).
- **MCP pins**: `@playwright/mcp` 0.0.88, `mcp-remote` 0.19.1, `@upstash/context7-mcp` 4.9.20.
- **Fixed**: `ai-policy-lint` failed because `dotmemory-sync-test` was missing from `runtime-commands.txt`.

## 2026-12-24 — CodeGraph as an optional navigation lane

- **`codebase-navigation`**: added a pinned, on-demand CodeGraph CLI lane for TypeScript/JavaScript next to Graphify, a table for choosing between them and `rg`, and `scripts/check-codegraph-pilot.py`. No MCP server, hook, daemon, or installer. Measurements: `docs/research/codegraph-review-2026-12-24.md`.
- **Fixed**: the skill no longer recommends `graphify tests`, which reports "no tests found" for tested TypeScript functions.
- **`codemap --owners [PATH...]`** (new): the entry, and so the rule, that covers each path, from arguments or stdin: `rg -lw name | codemap --owners`. `--find` with a path named the right owner only about half the time.
- **`codemap --find`** prints up to three files whose text matches after the map entries. JSON output and exit status are unchanged.
- `.codegraph/` is ignored globally.

## 2026-12-24 — Repository is public again

- The repository is **public** again, so pulling no longer needs GitHub authentication. This replaces the private note under 2026-12-23. Details: `docs/repo-visibility.md`.

## 2026-12-24 — Finish retiring Devin CLI

- CI on `main` failed because `dotsync-test` and `installer-link-test` still expected the Devin wiring that `dotsync` and `install.sh` had dropped. `install-macos.sh` and `skill-update` drop it too, and the tests now fail if an installer or `dotsync` wires Devin again.
- README, `CODEMAP.md`, install guides, diagrams, and skills list five runtimes. The Git and package guards no longer speak Devin's format, and `ai-hooks-install --runtime devin` is gone.
- **On a device that still has Devin CLI**, its old hook now blocks every shell command it runs. Nothing is removed automatically: ask any other AI CLI on that device to clean it with the steps in `config/ai/memory/environment-ai-runtimes.md`.

## 2026-12-23 — Codemap audit: stale documents and small tool fixes

- Audited the repository against `CODEMAP.md` and corrected statements that no longer matched the code: the map, README, `STATUS.md`, `TASKS.md`, install guides, OMP/Pi references, durable and project memory (Indonesian project notes are now English), and skill references. Broad memory triggers (`rich`, `role`, `profile`, `target`) no longer route unrelated work.
- **`ai-capacity apply`** also writes `ai.slice` (CPU and IO weight 20): `ai-heavy.slice` sits inside it, so its own weight never competed with terminals. Run `ai-capacity apply` once per Linux device.
- **`project-check`** reports FAILED (exit 1) before UNVERIFIED when a check failed. **`ai-ask`** counts attachment bytes, so a cut non-ASCII file always carries the truncation notice. **`ai-memory-harvest`** no longer recreates a candidate that was already reviewed.
- **`ai-doctor`** reports a killed hanging command as a timeout, and its Perl fallback no longer reads a signal death as success. **`dev-freeze`** restore steps work for a detached HEAD. **`project-init`** counts `CODEMAP.md` as part of the contract.
- **`shopify-content-helper`** reports missing tags instead of stopping; **`tmux-battery`** no longer shows "not charging" as charging on macOS; `dot-eco` names `skill-update` in its follow-up command; the UI tools find Playwright's Chromium on macOS (path tested with a fixture, not on a Mac).
- **Hooks (TASK-261)**: `git-guard` now also screens commands split over lines, after shell keywords, after a here-string, and behind quoted separators or comments. `pkg-guard` treats a newline as a command separator (`npm install` followed by another line is no longer denied, an unknown package on a later line is), checks installs inside `( )` and `{ }`, alias targets, and scripts written by a heredoc and then run; a slow registry can no longer outlast the hook timeout. A heredoc body it cannot classify is still split only at `;`, `&` and `|`. `post-edit-lint` handles Codex `apply_patch`.
- **Secrets and delivery (TASK-261)**: `secrets-env` no longer prints a malformed line; `security-check` recognises PKCS#8 private keys. `ci-local` does not stamp a partial run (`--job`, `--workflow`) as a full pass; stamps written earlier by partial runs stay until deleted. `diff-risk` rates both sides of a rename. `ai-deliver` stops `BLOCKED` for hand review when a change is 61,440 bytes or more, is binary, or cannot be shown by `git diff`, and shows the reviewer staged content that differs from the worktree.
- **Review**: PRD/ADR cold reviews by another AI now need the owner's approval first.
- **Removed 44 superseded files** (all in Git history): six old audits and blueprints in `docs/`, the retired OMP routing, model, agent and overlay files, 18 device reports replaced by newer ones, and three archive files. The MCP admission rules moved to `config/ai/README.md`. The Shopify repository map was rechecked against GitHub.
- The repository is **private** since this date: each device needs GitHub authentication to pull (`gh auth login && gh auth setup-git`), and Actions minutes count against the plan.

## 2026-12-22 — `teman` launcher

- New `bin/teman` (+ `teman-test`): `teman [N]` opens tmux session `main` or `terminal-N` on the `teman` desktop and reconnects after a dropped connection (ssh exit 255 only); `teman tunnel [port...]` forwards its localhost ports over a separate connection; `teman ls` lists sessions.

## 2026-12-22 — Claude 5.6 adoption, 9Router 0.6.5 catalog alignment, and per-device sync runbook

- **Pi 5.6 & pruned 9Router catalog (`config/pi/settings.json`, `config/pi/models.template.json`, `config/pi/README.md`, `bin/pi-9router-restore`, `bin/pi-9router-restore-test`)**: switched daily Claude rows and `reviewer`/`researcher` subagent overrides from disabled `cc/claude-{opus,sonnet}-5-5` to `cc/claude-{opus,sonnet}-5-6`; retired `cc/claude-opus-5-5`, `cc/claude-sonnet-5-5`, and `cx/gpt-6.1-sol` in `pi-9router-restore`; bumped pinned `pi-subagents` `0.90.0` → `0.91.0`.
- **Pi compaction fix for 9Router 0.6.5 split windows (`config/pi/settings.json`, `bin/pi-9router-restore`)**: 9Router `0.6.5` reports standard `cx/gpt-6.{2,3}-astra` at `272K` and `cx/gpt-6.2-sol` at `500K` separately from `[1m]` (`1.05M`), so the earlier `reserveTokens: 750000` made standard rows compact every turn. Removed `cx/gpt-6.{2,3}-astra` overrides (uses Pi default reserve), set `cx/gpt-6.2-sol` and `cx/gpt-6.1-terra` to `200000` (`300K` trigger), set daily 1M `cc/*` rows (`opus-5-6`, `sonnet-5-6`, `fable-5-2`, `haiku-5-5`) to `700000`, and taught `pi-9router-restore` to prune exact stale `750000` entries while preserving custom device overrides.
- **Pi `[1m]` & `-review` variant sync (`bin/pi-9router-sync.js`)**: normalize `cx/*[1m]` and `cx/*-review` suffixes to their base Codex slug (with `gpt-6.3-astra` fallback in `CODEX_LEVELS_FROM`) so all 14 active `cx/` rows inherit official `thinkingLevelMap` and `compat` from Pi `1.11.0`.
- **Cross-device sync runbook & registries (`config/ai/project-memory/omp-pi-9router-runbook.md`, `devices/rich.md`, `devices/ongkis-MacBook-Air.md`)**: recorded the full per-device sync checklist (Pi `1.11.0`, OMP `19.8.9`, Codex `0.179.0` 9-model active `cx/` catalog + stale `auth.json` refresh-spam fix, Claude Code `2.1.355`, `agy 1.6.2`, `devin`) verified on `rich` and `ongkis-MacBook-Air` so remaining devices (`dot`, etc.) can run the same update pass cleanly.

## 2026-12-21 — Slim MCP/Pi footprint and support both Google AI Ultra and Antigravity (`agy acp`)

- **MCP slimming (`ai-mcp-sync`, `config/ai/mcp-servers.json`)**: `astro-docs` uses native streamable HTTP (`url: https://mcp.docs.astro.build/mcp`) in Pi, OMP, and Codex instead of `mcp-remote`, and npm-backed stdio servers (`playwright`, `context7`, and the stdio fallback `mcp-remote`) launch via `ai-mcp-sync --exec <pkg>@<ver>` (cached pinned install under `~/.cache/ai-mcp-npx/`, replacing Python in-place with `os.execv(node, ...)` so zero `npm exec` / `sh` wrapper processes remain resident), preserving TASK-257 device keep exceptions.
- **Pi runtime & dual Gemini providers (`config/shell-tools.sh`, `config/ai/adapters/pi.md`, `config/pi/settings.json`, `bin/pi-9router-restore`, `bin/ai-ask`)**: `pi()` no longer auto-appends `~/.config/ai-local/device.md` (stays on-demand like other CLIs); default thinking level set to `high` and `rewind.retention` bounded to `500` / `14` days; tracked `enabledModels` and `compaction.modelOverrides` carry both `google-ai-ultra/gemini-4-{neon,carbon,hydrogen}` and `antigravity/gemini-4-{neon,carbon,hydrogen}` (gated per device by `pi auth check` and `agy` + `~/.gemini/antigravity-cli` readiness in `pi-9router-restore`); `ai-ask pi` passes `-e .../pi-antigravity/src/index.ts` when installed.

## 2026-12-17 — Pi compacts the 1M-window models at about 300K context

- Measured over a week of Pi sessions on ongkis-MacBook-Air: context reached a median 123K and a p90 715K tokens per call, and Opus 5.5 turns took a median 5.6s under 100K, 10.0s at 100-300K, 12.8s at 300-600K and 17.1s above 600K (Fable 5.2 alike). Pi compacts only near the window (`contextWindow - 16384`), so long sessions ran most of their turns at the slow end.
- `config/pi/settings.json` now carries `compaction.modelOverrides` for the daily 1M-window rows (`cc/` Opus, Sonnet, Fable; `cx/` GPT-6.2 Sol, GPT-6.3/6.2 Astra; Google AI Ultra Gemini 4 Neon), each `reserveTokens` = catalog window - 300K. `pi-9router-restore` adds the block where a device has no `compaction` key; `pi-9router-restore-test` fails when an override names a model outside `enabledModels`.

## 2026-12-16 — A pull rewires each device's AI CLI hooks (TASK-246)

- `dotsync` (background autopull and `dotsync pull`) now also runs `ai-hooks-install` for each AI CLI already set up on the device (Claude Code, Codex, Antigravity, Devin), next to context, skills, MCP, and Pi config. A new hook such as `codemap-brief` therefore reaches every device on its next pull, with no agent action; no hook file is created for an absent CLI, a failed install fails the reconciliation by name, and Codex's one-time trust in `/hooks` stays manual. This replaces TASK-245's "run `ai-hooks-install` once per device".

## 2026-12-16 — `codemap` is active while development runs (TASK-245)

- A fresh or cleared Claude Code or Codex session in a repository with a `CODEMAP.md` starts with `codemap --brief` (new `codemap-brief` SessionStart hook). Compact and resume get the map's check status and what the work since HEAD asks of it through `resume-brief`. Pi gets the brief as a prompt section from the tracked `codemap-brief.ts` extension, once per session. A direct `delivery-ledger start`, from any runtime, names the map on stderr (`ai-deliver` keeps its workers' ledger output to itself). All of it is read-only and capped, silent in a repository without a map or at `$HOME`, and a failing or slow `codemap` changes nothing else.
- Devices: `dotsync` applies the Pi extension; Claude Code and Codex need `ai-hooks-install` (and `--runtime codex`) once, and Codex asks to trust the new hook in `/hooks`. Codex's hook sources include `startup` and `clear` (`codex-rs/hooks/src/events/session_start.rs`); openai/codex#23817 reports the hook not firing after `/clear`, and no live Codex session was run here.
- Evidence: `docs/archive/TASKS-index-2026-12-15.md` (TASK-245), `config/ai/hooks/codemap-brief.test.sh`, `bin/pi-extensions-test`.

## 2026-12-16 — `codemap` is correct and cheap to consult (TASK-244)

- A project map's inventory lists members per coverage pattern only, so a ledger run or a new file under a linked module no longer makes a current map stale; `--check` reports the file coverage instead. Inside a Git repository without a map, every mode stops with "not adopted" rather than reading the dotfiles map, which a check would have passed for that repository; outside any repository, or in a stray one at `$HOME`, the dotfiles map is still used.
- A link inside a top-level fenced code block is no longer checked, and a link that leaves the repository is named instead of counting as the same path inside it. `--find` reads only the page. `--changed` skips `.delivery/` evidence and lists each change once.
- New `--brief [BASE]` (at most 2,000 characters: the map, its Quick find, its check, what changed) for session and task starts, and `--audit DIR...` (missing, failing, current): on 2026-12-16 none of the 57 repositories under `~/Projects` had a map. The project template also covers `src/*`, `app/*`, `apps/*`, `packages/*`, `services/*`, and `workers/*`, ignores dotfiles, Markdown, `*.lock`, `pnpm-lock.yaml`, and `package-lock.json` at any depth, and links `ARCHITECTURE.md` and `AGENTS.md` for the system and the development records.
- Evidence: `docs/research/codemap-auto-2026-12-16.md` (comparable tools and what was adopted or rejected), `docs/archive/TASKS-index-2026-12-15.md` (TASK-244).

## 2026-12-16 — `ci-local` passes on dotfiles (TASK-243)

- `ci-local` had never passed here, so every push waited on hosted CI. Now it does: `heavy-run` uses a systemd scope only when the user manager reports running or degraded (a container prints `offline`), the memory-link suite reports its two file-mode cases as PARTIAL under root instead of failing, the hooks test no longer guesses its checkout from a directory name, and the derived act image carries PyYAML and a pinned Playwright Chromium, tagged by a hash of its recipe so a changed recipe rebuilds.
- act races when one action is cloned for several matrix jobs at once, so `ci-local` runs one job at a time and, where its literal values allow, a single-job matrix once per value; every value must run a job, a caller's `--matrix` turns the split off, and `--job` cannot select a deploy job that discovery skipped. `bin/_ui-cdp.mjs` drops Chrome's own sandbox only as root with `UI_CDP_NO_SANDBOX=1`, which the `ci-local` image sets; `ci-local` passes it to no job run on the host.
- Evidence: `docs/archive/TASKS-index-2026-12-15.md` (TASK-243), run `RUN-20261215T153247Z-ce4c5917`, which contains the independent review records (GPT-6.2 Sol).

## 2026-12-15 — One code map (`codemap`), skill index and router repair (TASK-237 to TASK-242)

- **Skill index (TASK-237):** the hand-written per-skill notes in the map drifted from `SKILL.md` and are replaced by a link to the rendered `skills/local/README.md`, which the map gate now enforces. `codemap --find` also searches installed companion skills (`dot-eco`). 31 owned skills were never named by the `development-kit` router; all are routed now and `skill-map --check` fails on a gap. Codex 0.176+ lists skills by name only: `skill-check`'s premise is updated and `ai-doctor` warns until `[features] omit_skill_descriptions = false` is set.
- **CODEMAP for projects (TASK-238, TASK-239):** a project's root `CODEMAP.md` is its table of contents of code: coverage patterns, `codemap --check` (unlinked member, broken link, entry without a note), `codemap --find`, and `codemap --changed [BASE]` (the most specific entries to re-read and the members to add after a task). `project-init` scaffolds it; the `AGENTS.md` template, `full-stack-development` and `codebase-navigation` search it before scanning and update it in the Definition of done. Hardened from review: no write through a symlink or outside the root, repository Git config cannot run a program, renames report both sides, Next.js route groups, spaces and percent-encoding in paths are understood.
- **One name (TASK-240):** the dotfiles map moved from `docs/DOTFILES_SITEMAP.md` to the root `CODEMAP.md` (`<!-- codemap:profile dotfiles -->`), the command is `codemap`, and `bin/system-map` stays as an alias until every device page shows the rename (rule in `CODEMAP.md`). CI path filters include `CODEMAP.md`.
- **Device pages (TASK-241):** `device-register` records the dotfiles commit and whether `~/.local/bin/codemap` links `bin/codemap`, so the alias removal is decidable. `codemap-test` holds as root (TASK-242).
- Evidence: `docs/research/skill-index-review-2026-12-15.md`, `docs/archive/TASKS-index-2026-12-15.md`; every task passed independent review (GPT-6.2 Sol) and hosted CI.

## 2026-12-14 — Opt-in MCP servers follow the device's module choice (TASK-253)

- A server in `config/ai/mcp-servers.json` may name a dot-eco module (`"module": "dottask"`). `ai-mcp-sync` asks `dot-eco status --json` and installs it only where that module is enabled; elsewhere it removes the entry it would have written (same command or URL) from each runtime's user scope, keeping a foreign same-name entry and Claude project scopes. If module state cannot be read, gated entries are left as they are and the sync fails. A `Device modules` line reports the decision, and `dot-eco enable|disable` prints the follow-up command.
- `dot-eco` now refuses a device opt-in file (`~/.config/ai-local/ecosystem.json`, or `DOT_ECO_LOCAL_CONFIG`) that is present but unreadable (a directory, a dangling link, behind a parent that is a file or a dangling link) or whose `enabledProfiles`/`enabledModules`/`disabledModules` are not lists of strings (`null` included), instead of silently falling back to the default profile (a string `"enabledModules": "dottask"` used to become a set of characters). Only a genuinely absent file means "not opted in". Every `dot-eco` command, and therefore `dotsync`, reports the broken file until it is fixed.
- `dottask` is the first gated server: devices that never opted in (the default `workstation` profile) no longer start an MCP server that fails at launch with "repo CLI not found". **A device that uses the local `dottask mcp` runs `dot-eco enable dottask` once**, then `ai-mcp-sync`, or the next `dotsync pull` removes it there.

## 2026-12-14 — Pi starts on Gemini 4 Neon xhigh

- Owner choice: the tracked Pi baseline (`config/pi/settings.json`) now starts on `google-ai-ultra/gemini-4-neon` at `xhigh` thinking and lists the Google AI Ultra Gemini 4 Neon/Carbon/Hydrogen rows in `enabledModels`. Restore still keeps a device's own default and skips Ultra rows where that provider is not authenticated. OMP keeps its empty tracked reference; its `default: google-ai-ultra/gemini-4-neon:xhigh` stays a device choice in `~/.omp/agent/config.yml`.

## 2026-12-07 — Codex goes through the shared gateway on owner devices (TASK-232)

- Temporary owner rule: every owner device routes Codex through the shared gateway. `ai-doctor` now reports Codex as ready from its configured provider rather than from a ChatGPT login file, and warns with the fix when it is not routed through the gateway. Dotfiles still never writes the Codex config.

## 2026-12-07 — Backup also carries SSH keys and project env files (TASK-231)

- `ai-local-backup create` now adds `~/.ssh` and every `.env`, `.env.*` and `.dev.vars` under `~/Projects` (skipping `node_modules`, `.git`, build output in `dist`/`.wrangler`, and example/sample/template files) to the same encrypted archive, under their path relative to `$HOME`. CLI login stores are deliberately not copied. A symlink to a single key or env file inside those folders is not followed (marked lazy; accepted by the owner).

## 2026-12-07 — Encrypted backup of the device-local store (TASK-230)

- New `ai-local-backup`: `init` creates an `age` key pair (private key written once, outside the store and outside any Git checkout, never printed); `create` streams `~/.config/ai-local` through `tar` into `age` so no plaintext touches disk, leaving out rebuildable caches; `verify` lists an archive without extracting; `restore` authenticates the whole archive first and only writes into an empty directory. No network or cloud call; copy the `.tar.age` file anywhere.
- Checks pass; the one remaining review finding (a key directory inside a bare Git repository is not detected) was accepted by the owner.

## 2026-12-07 — macOS mutation sweep on demand (TASK-229); task closures

- `Core runtime` gained a `workflow_dispatch` choice input `mutation_subject`: it runs only `mutation-sweep --subject <name>` on macOS with `/bin/bash` 3.2 first on `PATH`; push, pull request and schedule runs are unchanged. The first sweep of `vps-pgdump` confirmed the bash-3.2-only mutant is killed and found four untested guards; `vps-pgdump-test` now kills them (TASK-097, subject fully covered on macOS).
- Closed: TASK-143 (not reproduced on hosted macOS, owner decision), TASK-156 (owner-accepted heuristic gaps), TASK-158 (CORE reply-language default). Still open: TASK-089 (needs a device with an OMP model registry), TASK-097 (`dotsync`/`mutation-sweep` beyond the cap), TASK-148 (planning).

## 2026-12-07 — Memory routing precision and reply-language default (TASK-156, TASK-158)

- Changed paths alone no longer select memory for an arithmetic question, and a negation after a project name ("tokophi jangan dipakai") no longer opens that project's notes. Residual word-list gaps accepted by the owner.
- `CORE.md`: casual Indonesian is the default reply language; an explicit request for another language (e.g. English to forward to a vendor) wins. Writer references now report what the user confirmed instead of claiming they understand, and treat the Malay-leak list as a prompt to check context.
- Memory hygiene back to zero findings; the DOKU/senangPay note re-verified against primary sources.
- TASK-089 stays open: `omp-effective-routing-test` skips its validation without an OMP model registry, so its CI pass is not evidence.

## 2026-12-06 — ai-deliver on macOS (TASK-228); macOS CI evidence for TASK-096

- `ai-deliver` crashed while stopping a worker on macOS: `os.killpg(pgid, 0)` answered `EPERM` for a group left with only zombies. The group is always the supervisor's own, so `EPERM` now counts as gone.
- Stock macOS has no GNU `timeout`, so a bound check ran without its limit. `ai-deliver` now falls back to `gtimeout`, then to a Perl parent that stops the whole group.
- Hosted Core runtime CI on Linux and macOS is green (run `47631569108`); the same run closes the pending macOS evidence for TASK-096 (`dotpush-test`, `dotsync-test`).

## 2026-12-06 — Installers wire the Devin Git guard (TASK-227)

- `install.sh` and `install-macos.sh` now run `ai-hooks-install --runtime devin` when the `devin` command exists, so a fresh device no longer needs the manual step from TASK-225. A device without Devin gets no Devin config file. `read_config_from.claude: false` is still set by hand; `ai-doctor` warns until it is.
- Checks pass. The independent review did not approve in 9 rounds; its last finding needs a poisoned Bash hash table and was accepted by the owner as an open gap.

## 2026-12-06 — Skill guidance follows the installed project (TASK-226)

- Hydrogen skills choose the generation from the storefront's lockfile and installed exports instead of a stated npm `latest`; undated version claims were removed (on 2026-12-06 `latest` is `2026.10.4` and the `2026-04` tag is `2026.4.9`). A project already locked to Classic Hydrogen is a migration, never the "add Hydrogen" path. Tracking verification names the event per cart action and requires a destination check with consent denied and granted.
- Cloudflare skill: an existing Wrangler project stays on Wrangler until migration is requested; a project with no established CLI defaults to `cf`; partial comparison with upstream recorded in `.local-fork`.
- `config/ai/memory/skills.md` separates the operator profile from the owned skill catalog and points to the runtime-wiring source instead of repeating it.
- Checks pass. An independent reviewer ran 9 rounds without approving; every finding was applied, the last two without a re-review, and the owner accepted completion on that basis.

## 2026-12-06 — Devin CLI runs the Git guard (TASK-225); memory budget restored

- Devin CLI supports `PreToolUse` hooks, but dotfiles wired none, and the Claude Code entry (matcher `Bash`) never matches Devin's `exec` tool. `ai-hooks-install --runtime devin` now merges the `git-guard` entry into the `hooks` key of the Devin user config and touches no other key. Devin cannot ask, so the guard blocks force-push, `--amend`, and destructive refspecs where Claude Code would prompt; a missing or failing guard blocks too.
- `ai-doctor` reports the Devin wiring and warns when `read_config_from.claude` is not `false` (the shared policy would load twice).
- Review: an independent reviewer did not approve TASK-224 or TASK-225 after many rounds; remaining findings concern exotic input, races and hostile tooling, and were accepted by the owner as open gaps listed in the archived contracts. Both ledger runs record the owner's acceptance, not reviewer approval.
- `config/ai/memory/preferences.md` had grown past the router's byte budget, so it could no longer be selected and `ai-memory-route-test` failed; the newest rule was tightened and moved out of the nested language list.

## 2026-12-05 — ai-learn import refuses unknown labels; shadcn-ui and continuous-learning corrections (TASK-224)

- `ai-learn import` merged an unknown label line (`Owner: …`) into the preceding field, so it ended up inside `Regression check`. An unindented `Label:` line inside a field that is not a known field now stops the import and names the label and line; indented lines, fenced lines, plain bullets in a non-bullet block, URLs and times stay content. New `ai-learn-test` cases fail without the guard.
- `shadcn-ui`: `info --json` keys corrected (`project.rsc`, `project.tailwindCss`, `config.*`; no `packageManager`), Base UI links use `buttonVariants` on `<a>` (Base UI `Button` always applies `role="button"`), Slider takes an array on both bases, `init --defaults` is `base-nova`. Re-checked on `shadcn@4.24.0` and the official docs.
- `continuous-learning`: an intervention that stops the symptom counts as root-cause proof; a secret pasted by the user is never repeated and must be rotated; `import` label rules documented.

## 2026-12-05 — ai-deliver independent of the locale's text encoding (TASK-223)

- Under a non-UTF-8 locale (e.g. Latin-1) or `PYTHONUTF8=0`, `ai-deliver` crashed writing its first worker prompt (`UnicodeEncodeError` on `—`). It now re-executes itself in Python UTF-8 mode (same pid) when it lacks it, and always hands `PYTHONUTF8=1` to its Python children (`resume-brief`, the ledger) — also when the supervisor itself was started with `-X utf8`, where children would otherwise inherit `PYTHONUTF8=0` and refuse a non-ASCII `TASKS.md`. `ai-deliver-test` runs its own decoding in UTF-8 mode.
- Plain `LC_ALL=C` was never affected: Python enables UTF-8 mode there by itself (PEP 540). The earlier note that the suite "fails under `LC_ALL=C`" was wrong — that run also forced `PYTHONUTF8=0`.
- Evidence: the whole suite passes with `LC_ALL=C PYTHONUTF8=0` (new required check `ai-deliver-test-legacy-locale`); with the guard disabled, 29 cases fail; a new case for the `-X utf8` path fails when children are not given UTF-8 mode. Independent Codex review via 9Router: 4 rounds, final APPROVE.

## 2026-12-05 — Maintenance

- `config/mise-config.toml`: `age` pinned to 1.4.0 instead of `latest`, like every other tool.
- `mengantar-api`: verify the host that actually serves partner routes and never follow redirects; a followed 301 replays a signed POST as a GET to another host (observed 2026-12-03).

## 2026-12-05 — ai-deliver records the provider Codex is routed through (TASK-222)

- `ai-deliver` took the Codex provider from a fixed table (`openai`); on devices where Codex runs through 9Router, every Codex worker and reviewer event named the wrong provider. It now reads the top-level `model_provider` from `$CODEX_HOME/config.toml` (default `~/.codex`), falling back to `openai` when absent or unreadable (`unavailable: …` when Python lacks `tomllib` or the value is `none`/`unknown`, which the ledger refuses). The provider is read when the ledger run starts and when the reviewer launches; changing Codex's route in the middle of an objective is not detected. New `ai-deliver-test` case; live probe on this device returns `9router`. Independent Codex review via 9Router: 12 rounds (exact-value recording, unreadable/invalid/FIFO configs, argv limits, locale-independent read), final APPROVE.
- Finished ledger runs are hash-chained and stay as recorded; the affected TASK-220/221 review events are corrected in their CHANGELOG entries.

## 2026-12-04 — DTCG design tokens only where tokens cross targets (TASK-221)

- `design-taste` theming: CSS custom properties stay the default; a DTCG Format Module 2025.10 token file (Final Community Group Report, not a W3C Standard; `$value`/`$type`, `{group.token}` references, `.tokens.json`, object colour values) becomes the source of truth only when tokens must reach two or more targets. Generated CSS is never hand-edited; `DESIGN.md` keeps decisions and points to the file.
- Cold-reviewed by Codex via 9Router (`cx/gpt-6.2-sol`; ledger records provider `openai` in error) over 8 rounds to APPROVE.
- Verified while writing: Style Dictionary's own docs say 2025.10 is not fully supported yet (work in progress in v5), so the guidance requires checking the installed version and recording the format version. The research note's earlier "W3C … Style Dictionary v5 builds platform outputs" wording was corrected.

## 2026-12-04 — Markdown kit: requirements deltas, cold document review, drift pass (TASK-220)

From GitHub research (`~/Documents/work/research/md-development-kit-2026-12-04.md`): the local kit already covers PRD/EARS, MADR ADRs, spec suites, Mermaid/C4 and `DESIGN.md`; no framework was installed. Three verified gaps were closed inside existing owners:

- `prd-taskbreaker`: changes to an accepted `PRD.md` are a requirements delta inside it — propose (`Status: Proposed`, `Proposed change:` markers, accepted behavior stays in force), review, then accept in one edit (`Superseded by REQ-NNN`, `Removed — <reason>`, `Change log` row). `PRD.md` stays the single current truth; no `openspec/` tree (pattern from Fission-AI/OpenSpec, MIT).
- Cold review: R2+ PRDs and ADRs are reviewed by a runtime that sees the documents, not the conversation (`ai-ask --attach`, read-only; staged drafts outside Git use claude or agy) before owner acceptance (pattern from google/elephant-goldfish-model, Apache-2.0).
- Drift pass: before updating, accepted docs are compared with code and each item classified (matches / doc stale / code diverged / not built / unverified) — report first, edit after the owner decides.
- `check-traceability.py --standalone`: `REQ003` (a supersession must read `Superseded by REQ-NNN` and end at an accepted or removed requirement; cycles rejected), `REQ004` (removal needs a reason), `TASK006`/`TASK007` warnings (task on a retired or still-proposed requirement). Status comes from a requirement's own field (CommonMark list nesting, comments and code spans respected) or a `Status` column; delivered (`Implemented`/`Verified`) requirements are not asked for an open task. Findings on all 41 real standalone PRDs under `~/Projects` and `~/Documents/work/prd` are identical to the previous validator.
- Evidence: the change was itself cold-reviewed by Codex (routed through local 9Router, model `cx/gpt-6.2-sol`; the ledger review event records provider `openai` in error) over 20 rounds (round 1: 6 must-fix; later rounds progressively rarer Markdown cases; final APPROVE), every finding fixed with a regression test; validator mutations each caught. Cold review also caught that this task had overwritten `adr-record/.upstream`; restored with its original scope and date.

## 2026-12-04 — Codex workers under Ubuntu's user-namespace restriction (TASK-219)

- `config/apparmor/codex-sandbox`: AppArmor profile granting `userns` only to the Codex CLI binary (the global `apparmor_restrict_unprivileged_userns` stays on). Installed on this device with owner approval.
- Live: Codex 0.173.0 completed the same two-task ai-deliver objective that was BLOCKED before (61 s, 274k tokens, integration PASS; files and checks verified independently; nothing staged or committed). Sandbox writes outside the workspace stay denied. Claude Code and Codex have now both completed a live objective.

## 2026-12-04 — `ai-deliver`: one authorization, the whole task graph (TASK-217, TASK-218)

- `resume-brief --json` (TASK-217): the same derivation as the text brief — `ledger_index()` and `task_queue()` were extracted so both outputs read one code path; contract fields come from `ai-policy-lint`'s parser. Unverifiable ledger evidence exits 2 with no task states. Text output is byte-identical on this repository.
- `ai-deliver` (TASK-218): a supervisor that runs an owner-authorized objective through its accepted `TASKS.md` graph without "continue" prompts. One worker at a time per repository, only in a linked worktree, through `ai-ask --write --json` (Claude Code, Codex) or an `exec` worker. Completion is ledger `PASS` with every contract check executed against the current surface plus a final integration run; worker exit codes and summaries are never completion. It retries with failing-check feedback, recovers timeouts, crashes, early exits and orphaned workers after a supervisor crash, blocks on contract/ADR changes, missing review, provider limits and foreign ledger runs, and supports status, pause, resume, cancel and dry-run. It never stages, commits, pushes, deploys or reads secrets. See `docs/ai-deliver.md`.
- `ai-ask --json` (claude: `--output-format json`; codex: `--json`) gives the supervisor cost and token telemetry.
- `ai-deliver-test`: 30 deterministic fault-injection cases (the 18 required scenarios plus cancel, preflight, worker blockers, owner's dirty work, and eight review regressions) with fake workers in disposable repositories; eleven mutations of its gates (DONE marker, governance digest, integration, lock, provider-limit accounting, check failures, run ownership, recovered PASS, run release, baseline fingerprints, run adoption) are each caught.
- Independent review (separate agent, round 1: CHANGES) found six defects, all fixed with a regression case each: a worker could swap the ledger run and have someone else's run certify the task; recovery discarded a PASS it found; CANCELLED/FAILED stops left the ledger run open; `cancel` could overwrite a finished objective; an accepted contract change kept the old-boundary run; the feedback re-run of a failing check ignored the time limit. Fixing them exposed a seventh: the owner's own uncommitted files always blocked integration. Round 2: APPROVE; its three optional nits were also fixed with cases (detached supervisor shown as running, crash-window run adoption, a worker-forged PASS rejected on recovery). Round 3: CHANGES — prefix-based adoption let a worker-started run for another task be adopted with a `**` boundary; adoption now needs the intent saved before `ledger start` and a boundary identical to what `start_run` binds. Round 4: APPROVE.
- Live runtime evidence (disposable two-task objective with a dependency): Claude Code 2.1.336 completed both tasks on the first attempt, integration PASS, $0.58 reported cost. Codex 0.173.0 on `rich` did not complete: its `workspace-write` sandbox cannot start (`bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`, `kernel.apparmor_restrict_unprivileged_userns=1`), so the worker reported BLOCKED, ai-deliver stopped without burning retries and blocked the dependent task. Codex parity is not claimed until a device whose Codex sandbox can write completes an objective.
- Limits: sequential only; Claude Code workers edit in `acceptEdits` and cannot run shell commands (ai-deliver runs the checks); a task that edits a file an earlier task produced needs independent review, by ledger rule.

## 2026-11-23 — Skill audit (77 skills), REA 6.10.1, CI fix, Docker live-restore

- Skill audit, three rounds: stale facts, dead links and versions re-checked against the real packages and CLIs.
  - `hydrogen-*`, `headless-shopify`, `storefront-development`: Hydrogen 2026.10.3 (Classic 2026.4.8). `hydrogen-headless-tracking` corrected: ShopifyScripts props, consent modes, `setup()`, `getTrackingValues()`. Each was type-checked against `@shopify/hydrogen@2026.10.3`. The seven unreferenced blueprints moved to `references/archive/`.
  - Upstream forks merged: `stripe-best-practices`, `workers-best-practices`, `durable-objects`, `cloudflare-email-service`, `cloudflare-one`.
  - The `cloudflare` fork keeps `verified: 2026-10-02`; only one link divergence was recorded, because a full re-sync needs its own 3-way merge.
  - Smaller fixes: `vercel` (`--wait` timeout exits 1), `meta-ads-cli` (`facebook-business<27.0`), `mermaid-diagram` (`System_Ext`), `shadcn-ui` 4.23.0.
  - New `.upstream` watches for the Meta, TikTok, Google signal skills and `shopify-development`.
- `black-magic` synced from tag `rea-agents-6.10.1` (not main, which documents features the release lacks): skill v55 → v63, new `desktop-build.md`, upstream dead links 23 → 0.
- `rea-skill-sync` no longer erases local `.local-fork` notes and no longer rewrites the description. It reads both command-name file layouts and records `unknown` instead of a partial count. Its test no longer hard-requires PyYAML.
- `skill-upstream`: a ref pinned to a full SHA no longer reports CURRENT while upstream has moved on.
- CI: `dotads-meta-test` built its adapter fixture from a hard-coded runtime list and failed once `ai-memory-link` added `devin` (run 45049081684). It now reads `config/ai/adapters/`; a mutation that restores the old list fails again.
- `rich`: Docker `live-restore` on via reload, with no container restarted (`docs/linux-maintenance-log.md`). `vps-deploy` gains the patch-only caveat.
- CI: `dottask-test` passed the repo root that `ai-doctor` supplies on to `unittest.main()`, which read it as a test name (run 45104136294); it now uses `argv=[sys.argv[0]]` like the other Python tests.
- `rich`: Docker Engine 29.9.3 → 29.10.0 (containerd.io 2.4.2-4) after a verified backup; with live-restore every container kept its PID through the daemon restart.

## 2026-11-20 — Full-repository recheck of Ponytail, Graphify, and Caveman

- Upstream repos cloned read-only and read beyond their READMEs (source, skills, evals, tests): Ponytail `96608e07`, Graphify `340268a` (claims re-checked at the pinned 0.9.111 tag), Caveman `a192894`. Nothing installed. Adoption and non-adoption recorded in `ecosystem-adoption.md`.
- `codebase-navigation`: runs set `GRAPHIFY_BACKEND=none` (`extract` silently ignores unknown flags, so a typo could enable the LLM pass), `GRAPHIFY_NO_AUTO_REFRESH=1`, `GRAPHIFY_NO_CTA=1`; `--exclude`, the built-in sensitive-file filter and its tracked-file caveat, exit 3 (ambiguous) and 4 (missing), `affected` for change impact, incremental-merge reuse of saved settings, no `graphify update`. The pilot also asserts `affected`, `--exclude` (proven by a mutation), the `.env` skip, and exit 3. Pin stays 0.9.111.
- `lean-code-review`: `lazy:` shortcut ledger with a `no-trigger` tag; a marker that names its ceiling is a decision, not a finding.
- `writer`: brevity exemptions (security, irreversible actions, ordered steps, a confused reader, questions to the owner), existing comments as payload, a pre-send check; evaluation adds a plain-concise control arm and host isolation (Claude Code flags present in 2.1.328).
- `ai-workflow-eval`: optional per-case `replyChecks` (`must_include`/`must_not_include` regexes with pass/fail examples that `check` verifies) on `language-and-command`, `continue-with-negation`, and `english-terms-not-malay`; a reply hard-fail fails the case. A mutation that disables reply grading is caught by `ai-workflow-eval-test`.

## 2026-11-15 — Owner-facing language contract and writer handoff rules (TASK-216)

- `CORE.md` (8,057 of 8,192 bytes): replies are Indonesian and not Malay; technical and marketing terms stay English (campaign, pause, tracking); foreign text shown to the owner (e.g. Chinese) is translated; analyses end with the point, next step and recommendation. Three older phrases were shortened to fit the budget; "invented API/tool specifics" left "Avoid" because Hard rules already states it.
- `writer`: `terminal-dialogue.md` gains the English-term table, Malay words that leak into Indonesian, foreign-text handling, the closing rule and a re-pitch rule; `two-way-localization.md` gains rules for Chinese-first models (reply language constrained, reasoning language left alone, prompts in English, check language before relaying) with sources; `prompt-writing.md` gains writing levers and the handoff-prompt contract.
- `full-stack-development` (run, repeatable failing command before theorizing; minimized reproduction; prefix-tagged debug output) and `testing-engineering` (tautological expected value, bulk tests first) adopt practices from `mattpocock/skills` at `5863806d` (MIT); adoption and non-adoption recorded in `ecosystem-adoption.md`. Nothing was installed or executed.
- `ai-workflow-eval`: cases `foreign-text-in-output` and `english-terms-not-malay` (22 cases).
- Measured, small sample (2 prompts x 2 runs per context, 9Router free rows): GLM and MiMo answered in Indonesian with no Malay or translated terms under both the old and the new context, so the language rule shows no measurable change there; a closing recommendation on the Chinese-error prompt appeared in 2 of 4 runs with the new context against 0 of 4 with the old. DeepSeek returned empty content for the Chinese-error prompt under both contexts (cause not diagnosed) and `mmf/mimo-auto` returned 502. Claude, GPT and Gemini were not measured.

- Memory tidy: `meta-ads.md` was 13,528 bytes, over the 12,000-byte router budget, so it could never be selected; its three lessons moved unchanged to `meta-ads-lessons.md` with its own router entry (both now route; locked `dotads` block untouched). `linux-rich-maintenance.md` host facts re-verified on `rich` (Ubuntu 24.04.5; BIOS AC recovery stated as not re-checked). `ai-memory-hygiene` findings 4 to 1. The lessons file carries only lesson-specific triggers and Meta scaling phrases route to `meta-ads.md`, because the two files exceed the budget together; `ai-memory-route-test` covers both directions.
- Scout findings applied where checked locally: Graphify re-pinned 0.9.82 to 0.9.111 (pilot passed; YAML extraction under `--code-only` and exit 4 for a missing symbol verified by a run); `cross-cli` rule 4 (pinned range, untracked files, no author rationale, lowered-check leads); `github-actions` "AI agent steps". Pending items (vendor skill refreshes, five memory-tool changes) are listed in `ecosystem-adoption.md`, not implemented.
- Independent review, ordered by the owner: Gemini 4 Carbon high. Round 1 returned CHANGES REQUIRED with seven findings, all fixed: generic router triggers on the lessons file (false positives and eviction of the operating rules; regression cases added and proven by a mutation), an eval case that contradicted the `writer` guidance, incomplete CC BY-SA 4.0 / Apache-2.0 attribution, two stale statements, a stale Graphify pin record with unasserted pilot behaviors (now asserted, proven by a mutation), and a range rule that rejected untracked-only tasks. The final verdict is recorded in ledger run `RUN-20261115T200134Z-356b1a3b`.

## 2026-11-12 — Astro 7.4 skill refresh and Astro AI tooling (TASK-215)

- `astro-development`: re-verified against astro 7.4.11 / `@astrojs/cloudflare` 14.4.7 (last check was 7.3.5). Node `>=22.23.4` since 7.4.2; 7.4 features (`build --timings`, build/runtime `image.service`, `notFound()`, `getFontProperties()`, experimental `parallelPrerender` and `redirectPage`); 7.4.x security behavior (`allowedDomains` checks `X-Forwarded-*` together, malformed percent-encoding answers 400, CSP `strictDynamic` hashes); Cloudflare 14.4 image pipeline and client `process.env`. New `references/agent-cli.md`, all run on 7.4.11 in a Pi session: Astro detects the agent (`AI_AGENT=pi`) and backgrounds `astro dev`/`preview` with a lock file, so agents must use `status`/`logs`/`stop` and `/_astro/status` instead of starting a second server; `astro check` exits 1 on TypeScript 7.0, `ts-content-mapper` needs 7.1+ and `--runExternalCode`.
- MCP: official Astro Docs server (`search_astro_docs`) in all five runtimes through `ai-mcp-sync`, as a pinned stdio bridge `mcp-remote@0.16.6` isolated like Playwright (`npx --prefix /tmp`, auth state in `/tmp/mcp-remote-auth`, nothing in `$HOME`); no credential. `ai-mcp-sync-test` checks pinning, isolation and absence of secrets in every runtime (two mutations caught). Claude Code reports it connected.
- Pi LSP: `astro` route (`astro-ls --stdio`) for `.astro` files. Its required `typescript.tsdk` is device-specific, so the seed carries a placeholder that `pi-9router-restore` fills from the global TypeScript (mise `node/<major>` alias), keeping a device's own entry and dropping the route without TypeScript (three mutations caught). Verified: `lsp_diagnostics` reports `ts 2322` in a `.astro` file. `install.sh`'s post-install hint and the Linux step-by-step runbook list `@astrojs/language-server` and `typescript@6`; re-running `pi-9router-restore` repairs a stale `tsdk` after a Node major change and removes the route when TypeScript is gone; a failing `npm` never aborts the restore (seven mutations of the block caught). Independent review: Gemini 4 Carbon high, two rounds, PASS.

## 2026-11-12 — `$HOME` stray `.git` wording (TASK-214)

- The stray `~/.git` on `rich` was only a pi-rewind checkpoint store (no branch, no remote). It was archived to `/data` and removed by the owner, so `~` is no longer a git work tree there. CORE now says some devices **may** carry one; the rule (never `git add -A` from `~`, check `git rev-parse --show-toplevel`) and every `$HOME` guard stay, since other devices are not verified. Comments in `memory-usage.sh`, `memory-usage-hook-test` and `dotsync-test` follow.

## 2026-11-12 — shadcn-ui: one primitive library per project; maps brought in line

- `shadcn-ui`: new rule and reference `references/single-primitive-library.md`. A project imports only the headless library its `base` names (`@base-ui/react`, `radix-ui`, or `react-aria-components`); detection with `shadcn info --json` and `rg`, new projects on `base`, mixed-project convergence by regenerating each component from the registry (shadcn CLI 4.23.0 `migrate --list` has `cn`, `icons`, `base-color`, `radix`, `rtl`: no library-to-library migration), Radix → Base UI consumer moves, and a guard test. Checked 2026-11-12: `init --defaults` uses `base-nova`; the registry serves `toast` for `base-nova` and not for `radix-nova`; the moved props and CSS variables exist in `@base-ui/react` 1.9.0. The guard test was run with Node 24: a clean Base UI project passes, a Radix import and four other-library packages fail it. Its package regex was simplified (one alternation instead of a pattern plus a duplicate `startsWith`).
- `config/ai/adapters/pi.md` (rendered into Pi context): the package line still listed the 10-package 2026-11-04 baseline and called it additive; it now states the shared-follows-dotfiles rule, the Sol/Carbon subagent overrides, `/review`, and that `/goal` is TUI-only.
- `docs/DOTFILES_SITEMAP.md`: the Pi settings, `dotsync`, `pi-9router-restore` and its test entries described the old seed-once behaviour; they now describe the ownership rule and the post-pull Pi reconciliation. `bin/skill-map` docstring no longer claims 66 skills with exactly three frontmatter keys (76; `license`/`metadata` appear on a few).

## 2026-11-12 — Inbox triage and two lessons (TASK-213)

- `postgres-drizzle` (Locking): `now()`/`current_timestamp` are the transaction start, `clock_timestamp()` is the real time (PostgreSQL docs, Date/Time Functions and Operators). An authority check must both see the revocation (lock the authority row with `FOR SHARE` or stronger, never `FOR KEY SHARE`, which a non-key revocation update does not conflict with; or under an advisory lock run Read Committed with the validity `SELECT` as a separate statement after the lock: a lock wait does not refresh a snapshot already taken) and compare with `clock_timestamp()`; two-session proof at the code's isolation level.
- `memory/development-lessons.md` (promoted through `ai-learn`): hand-resolved conflicts under `merge.conflictStyle=zdiff3` have a fourth marker (`|||||||`); check with `git diff --check`, not a marker list (the `12ce19d` slip, fixed in `4db202e`). Router triggers plus a positive and an everyday-phrase negative case in `ai-memory-route-test`.
- Memory inbox emptied: three candidates were already encoded (black-magic pinned recipes, MCP `--prefix /tmp`, geraiexpress reset guard) and were closed with that reason; the fourth is the PostgreSQL entry above.
- Independent review: Gemini 4 Carbon high (owner-ordered); round 1 found the MVCC snapshot gap, the hand-written lesson, the archive placement and missing router tests; round 2 found `FOR KEY SHARE` in the fix and the sitemap scope; all fixed.

## 2026-11-12 — Pi: Carbon advisor and `/goal`

- **Shared Pi config now follows dotfiles on every device** (owner decision). `pi-9router-restore`: a tracked version pin replaces a device's pin, every tracked `agentOverrides` entry is enforced, and tracked `enabledModels` rows are added only for providers that pass `pi auth check` (so `openai-codex` rows no longer re-appear on a device without that login). The device keeps its extra packages, agents and models and its default model. `dotsync` runs `pi-9router-restore` after every pull and up-to-date autopull where `~/.pi/agent/settings.json` exists. This reverses the 2026-11-04 rule that autopull never ran it; the review point for extension code is now the commit to `config/pi/settings.json`. Tests: `pi-9router-restore-test` (re-pin, tracked override wins, device-only agent kept, auth filter) and `dotsync-test` (runs after pull, skipped without Pi, failure fails the autopull); each new rule was mutated and the tests failed.

- `subagents.agentOverrides.oracle` (alias `advisor`) pins `ag/gemini-4-carbon-high` at high thinking. The built-in agent had no model and inherited the session model, so its advice came from the implementer's own family. Verified: an `advisor` call without a `model` answered as Gemini 4 Carbon.
- `pi-9router-restore` now seeds `agentOverrides` per agent. Before, `subagents` was copied only when the whole key was absent, so a device that already had the `reviewer` override never received a new one. A device's own override for an agent is never replaced; `pi-9router-restore-test` covers both.
- `/review` is a tracked prompt template (`config/pi/prompts/review.md`, `prompts` in `settings.json`; `pi-9router-restore` appends that directory to a device's own list). It resolves the target, picks a cross-family reviewer from the Review pairing, runs `reviewer` with fresh context, and checks each P0/P1 before reporting, without editing. Verified in a TUI run on a seeded money bug: Sol found both P1s, the parent reproduced them with `node`, and the file stayed unchanged.
- `pi-subagents` pin moved 0.84.0 → 0.88.0. Reasons: fork session copies are now cleaned after `cleanupDays` (they were never deleted), a reply truncated at the output limit now fails instead of passing, supervisor-wait time no longer counts against `timeoutMs`, a `provider/id` model can no longer silently run on another provider, forks in another folder read that folder's `AGENTS.md`, and `undici` 8.12.4 fixes published advisories. Verified on `dot` and `rich`: `reviewer` ran on `cx/gpt-6.1-sol` and `advisor` on `ag/gemini-4-carbon-high` (both read from the child session records), parallel and background runs completed, `list` with `options.search` filtered, and `/review` returned a BLOCK verdict on the seeded bug with no extension errors. A device pin is kept by `pi-9router-restore`, so existing devices move with `pi install npm:pi-subagents@0.88.0`.
- `@narumitw/pi-goal` (0.55.1) joins the package baseline: `/goal [--tokens <budget>] <objective>` continues until `goal_complete` with evidence, a blocker, a wait, or a limit. Defaults kept (25 automatic responses, 3 no-progress turns, RPC and usage-limit retry off). Verified in an interactive TUI run; `pi -p` exits at the idle boundary where Goal would continue, so it is TUI-only.

## 2026-11-11 — Mengantar skill rebuilt from the official docs (TASK-212)

- `mengantar-api`: the skill claimed "no public Mengantar API reference"; Mengantar now publishes it (`api-public.mengantar.com/docs/`, same on `app.` and `sandbox.`; sandbox notes are visible only on the sandbox host). Rewritten from those docs (read 2026-11-11): `idempotencyKey` and its 400/409/422/503 codes plus the replayed-5xx rule, JT Premium + SiCepat one-batch-per-account (Ninja discontinued 2026-09-01), async labels, verified webhooks, Pos COD eligibility, SPX limits, Dangerous Goods (only SiCepat and iDexpress are consistent across the docs), sandbox-only errors, top-up and `/order/simulation`, per-merchant keys and team users. Endpoint notes in `references/public-api.md`.
- Partner seller onboarding: its documentation is shared privately with partners, so the public repo keeps only safe-integration rules (`references/partner-api.md`) and no endpoint, header or URL detail; the contract is a device-local snapshot.
- `project-memory/mengantar-documentation.md`: docs review date and the serialization/idempotency line updated.
- Independent review: Gemini 4 Carbon high (owner-ordered).

## 2026-11-11 — Review of the Shopify skill suite (`c10cdc2`)

The parallel Shopify session added `shopify-development` and hardened `hydrogen-development`, `headless-shopify` and `github-actions` while working on `numaskin`. Its claims were checked against the installed CLIs (global `@shopify/cli` 5.0.1, project-pinned 3.93.2), `shopify doc fetch`, the official `Shopify/hydrogen` template, Vite 8.3.1 types, and production headers. Corrections:

- **Two CLIs.** Inside a Hydrogen repo `npx shopify` runs the pinned CLI (3.93.2 on `numaskin`), which has no `--json` on `hydrogen list`/`env list`/`check` and no `--shop` on `link`; the skill told agents to run exactly those. Discovery and linking now use the global CLI; build/codegen/`debug cpu` use the project CLI (the global 5.0.1 crashed `debug cpu` on a Classic project).
- **`hydrogen list` cannot discover.** It aborts outside a Hydrogen project, so "always run `hydrogen list` first" could not work on a fresh store. The sequence is now: find the repo (`oxygen-deployment-<id>.yml`, `gh repo list`), clone, `link`, then `list`; first-contact triage uses `oxygen-*` response headers.
- **Full-page cache.** shopify.dev requires `Oxygen-Cache-Control: public, max-age>0`, a non-`*` `Vary`, and no `Set-Cookie`. The skill said a plain `Cache-Control` was enough. Production `numaskin.id` still showed `uncacheable` after its `isPending` session fix: no `Oxygen-Cache-Control`, no `Vary`, and `_shopify_*` consent cookies on catalog pages. The diagnosis table now covers these causes.
- **`--env-branch`.** shopify.dev: CI rejects `--env`, so use `--env-branch`. CLI 5.0.1 prints "`--env-branch` is deprecated" on a local deploy; the skill now says that warning applies only locally and must not lead to changing CI to `--env`.
- **Workflow push scope.** The session hit `refusing to allow an OAuth App to create or update workflow` and resolved it by reverting the workflow change and amending the commit. The skills now say `gh auth refresh -s workflow` and never strip the workflow change or amend a shared commit. They also note that the generated Oxygen workflow deploys every push with no verify gate.
- **Smaller fixes.** `shopify doc search --query` / `doc fetch --url` (the positional forms do not exist); `envDir: false` is not in the official template and is not the secret boundary (only `VITE_`-prefixed vars reach the client), `assetsInlineLimit: 0` is; CI template pins moved to `actions/checkout` v7.0.1 and `actions/setup-node` v7.1.0 (SHAs resolved from the tags); Hydrogen `latest` is `2026.10.3`.

## 2026-11-11 — Retired MCP servers leave every device; FigCraft retired (TASK-211)

- `config/ai/mcp-servers.json` gains `retiredMcpServers`: a server listed there is removed by `ai-mcp-sync` from Claude Code (user and every project scope), Antigravity, Codex, OMP and Pi, and its device-local `paths` (relative to `$HOME`; links are unlinked, never followed; a path behind a symlinked parent directory is refused and reported, not deleted; absolute, `~` and `..` paths are refused) are deleted. `--check` reports a present retired entry or path as drift, so `ai-doctor` flags a device that still has one.
- `dotsync` now runs `ai-mcp-sync` after every pull and on each up-to-date autopull, after `ai-memory-link` and `skill-update`. Each step now runs even when an earlier one is missing or fails (before, a failing `ai-memory-link` skipped `skill-update`); any failure still fails the run and is recorded as a warning. Before this, a cleanup done on one device never reached the others: FigCraft was installed device-locally on `dot` (binaries, `~/.local/opt/figcraft`, MCP entries in five runtimes) and removed there by hand on 2026-11-10, with nothing in the repository to carry it.
- FigCraft is the first retired entry: its MCP registration, `~/.local/{bin,opt,share}` install, config, cache, desktop entry, icons and MIME files go on each device's next sync. User `.figcraft` documents are not touched.
- Regression cases in `ai-mcp-sync-test` (removal per runtime and project scope, unrelated servers/settings/files kept, symlink not followed, path guard, active/retired clash) and `dotsync-test` (autopull runs it; failure becomes a warning); eight mutations of the removal and independence logic all fail the tests. Reviewed by GPT-6.1 Sol: two P1 findings (symlinked parent, step independence) and one P2 (cache check used `HEAD`) fixed.
- Follow-up: `12ce19d` shipped a `||||||| Stash base` marker in this file from a hand-resolved `git stash pop`. Removed, and `ai-policy-lint` now fails on any leftover conflict marker in tracked files (git's own `diff --check` against the empty tree); fixture in `ai-policy-lint-test`.

## 2026-11-10 — Gemini 4 Carbon is the Pi Gemini reviewer (TASK-210)

- Review pairing in Pi now uses Gemini 4 Carbon where it used Argon: Opus/Sonnet work → `ag/gemini-4-carbon-high` or `cx/gpt-6.1-sol`; Gemini work (Carbon or Argon, one family) → Opus or Sol; Sol work → Opus or Carbon. Updated in `config/pi/README.md` § Review pairing and the Pi adapter; `ag/gemini-4-carbon-{high,medium,low}` added to the tracked `enabledModels`.
- 9Router serves Carbon but omits it from `/v1/models`, so Pi's registry did not know it and a `reviewer` subagent on Carbon failed with "Unknown subagent model". `pi-9router-sync.js` now adds the three Carbon rows from their Argon siblings while the gateway lists Argon and not Carbon; once the gateway lists Carbon its own row wins. Regression cases (added, not duplicated, absent without Argon) in `pi-9router-restore-test`; both mutations fail it.
- Verified on `dot`: Carbon answers through 9Router at low, medium and high, and passed a tool call with high thinking.

## 2026-11-10 — Pi on the pi.dev managed install (TASK-209)

- Done on both devices: `rich` (7 sessions) and `dot` (6 sessions) were moved to the managed Pi on their own session files, then `pi-managed-migrate --cleanup` removed the npm copy; `ai-doctor` is clean on both. Both then took Pi 1.5.2 and `@narumitw/pi-btw` 0.63.6 through `pi update` / `pi update --extensions` on the managed path, with the 1.5.1 release kept for sessions still running from it; the 9Router sync stayed on `official: pi catalog`.
- `rich` and `dot` now run Pi 1.5.1 from the pi.dev managed install (`~/.pi/agent/install`, pinned lockfile, `~/.local/bin/pi` → `~/.pi/agent/bin/pi`), independent of mise's Node version. Installed side by side: the npm global copy stays until the Pi sessions still using it close (7 on `rich`), then `npm uninstall -g @earendil-works/pi-coding-agent`. `settings.json`, `mcp.json`, auth and `pi list` were unchanged.
- `pi-update-safe`: finds Pi's package in the managed layout first, then npm global; resolves `yaml` from that package (the managed install hoists it), and announces a skipped lint instead of skipping silently.
- `pi-9router-sync.js`: reads Pi's built-in catalog from `~/.pi/agent/install/current-version`; the managed `pi` is a launcher script, so the PATH walk never reached it and the sync would have fallen back to gateway metadata only. Verified with a Node that cannot see any npm copy: `official: pi catalog`. Pi 1.5.1's catalog adds `supportsTemperature: false` to `cc/claude-sonnet-5`; nothing else in `models.json` changed.
- `pi-managed-migrate` (+ test) is the one migration path for every device: it runs the official pi.dev installer with npm's `pi` hidden, so it installs side by side instead of uninstalling under running sessions, removes npm's `pi` link, reshims mise, and uninstalls the npm copy only when no Pi process still runs from it (exit 10 until then; `--cleanup` finishes later, `--status` reports). The rule is in `config/pi/README.md` § Installation and in the Pi adapter, so every Pi session on every device sees it; `ai-doctor` now warns on a device still on npm global and points to the command.
- Pi review pairing: the reviewer is one of Opus 5.5, Gemini 4 Argon, Sonnet 5.5, GPT-6.1 Sol and never the implementer's own family (Opus and Sonnet are one); Opus/Sonnet work → Argon or Sol, Argon work → Opus or Sol, Sol work → Opus or Argon. Rule in the Pi adapter and `config/pi/README.md` § Review pairing; the `reviewer` subagent default (`cx/gpt-6.1-sol`, high) is now tracked in `config/pi/settings.json` and seeded by `pi-9router-restore` only when a device has no `subagents` key. All four answered through 9Router on `dot`; this change was reviewed by Argon (APPROVE).
- Pi `/model`: Opus 5.5 and Sonnet 5.5 through 9Router's Antigravity route (`ag/claude-opus-5-5`, `ag/claude-sonnet-5-5`, each with `-high` and `-medium`) added to the tracked `enabledModels`; verified on `dot` with a plain reply, a tool call and medium thinking. The hourly sync already lists every `ag/` row the gateway serves.
- `ai-doctor` reports the install kind, warns when a managed install is shadowed by a mise shim, and warns while the old npm copy is still installed; the Linux/macOS install guides and `config/pi/README.md` describe the managed install and the side-by-side migration.

## 2026-11-10 — Spec-suite legal sources re-verified (TASK-208)

- `development-spec-suite/assets/sources.json`: 13 of 15 source records re-verified on 2026-11-10 (7 overdue since 2026-11-04 plus 6 due by 2026-11-30); next review 2027-02-10. Material changes recorded, no legal conclusion drawn: Indonesia UU PDP Pasal 53(1)(b) conditional ruling (Putusan MK 151/PUU-XXII/2024); Japan APPI amending act promulgated 17 July 2026 (enforcement pending); Brazil Lei 15.352/2026 amending the LGPD; Australia statutory privacy tort in force 10 June 2025; Canada PIPEDA amendments through 2025-03-04; EU Digital Omnibus still a proposal; Singapore PDPC URL updated to its redirect target. ICO refused automated access, so the record cites a Wayback snapshot, as before.
- `test-suite.py`: the stale-record test used a fixed 2027-01-01 date, which a routine refresh made pass; it now uses 2099-01-01.

## 2026-11-10 — Context precision: server memory, routing, skill leak, hot-path cost (TASK-207)

- Servers: one canonical runbook (`vps-deploy/references/coolify-behind-cloudflare.md`) now carries the installer `ROOT_USER*` bootstrap, a `DOCKER-USER` guard, fail2ban `ignoreip`, manual Coolify updates and the "strict only after Origin CA" order. `vps-deploy` no longer tells agents to write `50-hardening.conf` (sorts after `50-cloud-init.conf`, so password login stayed on) or `pg_dumpall --globals-only` (copies superuser hashes). The `vultr` skill only provisions; its public 8000/6001/6002 and browser-registration steps are gone. `native-first/selfhost.md` no longer calls UFW the container gate.
- Retired `bin/dotfiles-vultr` and `bin/dotfiles-coolify` (they were re-linked into `~/.local/bin` by the command manifest). `coolify-vps-dev.md` became a pointer to the device-local `fleet-inventory.md` with no live IPs; stale `volumdev`/`vps-main` facts were removed from tokophi memory and the router.
- Memory router: infra words (`vps`, `vultr`, `hardening`, `origin ca`, …) reach `coolify-vps-dev.md`; geraiexpress and nine AdsBookCMS installs are registered; a prompt naming exactly one project outside any project opens its notes (negation and a second project keep it closed; inside a project the TASK-156 boundary is unchanged). `development.md` split so `parallel-terminals.md` no longer crowds the 12 KB budget. The prompt hook ignores the accidental `~/.git`.
- Skills: `~/.claude/skills` is now a real directory with per-skill links. The old directory link let Claude Code write 24 claude.ai skills into `skills/local/synced/`, which Pi, OMP and Antigravity then loaded. `skill-update` migrates the link and moves that content back under Claude; `skill-check` fails on any nested `SKILL.md`.
- Hot path: read-only `focus` calls create no lock files (2,028 stale ones removed); `resume-brief` reads only the first and last events of each verified run; `session-restore` gives the brief 8 s, because on 99ribu the ledger check alone takes ~3.4 s and the 4 s cap silently dropped it.
- Planning policy and templates: `STATUS.md`/`TASKS.md` keep the newest truth on top and stay under 50 KB (STATUS target 12 KB).
- Independent review: Gemini 4 Argon high (owner-ordered) produced the findings this task fixes.

## 2026-11-07 — Adaptive Meta Ads conversion framework, BM markdown renderer v5 & memory hygiene (TASK-200)

- `_dotads-workspace.mjs`: bumps the BM workspace (`markdownOnly`) report renderer from `dotads-markdown/4` to `dotads-markdown/5` so re-rendering saved BM snapshots with `commerce-insight/2` writes a new immutable report revision (`r_<hash>`) instead of colliding with earlier `dotads-markdown/4` revisions.
- `dotads-meta` (`validate`, `deploy`, `run`, `init`): enforces the `dotads: <campaign_name>` campaign label (`validate` warns if omitted; `deploy` CLI/SDK paths and `run -- ads campaign create` auto-prefix `dotads: `), adds `dotads-meta deploy <manifest.json> --hot-swap-creative [--apply]` for in-place `AdCreative` hot-swapping (`Ad(ad_id).api_update`) without recreating the Campaign or Ad Set, warns when CPAS ad names omit `dotads: Carousel | ...` / `dotads: Collection | ...`, and adds 5 advisory `Website Sales guardrail:` checks for non-CPAS `OUTCOME_SALES` campaigns (`advantage_audience=0` liquidity constriction, Facebook-only placement lock without Instagram, `attribution_spec` omitting `VIEW_THROUGH` (`1d_view`), `optimization_goal: "VALUE"` with `LOWEST_COST_WITHOUT_CAP`, and `>6` ads per ad set creative overcrowding), with offline regression coverage in `dotads-meta-test`.
- `meta-ads-cli` (`algorithm-and-learning.md` §6–§7, `rules-and-tutorial.md`), `meta-ads-signal-engine` (`PIXEL_2026_CHANGES.md`), and `config/ai/memory/meta-ads.md`: codifies the generalizable, business-model-agnostic framework for Broad vs. `Audience Controls` liquidity, the 4-stage multi-horizon diagnostic timing protocol (`0–6h`, `>=24h`, `48–72h`, `3–7d`), vertical/horizontal scaling mechanics, and Pixel+CAPI signal-to-auction coupling; keeps `meta-ads.md` under the 12,000-byte router limit and resolves all 11 stale dated claims across memory cards (`ai-memory-hygiene` 0 issues).

## 2026-11-07 — Review of the pushed TASK-205 fixes and the merge (TASK-206)

- `ai-policy-lint`: the historical TASK-200 run label is now exempted by exact run file (`LEDGER_BINDING_EXACT_RUNS`), not by the (task, requirement) pair, so a new run with the same wrong pair is still rejected; regression in `ai-policy-lint-test`.
- Memory router: the bare trigger `scratch` also matched "from scratch" and pulled the operations lessons into unrelated prompts; replaced by `scratch dir`, `scratch directory`, `scratch files`, `tmp cleanup`, with a negative regression.
- `device-register` wording: slot enforcement and `heavy-run` process cleanup are untested on macOS, the memory slice is Linux with systemd only.
- Independent review (GPT-6.1 Sol, owner-ordered) of the pushed fixes and the hand-resolved merge: three findings, all reproduced and fixed here.

## 2026-11-07 — Fixes from a second reviewer on TASK-203 and TASK-204 (TASK-205)

- `ai-capacity status` advice no longer crashes on a zero or negative process age, a zero clock tick, or an empty, malformed, negative or non-finite `AI_CAPACITY_HOG_MIN_*` override; it falls back to the defaults and never changes the exit code. Tests cover each case, and removing the guard or restoring the old parsing makes them fail.
- Four lessons promoted earlier could not be reached by the memory router (their files are too large for path-only selection and had no triggers). Eight triggers added; a regression queries four realistic phrases through `ai-memory-route`.
- `device-register-test` now checks the capacity section with a stub of fixed JSON and with the checkout's own `ai-capacity` under explicit hardware values, so the positive path no longer depends on what the CI runner has on its PATH. The generated section states that the numbers are a plan, enforced only after `ai-capacity apply`; the memory slice exists only on Linux with systemd, and slot enforcement and process cleanup of `heavy-run` are untested on macOS.
- `linux-rich-maintenance.md` and the maintenance log keep tokophi in the migration queue: it is bound to loopback but port `5433` is still occupied.
- No independent review was run on this fix, by owner instruction; tests and mutations stand in for it.

## 2026-11-07 — Maintenance log for the rich machine work (TASK-204)

- `docs/linux-maintenance-log.md`: dated entry for 2026-11-06 to 2026-11-07 covering the tidy, the parallel limits, a stray `npm prune` process that ran for 1 day 9 hours (observed; its likely origin is marked as inferred), the tokophi loopback bind, a local-view port audit and the data routing rule, with the open items listed as Deferred. Documentation only.

## 2026-11-07 — Orphan-hog monitor, device record, lessons (TASK-203)

- `ai-capacity status` now reports processes older than one hour that average at least 0.8 cores outside `ai-heavy.slice`, the case that hid an orphaned `npm prune` from a dead Docker build for 33 hours. It is advice only: it cannot tell an orphan from a legitimate long build, so it never changes the exit code and never stops anything. Predicate and exit-code behaviour are tested deterministically from injected process data.
- `device-register` writes a "Kapasitas AI paralel" section read from `ai-capacity --json` (absent where the tool is absent or fails); `devices/rich.md` regenerated.
- `linux-rich-maintenance.md` records the device-local `rich-archive` and the tokophi loopback bind.
- Four verified shared lessons promoted: no machine-wide load waits inside `heavy-run`, scratch cleanup must grep open task scripts, integration test limits catch hangs rather than measure speed, no parallel CREATE/DROP DATABASE beside other database DDL.

## 2026-11-07 — Parallel AI development machine guide, research memory, CI fix (TASK-199)

- New `docs/parallel-ai-dev-machine.md`: how to reproduce the parallel-terminals setup on another Linux device, with every claim labelled measured, sourced or assumption. macOS is stated as not supported as shipped (`heavy-run` and `dev-freeze` depend on Linux behaviour). Public research excerpt in `docs/research/parallel-ai-dev-machine-2026-11-07.md`.
- New `config/ai/memory/parallel-research.md`, routed from `memory-router.json`: research and scraping defaults, labelled a proposal until the owner confirms.
- `config/mise-config.toml`: shellcheck, shfmt, just, uv, ast-grep and hyperfine pinned (installed through mise, no sudo).
- CI fix: `ai-memory-route-test` failed because `preferences.md` exceeded the 12,000-byte router budget. The Meta Ads rules moved verbatim to `config/ai/memory/meta-ads.md` ("Operating rules"); they now load on Meta Ads triggers instead of every preference request.
- `TASKS.md`: TASK-197 archived, per-task done links moved into the archive index to stay inside the hot-context limit.

## 2026-11-07 — CPAS PCA Unified campaign, catalog/deep-link creative & omnichannel ad set contract (TASK-198)

- `dotads-meta deploy`: creates Collaborative Ads (CPAS) campaigns (`campaign.promoted_object` or `is_pca_unified`) via the installed `facebook-business` SDK with `is_pca_unified: true` and `promoted_object` at initial `POST /act_<id>/campaigns` creation time (preventing Meta's immutable `is_pca_unified: false` lock, Error 100 / Subcode 3858845, which hid the `Conversion location: Website and app` selector in Ads Manager UI), creates catalog/deep-link creatives via `AdAccount.create_ad_creative` (`template_url_spec`, `format_transformation_spec`, `contextual_multi_ads`), and creates omnichannel CPAS ad sets with `ad_set_goal: {"type": 0}` and `promoted_object.omnichannel_object`.
- `dotads-meta validate`: adds hard errors for `object_story_spec.template_data` missing top-level `product_set_id`, `targeting.age_max < 65` when Advantage+ Audience is enabled (requiring `age_max: 65` + `age_range`), and `promoted_object.omnichannel_object` without `campaign.promoted_object.product_catalog_id`, plus CPAS guardrail warnings when `promoted_object.product_set_id` omits `omnichannel_object`, when `template_url_spec.config.app_id` is missing, or when a `carousel_images_multi_items` DPA creative only specifies `da_collection` (`FORMAT_AUTOMATION` `COLLECTION` interception on Reels/Feed).
- `meta-ads-cli` (`cpas-collaborative-ads.md` §7.3–§7.4, `rules-and-tutorial.md` Recipe 5) and `config/ai/memory/meta-ads.md`: documents the PCA Unified (`is_pca_unified: true`, `ad_set_goal: {"type": 0}`, `omnichannel_object`, `7d_click + 1d_view + 1d_engaged_video_view` attribution, Pure Carousel `format_transformation_spec`, `dotads:` campaign prefix, and `dotads: Carousel | ...` / `dotads: Collection | ...` ad naming) contract and the 6 CPAS Graph API traps, with offline SDK test coverage in `dotads-meta-test`.

## 2026-11-07 — CPAS 1-1-1 diagnostics reviewed and hardened (TASK-197)

- Review of the MacBook commit `08480c6` (CPAS `1-1-1` architecture, `catalog_segment_*` channel split, bid-cap/ROAS-floor validation, SDK ad set path): the default inventory request and scope hashes are restored to the shipped contract; the new inventory fields (bid strategy and constraints, `template_url_spec`, `applink_treatment`, learning state) are added only with `--metric-profile cpas_v1`.
- Renderers `dotads-markdown-csv/4`, `dotads-history/4`, `commerce-insight/2` (report text and observations changed).
- The SDK ad set path now has offline tests: `PAUSED` without `--activate`, scaled `bid_constraints`, no token in output, lock retained on a failed call.
- Memory: the CPAS block moved out of `preferences.md` (18 KB to 13 KB) into a pointer to the skill reference, which already holds the full rules; the "Autonomous Execution" line became a leak-response rule that keeps live account changes behind owner approval (CORE.md and the `meta-ads-cli` skill); `SKILL.md` §1 now defines the only exception, an owner-written, dated, spend-reducing standing approval in the account's `NOTES.md`. CPAS §7 is labelled as one dated observation with proposals, absolute spend/value/order figures and content names are removed from the public files, and the Recipe 5 manifest is Facebook-only (Threads untested).

## 2026-11-06 — Per-device AI capacity (TASK-196)

- `ai-capacity` (new): sizes AI terminals, subagents and heavy jobs from each device's RAM, CPU and its own measured costs (PSS per terminal cgroup, learned peaks, never below defaults). `apply` writes only device-local limits after validation, atomically, with backups, and reports which are enforced: heavy-run slots, one shared memory cap for heavy jobs (`ai-heavy.slice`), pi-subagents per-run and per-session limits; terminals and the machine-wide subagent total stay targets. Degraded devices get serial-work advice only.
- `heavy-run` reads its slot count from `~/.config/ai-local/capacity.env`.
- `rich` (31 GB, 8 threads, measured): 4 terminals comfortable, 5 max; ~8 subagents across terminals, 3 per terminal; 2 heavy jobs (8 GB together); 1 browser e2e.

## 2026-11-06 — Parallel AI terminals (TASK-195)

- `heavy-run`: jobs run in a systemd user scope in `ai-heavy.slice` (CPUWeight 20, MemoryHigh 40%); leftovers in the job's process group are stopped on every exit path before locks free; nested calls refuse locks the outer job does not hold; duplicate lock names no longer self-deadlock.
- `ai-testdb` (new): shared RAM-backed Postgres per major version (fsync off, loopback, trust auth) with per-run template clones dropped on every exit, signals included.
- `dev-freeze` (new): read-only snapshot of every project (all-ref bundles, patches, untracked files, dirty worktrees, RESUME.md, INDEX.md); INCOMPLETE and exit 1 when any artifact fails.
- Rules in `memory/development.md` and one CORE.md line; independent review APPROVE after four rounds.

## Unreleased — 2026-10-28

### DotAds Meta: commerce insight, CPAS cpas_v1, history supersede, learn refresh — 2026-11-05

- Reports, history and learning observations gain a deterministic commerce
  block from saved snapshots: funnel (LPV, view content, ATC, IC, purchases,
  purchase value; aliases never summed), ROAS, CPR, step rates, AOV, honest
  partial outbound-click coverage, top-5 spend concentration with inventory
  joins, frequency watch, inventory structure and CPAS status/lineage.
  Renderers bump to `dotads-markdown/4`, `dotads-markdown-csv/3` and
  `dotads-history/3`; earlier revisions stay immutable.
- Complete history windows supersede older partial/duplicate observations
  into `superseded_entries` (parents protected); imports skip them.
- `dotads-meta learn refresh --account act_ID [--apply]` rebuilds history
  observations offline from saved revisions and verified snapshots.
- Opt-in `--metric-profile cpas_v1` adds Shopee CPAS `catalog_segment_*`
  fields; legacy requests and scope hashes are unchanged.

### DotAds Meta: CPAS (Shopee Collaborative Ads) reference — 2026-11-05

- New `meta-ads-cli/references/cpas-collaborative-ads.md`, built from a
  five-lane parallel study (report kept privately under
  `~/Documents/work/research/`): CPAS identified by catalog lineage
  (`is_catalog_segment`), segment fields as action-stat arrays, product
  reporting as a separate capability with a documented SDK enum gap, three
  non-additive ledgers (Meta claim, Shopee channel claims, settlement), dated
  Shopee Indonesia fee scenarios (Nov 2026 vs Dec 2026/Jan 2027), graded
  operating playbook, CPAS learning rules and a phased dotads-meta plan.
  Design only; no provider change yet.

### dotsync: update notice on other devices; meta-ads 1.3.1 default — 2026-11-05

- After a background pull, the next interactive shell shows once what was
  pulled (up to 8 commit subjects) and any `action:` reported by post-pull
  reconciliation. Pending actions repeat on later up-to-date autopulls.
- `dotads-meta` default CLI is `meta-ads` 1.3.1 (facebook-business 26.x,
  API v26.0). Post-pull `setup --workspace-only` and `doctor` check the
  installed SDK offline and flag versions below 26; nothing installs in the
  background.

#### Other devices

- Next shell after the pull shows the notice. If it says to upgrade, run
  `dotads-meta setup` once (Marketing API v24.0 support ends 2026-11-10), then
  `dotads-meta doctor --bm <KEY>`.

### DotAds Meta: delivery, learning and Pixel 2026 guidance — 2026-11-05

- New `meta-ads-cli/references/algorithm-and-learning.md`: 2026 Andromeda,
  GenRecs and GEM facts with their limits, learning phase and significant
  edits, measurement changes (view windows removed 2026-01-12, link-click-only
  click attribution 2026-03, on-device conversions from 2026-11-12), checks for
  turning evidence into hypotheses, and an ad-improvement order.
- New `meta-ads-signal-engine/references/PIXEL_2026_CHANGES.md`: how Pixel,
  CAPI and datasets work, Meta-enabled CAPI, Pixel AI feature, on-device
  conversions, and a requirements checklist.
- Version facts refreshed: CLI 1.3.1 / SDK 26.0.2 / API v26.0 verified;
  v24.0 Marketing API support ends 2026-11-10.

### DotAds Meta: history request budget — 2026-11-05

- Live `history` reads inventory once and requests only Insights for the other
  four windows (about five times fewer inventory requests); reusing snapshots
  record `source.inventory_source`.
- Meta throttling (API 4/17/32/613/80004, HTTP 429) is no longer retried after
  1–2 seconds. The run stops further requests, marks skipped work
  `RATE_LIMITED_SKIPPED`, and `history` skips later windows for a later retry.
- Snapshot publication no longer rescans growing media/destination indexes per
  reference (quadratic). An AUTOSTOCK-sized snapshot drops from ~7 minutes to
  ~1 second with byte-identical index output.

### DotAds Meta: bounded creative payload recovery — 2026-11-04

- A later full-field creative page can exceed Meta's response-size limit even at
  25 rows. Its explicit reduce-data rejection now reduces the same cursor to
  10, then 1 if needed; records safe adjustment metadata and keeps every field.
- Reductions are bounded and never skip records, relax account identity, follow
  next URLs or bypass the page budget. Unrecoverable pages remain partial;
  previous immutable reports and learning versions are preserved.
- `run --bm KEY` without a brand now passes the selected BM as `BUSINESS_ID`
  and drops an inherited `AD_ACCOUNT_ID` that may belong to another BM.

### DotAds Meta: live read-test inventory transport — 2026-11-04

- Default campaign/ad-set/ad inventory scope explicitly excludes `DELETED`, which
  v26.0 rejected in bounded live GET tests; keeps ARCHIVED and other supported
  states, records exclusions, and preserves old failed-scope evidence unchanged.
- Full-field creative requests use 25-row pages after live 100-row requests
  failed as oversized. Field coverage is unchanged; cursor exhaustion, page
  limits, partial results and account isolation retain their existing guards.
- Operator-designated dummy/test intent is account-local metadata, not proof of
  a sandbox or authorization for live ad/budget/account mutations.

### DotAds Meta: scoped learning and private portable evidence — 2026-11-04

- History appends account/date/snapshot-scoped observations to the existing memory
  owner without promoting winners, rules, causal claims or spend decisions.
- Immutable `INVENTORY.md` and `QUERY-DETAILS.md` expose all sanitized returned
  resource/query fields, coverage and raw actions; new renderer revisions preserve
  existing reports.
- `learn record/list --account` adds an evidence-pinned observation → hypothesis →
  experiment → outcome lifecycle with explicit protocols and parent scope.
- Offline `learn export/import --account` carries scoped entries and referenced
  evidence only; verifies hashes/identity/conflicts, deduplicates imports and
  preserves local economics, notes and history/sync pointers. No network transfer,
  credential sharing, automatic cloud sync, or model training is implied.

### DotAds Meta: five-window history evidence — 2026-11-04

- `history --account act_ID --plan` resolves account-timezone yesterday,
  last 7/30/90 completed days and this month including incomplete today.
  Collection is a separate authorized read; selected period exports work offline.
- Immutable account-local history links snapshot/query provenance, keeps measured
  zero separate from missing/empty/error evidence, and preserves the last complete
  history after partial refresh. Windows are never summed.
- Observation → hypothesis → controlled experiment → outcome remains a reviewed,
  operator-owned workflow, not automatic winners, profit claims or model training.
  No live account validation or production/spend mutation is implied.

### DotAds Meta: BM auto-setup and account-local Markdown — 2026-11-04

- Named device-local `META_BM_<KEY>_NAME` / `_ID` / `_ACCESS_TOKEN` profiles
  prepare isolated BM roots through offline `setup --workspace-only` and the
  existing post-pull `ai-memory-link` reconciliation. Nonempty local token
  configuration is not proof of API access; no API calls or installs run on pull.
- Multiple BMs require explicit selection; missing/conflicting token references
  never fall back across BMs. Existing flat workspaces stay untouched.
- Sync or `init --account` allocates/reuses `Account Name (act_ID)` folders.
  Campaign work and Markdown human reports stay there; internal JSON preserves
  state and evidence. Legacy renderer/revisions remain compatible.
- Selected media defaults to shared BM `assets/`; optional temporary copies
  prohibit moves and never trigger automatic cleanup.
- Other devices: pull through `dotsync` (or run `ai-memory-link` after plain Git
  pull), configure local named profiles, then use `--bm KEY`. Private tokens,
  reports and assets are not transferred by dotfiles. No commit/push is implied.

### Pi: Sonnet 5.5 default, quieter transcript, and isolated Playwright MCP — 2026-11-04

- Startup model `cc/claude-sonnet-5-5` with `defaultThinkingLevel: medium`;
  Opus stays one `Ctrl+P` away for hard work, `Shift+Tab` changes the level.
- `hideThinkingBlock: true`: thinking shows as `Thinking...` (`Ctrl+T`
  reveals it); answers stay in full and tool output was already collapsed by
  default (`Ctrl+O`). Display only; it does not change token use.
- `pi-9router-restore` now also seeds missing `hideThinkingBlock`,
  `quietStartup`, `defaultThinkingLevel`, and `enabledModels` entries into an
  existing `settings.json` without overwriting local choices, deduplicates
  repeated `packages` (preferring version-pinned entries) and `enabledModels`,
  and adds `-builtin:mcp` / `+codemode` if a device still carries
  `pi-mcp-adapter`.
- `config/ai/mcp-servers.json` and `bin/ai-mcp-sync` add `--prefix /tmp`,
  `--isolated`, and `--output-dir /tmp/playwright-mcp` to
  `@playwright/mcp@0.0.84` (preventing project `package.json`
  `devEngines.runtime` checks from aborting `npx` with `EBADDEVENGINES`,
  avoiding concurrent profile-lock collisions, and keeping
  `.playwright-mcp/traces` out of repository working trees), and sync Pi's
  `description` and `toolExposure` (`browser_run_code_unsafe: hidden`) into
  `~/.pi/agent/mcp.json`.
- Added `@narumitw/pi-worktree` (`/worktree`: create, inspect, switch, and prune
  Git worktrees while transferring the active Pi conversation to the new
  worktree directory) and `@narumitw/pi-btw` (`/btw`: side-question overlay
  thread that preserves the main conversation history and prompt cache); both
  register only TUI slash commands with zero extra model tools.

### Pi: propagate the package set to existing devices — 2026-11-03

- `pi-9router-restore` adds tracked packages missing from an existing
  `settings.json` (by package name; local pins, extra packages, other keys and
  file mode kept) and `rewind.retention` when absent. Re-runs are no-ops.
  Explicit by design: `dotsync autopull` never installs extension code.
- Verified end to end on `rich`: a real Pi session wrote a file and
  `pi-rewind-hook` recorded `refs/pi-rewind/store` without staging anything;
  `ai-ask pi` read the file and had no write tool.

### Pi: full tracked configuration and Claude Code–level capabilities — 2026-11-03

- `config/pi/settings.json` now mirrors the live portable settings: startup
  model, `enabledModels`, `quietStartup`, ten packages (`cc-safety-net`,
  `pi-lsp`, `pi-fff`, `pi-subagents`, `pi-background-tasks` added beside the
  web/browser pair) and a bounded `rewind.retention`. Auth, models, trust and
  sessions stay device-local.
- New packages, source-read before install: `@narumitw/pi-plan-mode` (`/plan`),
  `@juicesharp/rpiv-todo` (task list), `pi-rewind-hook` (file restore via
  `/tree`/`/fork`, snapshots under `refs/pi-rewind/store` with a temporary index).
- New `config/pi/pi-lsp.json`, seeded by `pi-9router-restore` (local file wins).
- `pi()` defaults `PI_BG_FEATURES=process`: `pi-background-tasks` keeps
  background shell tasks only; its `attribution` default reads Claude Code
  account IDs from `~/.claude.json`.
- `ai-ask pi` runs with read-only `read,grep,find,ls` (no extensions, MCP or
  project-local `.pi`) instead of `--no-tools`.
- Tests: `pi-9router-restore-test`, `shell-wrapper-test`, `ai-ask-test`.

### Pi: device-local package additions and the MCP adapter rule (TASK-176) — 2026-11-03

- The tracked `config/pi/settings.json` keeps the pulled baseline. `dot` keeps
  local packages the baseline does not carry; `pi-9router-restore` only adds
  tracked packages, so they survive a pull, and the device records them in
  `~/.config/ai-local/device.md`.
- `config/pi/README.md` now states the rule a device follows when it installs
  `pi-mcp-adapter` instead of Pi's built-in MCP extension: `-builtin:mcp` in
  `extensions` and `+codemode` in `defaultTools`, because both register `/mcp`
  and only the built-in extension turns codemode on by itself.
- `config/ai/adapters/pi.md` records the one-MCP-owner rule in the shared Pi
  context; each device records its chosen MCP implementation and its local
  packages in `~/.config/ai-local/device.md`.

### Cloudflare Asia-Pacific placement default (TASK-175) — 2026-11-02

- New `skills/local/cloudflare/references/apac-placement.md`: what each layer
  lets you choose (D1/R2 `--location apac` at creation, Durable Objects
  `locationHint` `apac-se`, Worker `placement`), what it does not (visitor PoP,
  Asian jurisdiction), CI creation trap, migration of existing resources.
- `cloudflare` skill routes ID/SEA projects to it (row + working principle);
  owner default recorded in `memory/preferences.md`.

### `dotuiux compare`, template signals, owner pick (TASK-174) — 2026-11-02

- New `dotuiux compare <url> --ref design/refs/<host>`: side-by-side sheets
  (reference left, build right) per width, scaled to ≤ 1400 px and cut into
  parts; `report.md` with both section outlines and the DESIGN.md C-items;
  `review-prompt.md` for an independent reviewer (blind read first).
- `teardown` and `check` record a section outline; new warn rules
  `section-count`, `eyebrow-overuse`, `numbered-labels`, `mono-overuse`.
  Floor set unchanged.
- `validate` warns when DESIGN.md exceeds 150 lines, lacks
  `Picked-by: owner <date>`, or has no C-items (warnings only).
- Skills: `dotuiux` adds compare and an independent visual verdict;
  new `references/reference-reading.md`; `design-taste` uses one capture
  path (`dotuiux teardown`) and records the owner pick; `ui-validation`
  points the visual verdict at `compare`.

### Pi defaults and retired Pi helpers — 2026-11-02

- Pi's tracked startup model is `9router-fantastico/cc/claude-opus-5-5`.
- New `config/pi/pi-fff.json` (`enableHomeDirScanning: false`), seeded by
  `pi-9router-restore`, stops `@ff-labs/pi-fff` indexing all of `$HOME`.
- Removed the never-loaded `compact-free` extension with `pi-compact-test`, and
  the one-off `9router-credential-migrate` (+ test); the key lives in
  `secrets-env`. The restore deletes old `~/.pi/extensions/compact-free` copies
  and `ai-memory-link` prunes the dangling command links.

### Private repository CI (TASK-173) — 2026-11-01

- The repository is private. Pushes and PRs run the Ubuntu self-test and design
  fixtures; the macOS self-test runs weekly and on demand (10x minute billing).

### Device-side lock enforcement (TASK-171) — 2026-11-01

- `ai-rule-lock` now signs with Ed25519 (stdlib, RFC 8032 vectors checked)
  keyed from the owner's password. Devices pin the owner key on first contact
  and reject an edited, unsigned or foreign-signed rule set after a pull,
  restoring the last signed rules without needing the password. A new password
  must be endorsed by the old one. The previous HMAC signature is replaced.
- TASK-172: first-contact `check` reports that the next link pins the key
  (it never writes); malformed rule entries are errors, not tracebacks.

### Owner-locked rules (TASK-170) — 2026-11-01

- Add `bin/ai-rule-lock` and `config/ai/locked-rules.json`: the address
  "Paduka Ongki" (CORE, identity, preferences, and any other "Paduka <name>")
  and the `dotads` / `dotuiux` naming blocks are restored by `ai-memory-link` on
  every device, reported by `--check`, and signed with an HMAC keyed by the
  owner's password; CI verifies the signature with the `AI_RULE_LOCK_KEY`
  secret. `bin/ai-rule-lock-test` covers rename, bare name, deleted slot,
  deleted block and unsigned rule change. Memory routing now also triggers
  `meta-ads.md` on "dotads".

### `dotuiux` UI/UX loop (TASK-165, TASK-167) — 2026-10-31

- Add the `dotuiux` command and skill: `init` scaffolds `design/brief.md` and
  `DESIGN.md` without overwriting, `teardown` captures live sites at
  360/768/1440 and refuses gallery hosts, `check` reports fail / warn /
  allowed / not checked (13 harm-only floor rules; warns overridable by
  `allow: <id> — <reason>`), `validate` checks the project files. Zero
  dependencies; reuses `design-taste/scripts/ui-ref.mjs`; output stays in the
  client repository. `bin/dotuiux-test` runs in the full design-tool CI job.
- TASK-167 brings it to the same integration level as `dotads-meta`: system-map
  lookup rows locked in `system-map-test`, a routed skills-memory pointer, this
  changelog entry, and the skill's brief and reference-count wording aligned
  with the scaffold and the research brief.
- TASK-168 closes what the research left open: accepted decision D2 becomes the
  warn rule `display-tracking` (display text ≥ 24 px tighter than −0.02em;
  tighter only via `allow: display-tracking — <reason>`); `teardown` removes a
  ref directory it created when a gallery is reached after the first capture;
  a browser fixture now proves contrast still PASSES on a fully measured page.
  Both new behaviours were mutation-checked (reverting each fails its test).
- TASK-169 fixes what a run on four real built pages and a primary-source
  check found. Contrast was NOT CHECKED on all four; it is now bounded over
  gradients (fail only if the best case fails, pass only if the worst case
  passes), the scan scrolls instantly (smooth scrolling hid a whole 84k px page)
  over up to 120 screens within a time budget, thin pseudo-element lines (≤ 4 px
  underline bars) and off-page skip links no longer distort results; every
  other painted pseudo-element band on the page (background, border, shadow;
  positioned or grid-placed) keeps text in its containing block NOT CHECKED. `lcp-entrance` fails only on a hidden start
  (web.dev LCP), including a fading hero that hands LCP to a paragraph;
  `target-size` gains the WCAG 2.5.8 user-agent exception; `ease-in` is
  labelled owner decision D1; new warn `heading-skip`. Evidence and the D8
  sandbox trial: `~/Documents/work/research/dotuiux/04-*.md`, `05-*.md`.

### Repository entry points and discovery

- Keep the root README short and neutral; setup, operating contracts and
  verification guidance remain in their existing documentation owners.
- Remove repository discovery topics. Public files and repository names remain
  searchable; this is reduced discovery metadata, not an indexing or access block.
- Use the Git commit as the installed revision. This documentation update does
  not create a release tag or a separate version file.
- The system-map inventory check, 72-query lookup regression and focused
  documentation link checks passed for these entry-point edits.
- The preceding implementation snapshot `b70a227` passed the hosted Linux,
  macOS and full design-tool jobs in
  [Core runtime run 40555479199](https://github.com/ongkipro/dotfiles/actions/runs/40555479199).
  This is historical evidence for that commit, not a result for later changes.

### On-demand Meta knowledge and campaign learning — 2026-10-28

- Add a small routed Meta knowledge card linking the existing algorithm, market,
  campaign, economics and terminal references; private account data stays outside
  dotfiles. Reusable findings require evidence and review before skill updates.
- Clarify the campaign decision procedure with dated Meta Performance 5 support,
  conditional structure examples, backend economics and explicit uncertainty.
  Memory routing regression and six focused inclusion/exclusion probes passed.

### Scoped Meta account reporting runtime (TASK-155)

- Read account inventory and explicit Insights scopes through the installed
  official SDK, with pure pre-credential planning, bounded pagination/retries,
  declared fields/status filters and sanitized failures. Existing CLI writes
  remain behind their own dry-run/approval gates.
- Add account registry, private immutable snapshots, per-scope complete-success
  pointers, reproducible Markdown/CSV report revisions and offline export input.
  Partial/failed refreshes never become measured zero or replace complete data.
- Add journaled local asset copy/move and hash-bound reference-only adoption;
  explicitly selected legacy root folders preserve their files/deployment state.
- Real-account access, effective server settings, scheduled backfill,
  network checkpoints, remote downloads/captures and full operational cutover
  remain separate verification or implementation work.

### Verified Meta workspace bootstrap and review provenance (TASK-154)

- Reject symlink report roots on both installers and fail when private `0700`
  permissions cannot be verified. CLI init rejects symlink scaffold destinations.
- Resolve bare workspace names consistently under Documents; explicit `./` and
  absolute paths retain their own destinations and existing files/state.
- Query pipx's effective shared environment, stop failed recovery steps, retry
  installation at most once, and verify the requested executable afterward.
- Retain historical approval hashes and record fresh reviews separately. Local
  folder creation remains distinct from account export and report automation.

### Cross-device `dotads-meta-report` workspace bootstrap (TASK-153)

- `install.sh`, `install-macos.sh`, and `dotads-meta setup`/`init` create
  `~/Documents/dotads-meta-report/` with mode `0700` across Linux and macOS.
- `dotads-meta init <act_id--slug>` resolves bare account/brand names under
  `~/Documents/dotads-meta-report/` and populates `ad_account_id` and `brand`
  while preserving explicit directory arguments.
- `dotads-meta setup` recovers automatically when Ubuntu/Debian `pipx` lacks
  `ensurepip` and a user-space `pipx-bootstrap` exists; `SKILL.md` and
  `rules-and-tutorial.md` examples now point to `~/Documents/dotads-meta-report/`.

### System map as a measured dictionary (TASK-145)

- `--find` federates project-memory, Kelola, and skill indexes; each link is a
  candidate, each entry one result; stopwords, substring names, stable stems,
  test and historical-page demotion.
- Coverage gate 371 -> 517 members plus a catch-all: environment, CI, OMP/Pi, hooks, evals,
  skill commands, helpers, tests, research; Kelola checked against its index;
  same-page anchors validated.
- Six wrong and more than a dozen vague command notes, five memory notes, rewritten from
  their sources. A 72-query owner set is locked in `system-map-test`
  (100% top 3, >=90% first). The page gained usage notes, contents, and a
  reliability section.

### Queryable system map (TASK-144)

- `system-map --find <terms>` ranks sitemap entries (name and path over section
  over note, curated intents first, each page once; `--limit`, `--json`).
- The sitemap opens with 21 `Quick find` intents and states eight architecture
  invariants; `--check` rejects an entry without a note.
- References studied (llms.txt, aider repo map, rust-analyzer ARCHITECTURE.md,
  Backstage catalog, Diátaxis, repomix) and what was adopted or deferred:
  [system-map references](docs/research/system-map-references-2026-10-25.md).

### Generated system-map inventory and coverage gate (TASK-141)

- `system-map` renders the sitemap inventory and `--check` (run by
  `ai-policy-lint`) fails on an unlinked tracked memory, skill, command,
  device, template or top-level doc, a project memory missing from
  `MEMORY.md`, or a broken relative link. Hand-kept counts were removed.
- Linked the 9 commands, 2 templates, 13 documents and 1 skill the first run
  found, indexed 5 routed but unindexed project memories, and corrected the
  FormalinADS gateway summary (senangPay is a DOKU company).

### Decision-trial guidance provenance (TASK-138)

- `ai-workflow-eval` accepts optional self-reported `guidanceRead` and labels each
  failed case `expected-owner-read` or `expected-owner-unread`; results are
  unchanged; paths are normalized, deduplicated, and traversal, absolute, home,
  drive, or URL forms fail closed.
- `development-kit` states pinning, scope, regression checks, and independent
  review for skill-system changes after one read-labeled trial per revision
  pointed to that gap (self-reported, not a reliability rate).

### Development-kit completeness audit (TASK-137)

- Standalone templates gain conditional sections instead of new files: `PRD.md`
  Quality attributes, `ARCHITECTURE.md` Threats and controls, `AGENTS.md` Test
  strategy and Definition of done, `OBSERVABILITY.md` Runbook.
- `development-kit` description names skill-system improvement, CLI onboarding,
  upstream adoption, and research-only questions; `full-stack-development`
  covers cross-layer repair and checks both authorization and persistence.
- Sources, decision trials, and open items:
  `docs/research/development-kit-audit-2026-10-25.md`.

### Cross-platform CI repair (TASK-136)

- Integrated remote WSL/device updates while preserving all unrelated local edits.
- Meta naming checks use native Git search, including untracked maintained files,
  without requiring ripgrep on CI runners. Fatal search errors still fail.
- Linker/recall fixtures canonicalize temporary roots so macOS `/var` aliases
  do not produce false path mismatches.
- Telemetry uses exclusive first creation followed by plain existing-file append,
  avoiding the Darwin create/open race while retaining descriptor/link guards.
- Synthetic workflow servers bind numeric loopback without reverse DNS. Oracle
  SQLite handles close after each operation; mutation checks remain unchanged.
- Toolchain probes use unique private temporary homes and preserve pre-existing
  PID-named paths. WSL shell edits now trigger CI and receive Bash syntax checks.
- Local aggregate passed 77/77; full browser workflow passed 30/30. Independent
  portability review and symlinked temporary-root fixtures passed. Hosted
  Linux/macOS confirmation is recorded only after an actual run.

### Added

- Explicit staged lessons through `delivery-learning stage`, automatic verified
  PASS finalization, private candidate harvesting, and idempotent `finalize`
  recovery. New signals bind verification event hashes without copying logs.
- `ai-recall`: private SQLite FTS5 recall over selected repository contracts and
  verified historical learning/run metadata, with source citations, provenance,
  refresh deletion, and sensitive-source exclusion.
- `ai-schedule`: allowlisted offline `repo-status` and `dotads-validate` jobs,
  due ticks, foreground scheduling, pause/resume/removal, run history, exclusive
  execution, and visible UNKNOWN results for interrupted attempts.

### Changed

- The Meta Ads helper is now `dotads-meta`. Retired aliases are removed and a
  regression guard prevents their return. Deployment state writes are atomic;
  invalid state blocks execution, and selected brands override inherited account
  defaults. Live account operations were not exercised.
- Existing devices reconcile executable links through the post-pull
  `ai-memory-link` entry point. Up-to-date autopull retries reconciliation;
  owned dangling links are pruned while personal files and foreign links survive.
- Whole-corpus skill audit covers 77 entrypoints and 22 upstream provenance
  sources. Shadcn guidance now fits the 500-line budget; Postgres scope is visible
  within the discovery budget; learning and execution guidance use the new tools.
- Three Cloudflare entrypoints received verified upstream updates with explicit
  local-fork provenance where missing sibling links need external references.
  Cloudflare One no longer recommends Audit SSH after its documented EOL;
  see [API deprecations](https://developers.cloudflare.com/fundamentals/api/reference/deprecations/#2026-05-13)
  and [DLP Passive Detection](https://developers.cloudflare.com/cloudflare-one/data-loss-prevention/passive-detection/).

### Whole-system hardening (TASK-135)

- Meta deployment state binds account and parent identities, detects effective
  brand-default drift, rejects duplicate keys, and serializes local apply with
  explicit recovery for uncertain remote outcomes.
- Installers preserve malformed shell files and foreign launchers, and bootstrap
  Claude/Codex hooks on fresh homes. Context collisions fail reconciliation.
- Backup names include container identity; discovery and partial dump failures
  are visible. Installed tmux paths, sysfs batteries, bounded shell completion,
  and JSON/HTML/CSS language-server mappings are corrected.
- MCP sync compares managed values and preserves private modes. Learning checks
  final retrieval budgets, telemetry rejects unsafe links, status routing keeps
  execution references, and Pi falls back on failed/incomplete compaction.
- Release probes pin validated destinations with hostname/TLS checks. Fenced
  examples stay inactive; cross-stack UI requirements and canonical resume and
  skill-statistics evidence cannot silently pass missing/invalid checks.
- Secret scans fail on fatal Git errors; vendored refresh stages all downloads
  before replacement and distinguishes network failures from missing files.
- Node pin advances to 24.22.1; adopting devices must migrate version-local npm
  globals. The audited device retained all 21 package versions and 36 executable
  names, with real CLI/LSP checks and the old runtime preserved.
- Five existing design-tool suites join automatic
  checks; maintained documentation triggers Core runtime CI.
- [Research and adoption notes](docs/research/dotfiles-reliability-sources.md)
  retain community/thread/video references, corroboration, recovery, and limits.

### Verification

- TASK-135: final Linux core aggregate **77/77 PASS** under Node 24.22.1 and
  Pillow 13.0.0, including real browser fixtures. The initial Shopify failure
  remains recorded; exact-version npm-global migration repaired it without
  weakening the test. Focused review regressions, syntax/workflow/policy checks,
  and independent integration review passed. Final code/config matched the
  tested snapshot; 11 unrelated dirty files remained byte-identical.

- TASK-133 focused gates passed: learning lifecycle and harvest, full
  delivery-ledger regression, recall (15 scenarios), scheduler (10 scenarios),
  all 77 skill checks (zero warnings), command/installer/device-sync integration,
  policy lint, and an independent review. Exact commands and results belong to
  `.delivery/`; these counts describe local fixtures, not fleet reliability.

### Boundaries and adoption

- Candidates require review before canonical memory/skill changes. Recall is
  advisory full-text search and does not ingest raw chat or verification output.
- No real scheduled job, cron entry, system service, paid model call, or mobile
  gateway is enabled. Checkpoints and phone access remain deferred.
- After publication, existing devices use `dotsync pull` (or normal autopull)
  to receive the commands. Plain Git pulls need `ai-memory-link && skill-update`.
- Focused regression suites use isolated homes, local Git remotes, synthetic
  evidence and credentials. This audit does not recertify every vendor API
  example or establish reliability across all native AI runtimes.

## v2026.10.09

design-taste: independent cross-family visual review, enforced by the gate.
After v2026.10.08.6 agy passed the gate with self-praising critiques, a
same-family subagent review, then its own leading prompt with a prefilled
`Verdict: PASS` and a `touch`ed review file. With this release the same
fixed demo prompt produced a clean, specific page: Claude reviewed it through
the script, agy fixed findings each round, and the gate passed with no edits
to the review.

### Added

- `scripts/visual-review.py`: slices full-page screenshots to viewport height,
  sends the canonical prompt from `references/visual-review.md` through
  `ai-ask` to another model family (refuses the author's family), writes
  `design/review.md` with prompt, image, and output hashes, and stops at five
  rounds (`design/review-rounds.log`).
- `design-gate.py`: `review` check (script-written, hash-verified, other
  family, same screenshots as the critique, `Verdict: PASS`), `headline`
  (colored word in h1/h2), and `stat` (placeholder set as a big figure).
- `references/visual-review.md`: reviewer prompt with the generic-look list,
  unsourced-claim and owner-photo rules.
- CORE and `ui-validation`: a new or redesigned public page is done only when
  `design-gate.py` exits 0.

## v2026.10.08.6

design-taste: executable delivery gate. Two agy runs (an ads report and a
fresh company profile) read the skill, then wrote a reference table from
memory, never opened their own screenshots, and shipped the same tech-mono
look; the text rules already banned it, nothing enforced them.

### Added

- `scripts/design-gate.py` (+ `test-design-gate.py`): exit 1 unless the design
  artifact cites two `ui-ref` capture dirs and a `## Render critique` with
  narrow/wide screenshots newer than the source, and unless monospace, `//`
  separators, numbered labels, tracked uppercase labels, and Tailwind default
  blue/indigo stay under limits. `gate-allow: <check> - <reason>` records a
  look the brief asks for. Both observed projects fail it; a clean fixture
  passes.
- SKILL.md: research step requires `ui-ref` captures; polish step requires
  opening the screenshots and writing the critique; §8 requires the gate's
  final line; §4.3.1 names the tech-mono template; §4.5 bans drawn "project
  photos" and asks for reader-level vocabulary.
- `design-discovery.md` template: capture-dir column, Render critique and
  gate line.

### Removed

- design-taste: 11 navigation-only pointer files under `references/`.

## v2026.10.08.5

Motion: researched trends and sources, corrected vendored GSAP skills.

### Fixed

- `gsap-*` (checked against gsap.com docs; logged in each `.local-fork`):
  `refreshPriority` higher refreshes first (was inverted); Observer default
  `type` is `"wheel,touch,pointer"`; Flip `nested`/`scale`; ScrollTo has no
  `element` option; `MotionPathHelper.create` signature; `easeReverse`
  (GSAP 3.15) with `yoyoEase` deprecated; timeline default position is the
  end of the timeline. Upstream `greensock/gsap-skills` is unchanged since
  2026-04-21 with these issues open.
- `motion-craft.md` reduced motion: drop movement, keep opacity/color
  feedback; the blanket `0.01ms` reset is a last-resort floor only.

### Added

- `motion-craft.md`: tool precedence (CSS → `@starting-style` → CSS
  animation → WAAPI → Motion → GSAP → Rive/dotLottie; GSAP license is
  non-OSI), M3/SwiftUI spring tokens and the CSS `linear()` caveat, View
  Transition rules, smooth-scroll stance, Motion library notes, gesture
  rules, performance/accessibility gate, generated-motion tells, motion
  policy per surface. Sources: Emil Kowalski skills, Motion AI Kit, ibelick
  ui-skills, Vercel guidelines (all MIT), NN/g, WCAG, Material 3, Apple HIG.
- `motion-platform-support.md`: dated Baseline table (same-document View
  Transitions Baseline 2025-10-14; cross-document and scroll-driven
  animations lack Firefox), re-verify quarterly.
- Astro: native `@view-transition` by default, `ClientRouter` only when
  needed; WAAPI in the motion ladder. Next.js/shadcn: Motion lookups via
  `mcp.motion.dev`; vaul is unmaintained and the shadcn Drawer moved to
  Base UI. Admin: motion policy; the `motion ^11` pin marked historical.

## v2026.10.08.4

### Changed

- `preferences.md` (owner decision): style rules are now research-driven
  per project instead of a fixed house look. Shape language (radius,
  surfaces, gradients, references) and section dividers follow the surface
  catalog, inspected references, brand, and the distinctness check, recorded
  in the design artifact; flat/micro-radius is one valid direction, not the
  default. Quality rules stay fixed: no decorative Sparkles, no invented
  meters, one contact CTA, solid star ratings.
- Star-rating color: the old ambers fail WCAG 1.4.11 on white (`#f59e0b`
  2.14:1); light-surface default is now `#d97706` (3.18:1).
- `design-taste` §1.5, §2.1, §4.3.1 aligned with the change.

## v2026.10.08.3

### Added

- `design-taste` §2.1 cross-project distinctness and
  `scripts/portfolio-scan.py` (+ test): lists fonts, radius, accent, and
  direction of the owner's recent projects and flags recurring choices and
  shared templates. Evidence: of the 15 latest projects, Inter in 9, Inter +
  Cinzel in 8, shadcn default `0.625rem` radius in 9; seven are separate
  brands on one `adsbookcms` engine with an unchanged theme layer. New work
  avoids recurring choices and differs from recent projects on two or more
  axes; brands on a shared template get their own theme layer.

## v2026.10.08.2

### Fixed

- `astro-development`: `astro check` needs `@astrojs/check` + `typescript`;
  when missing it opens an interactive prompt that hangs agents (`--yes` skips
  it); with TypeScript 7 it errors out, so use `@astrojs/ts-content-mapper`
  or report type-checking as not run (verified in Astro 7.3.7 source).
- `design-taste` delivery gate: new work is rendered twice (after the macro
  composition pass and at the end), both captures recorded; found by the
  e2e company-profile build.

### Other devices

- Nothing beyond the normal autopull. If a device ever needs
  `mise install node@<v> --force`, record and reinstall its global npm CLIs
  first: the forced reinstall deletes them (lesson candidate captured).

## v2026.10.08.1

Surface catalog for every public web surface type, admin contradictions
fixed against primary sources, and instruction conflicts found by an
end-to-end company-profile build.

### Added

- `design-taste/references/surface-catalog.md`: job, anatomy, evidence, and
  Indonesia/Malaysia compliance for compro, landing, sales page, advertorial
  (EPI 2020 4.13 and 4.6.3 "#sponsor", Dewan Pers 2012, Content Code 2022 6.3,
  FTC), lead magnet, donation, government, portfolio, waitlist, storefront,
  marketplace, directory, booking, news, docs, customer portal; component
  taxonomy and state baseline. Routed from `design-taste` §0 and §9.
- `admin-dashboard/references/operator-surfaces.md`: Indonesian marketplace
  order queues, inventory ledger, finance presentation, audit-log UI.

### Fixed

- Admin baseline colors failed WCAG: error text `#ef4444` 3.76:1 → `#b91c1c`
  6.47:1; success/warning/info marks and placeholder replaced (all ≥4.5:1);
  Okabe-Ito no longer called accessible by default (most hues <3:1 on white).
- `Intl` IDR is display-only (it rounds silently); impersonation exit is
  authenticated and CSRF-protected; order status uses four axes; disabled
  reasons are visible text, not tooltips; three destructive tiers; Carbon
  density 24/32/40/48/64.
- Conflicts from the e2e build: `copywriting` meta title/description follow
  the owner SEO invariant (55–70 with ` - Brand`, 120–155); the compro niche
  respects the contact-CTA invariant; placeholder logos are preview-only;
  `ui-validation` has a runner fallback for projects without Playwright.

### Other devices

- Shell autopull or `dotsync pull` applies it; nothing else to do.

### Verification

- Contrast re-measured with `contrast.py`; EPI clauses checked verbatim in
  the primary PDF text; e2e company-profile build: DESIGN.md before code,
  references captured, owner content marked pending, 24/24 browser checks.
- `skill-check` 74 skills 0 failures 0 warnings; `skill-map-test`,
  `ai-policy-lint`, `skill-surface-check`, `skill-check-test`,
  `skill-update-test`, `dotsync-test`, `test-tells-scan.py`,
  `test-contrast.py` passed.

## v2026.10.08

Removed `impeccable`; rebuilt the UI/UX route around sourced, checkable rules;
patched backend and security skills from verified upstream sources.

### Removed

- `impeccable` skill, its mandatory critique step in `CORE.md` and every
  sibling route, and its `skill-map` entry (`f145ebb`). Visual critique stays
  with `design-taste` / `admin-dashboard`; browser proof with `ui-validation`.

### Changed

- `design-taste`: generated-look calibration and plan check (Anthropic
  `frontend-design`, Apache-2.0); decision record written before the first
  visual edit, with page anatomy; real-product reference sources; Indonesian
  triggers; new niche `professional-services.md` (B2B service firms);
  `tells-scan.py` adds `arrow-label`, `middot-meta`, `default-look-palette`.
- `design-taste/references/accessibility-notes.md`: 14 more web interface
  checks (Vercel Web Interface Guidelines, MIT); `ui-validation` runs them as
  a `file:line` pre-flight.
- `shadcn-ui`: missing official composition/color rules (official `shadcn`
  skill, MIT), style choice as a density decision (Mira/Rhea dense, Lyra/Sera
  sharp), KPI recipe moved to semantic tokens.
- `admin-dashboard`, `admin-product-ux`: table and filter craft (Pencil &
  Paper, 2026), MIT table registries, AGPL and stock-template guardrails,
  reference sources.
- `application-security`: `references/supply-chain.md` (pnpm/npm install
  hardening with verified versions, package-existence gate), pre-commit
  scanner gate, prototype-pollution and whole-object serialization sinks.
- `supabase-stack`: anonymous-role RLS trap, token validity after user
  deletion, RLS on every exposed table, pgTAP RLS tests, incident rationale.
- `openapi-spec`: RFC 9457 problem details, cursor pagination with bounded
  `limit`, 429 + `Retry-After`; `references/http-api-design.md` (Zalando
  rules, CC-BY-4.0).
- `better-auth-security`: organization RBAC in `references/auth-flows.md`
  (server `hasPermission`, last-owner and deletion guards).
- `native-first`, `postgres-drizzle`, `testing-engineering`,
  `prd-taskbreaker`, `github-actions`: package-existence check,
  `pg_stat_statements` and N+1, Testcontainers vs PGlite vs pgTAP, vague-term
  spec check, optional zizmor.
- `dotsync pull` / `autopull` now also run `skill-update`, so a pulled skill
  add or remove reaches every runtime (Codex per-skill links) on other devices.

### Other devices

- `dotsync pull` (or the shell-start autopull) applies this release, including
  the skill sync. Then delete the leftover CLI cache outside the repository:
  `rm -rf ~/.impeccable`. Details: `docs/ai-memory-sync.md` § Another device.

### Verification

- Claims checked against primary sources (vendor docs, source code, papers);
  unverifiable ones dropped. `skill-check` 74 skills 0 failures 0 warnings;
  `skill-map-test`, `ai-policy-lint`, `skill-surface-check`,
  `skill-check-test`, `skill-update-test`, `dotsync-test`,
  `test-tells-scan.py`, `test-contrast.py` passed.

## v2026.09.29.1

Memory-only follow-up to the morning tag: three facts learned in the day's
AdsBookCMS and UI work, no skill or runtime change.

### Changed

- `projects-platforms.md`: zvarashop rejoined the AdsBookCMS product line
  (install `cdc2d6c`, merge parent product `cf665db`) after its store-authored
  `0055`–`0057` migrations left the chain; how to import a `wrangler d1 export`
  dump locally (tables first, then rows, then indexes, with
  `PRAGMA defer_foreign_keys = true`).
- `preferences.md`: UI invariant — at most one WhatsApp/contact call to action
  per page, placed after the user's task is done.
- `workflow.md`: when directing another AI terminal, write prompts as the lead
  developer's direct technical instructions, without relay attribution.

### Verification

- `ai-memory-check`, `ai-memory-check-test` and `ai-policy-lint` passed;
  `ai-doctor` OK (notes: three lesson candidates awaiting `ai-learn` review).

## v2026.09.29

A full skill audit: every owned and vendored skill validated, every managed fork
re-diffed against its upstream, and hand-written skills checked against the
vendors' own published Agent Skills. 72 owned skills (was 67 at the last tag).

### Added

- `impeccable` (vendored, pbakaus/impeccable), `threejs`, `chain-of-thought`,
  `sandbox-migrate-to-next` and `cloudflare-one-migrations` (vendored; sibling
  skills already routed to them by name).
- `impeccable` runs automatically after UI is built or changed, before
  `ui-validation`. The rule lives in `CORE.md`, so every runtime carries it, and
  in the workflow of each UI skill.
- `_refresh-vendored.sh` reports, read-only, which files of a managed fork now
  differ from upstream. It used to print only "skip", which is how nine forks
  drifted unnoticed.
- Vendor-sourced corrections and gotchas in `supabase-stack`,
  `better-auth-security`, `vercel`, `nextjs-development`, `shadcn-ui`,
  `postgres-drizzle`, `hydrogen-development`, `headless-shopify`,
  `testing-engineering` and `github-actions`. Each item was checked against
  the cited source; unconfirmed survey claims were dropped (for example,
  shadcn CLI 4.21.0 still has `init --base`).
- Tokophi pull-first rule in project memory; pi 9router catalog refresh;
  `docs/DOTFILES_SITEMAP.md`.

### Changed

- Forks reconciled with current upstream: `cloudflare`, `wrangler` (manual
  split retired), `durable-objects`, `stripe-best-practices`,
  `cloudflare-email-service`. Local divergences are now limited to defects
  upstream still carries, each recorded in `.local-fork` with evidence.
- `web-perf` and `turnstile-spin` are recorded as forks of cloudflare/skills.
- The six UI/UX skill descriptions name one owner per concern within the
  first ~240 characters.

### Fixed

- `ai-memory-check` scanned git-ignored directories, so `ai-policy-lint` failed
  on a link inside the claude.ai-synced skill copy.
- `supabase-stack` RLS examples: missing `TO authenticated` and `WITH CHECK`,
  an admin check that read the Postgres role, `SECURITY DEFINER` without
  `search_path`.

### Verification

- `skill-check`: 72 skills, 0 failures, 0 warnings. `skill-surface-check`
  clean. `ai-policy-lint` passed. `ai-doctor` OK (local-changes notes only).
- `vendored-refresh-test`, `ai-memory-check-test`, `security-check-test` and the
  other repository tests passed; the fork-drift and git-ignore guards were each
  shown to fail when the new code is removed.

### Known limitations

- `omp-effective-routing-test` still fails for the optional `codex-only.yml`
  reference: `openai-codex/gpt-5.6-sol` selectors are unusable on this device.
  OMP config was not changed in this release.
- `nextjs-on-cloudflare` is not vendored: its body tells the agent to run a
  skill installer that would write into `skills/local` through the runtime links.

## v2026.09.11

Local setup on `rich` was synchronized with `775873d`. The installer refreshed
runtime command links, canonical AI rules and hooks, managed skill adapters,
tmux configuration, and the device registry. `mise install` confirmed that the
tracked toolchain was already present.

OMP was subsequently updated from 18.1.16 to 18.1.17 through its native updater,
with the release SHA-256 verified. OMP versions are device-local, not pinned by
dotfiles; shared context and all 67 owned skills remain linked to the repository.

### Added

- `vercel` skill and React performance reference for repository-aware Vercel
  releases and Next.js performance work.
- Regression coverage for policy linting, mutation sweeping, safe Pi updates,
  tmux setup, and PostgreSQL backup handling.
- Terminal-dialogue guidance and twelve synthetic evaluation cases for informal
  intent, language, authorization, and evidence preservation. These are fixtures,
  not a claim of cross-provider behavioral validation.
- Public UI research and review guidance, including reference-backed design
  decisions and checks against repetitive generated layouts.
- Python subject mutation support in `mutation-sweep`.

### Fixed

- macOS portability in the mutation and gate scripts by avoiding Bash 4-only
  associative arrays.
- OMP isolation reporting, runtime command mapping, and policy checks so their
  observed state matches the current runtime contract.

### Verification

- After the OMP update, `ai-doctor` passed with a pending local-changes warning.
- Skill surface check reports 67 available local skills and no stale command
  references.
- `omp-routing-test` and `omp-workspace-test` passed on OMP 18.1.17.

### Known limitations

- `omp-effective-routing-test` failed for the optional `codex-only.yml` reference:
  two selectors use `openai-codex/gpt-5.4-mini:low`, unavailable on `rich`.
  Hosted provider selectors without local authentication remain unjudged.
  These reference overlays are not loaded automatically by native OMP.

## v2026.09.04

Twenty-eight commits at the tag. A ten-task queue (TASK-047..058) carried end to end with
eight independent reviews across two model routes. Five of the ten produced
corrections to claims the implementer had made — recorded here because that is
the useful part.

### The theme

Every defect fixed this release is the same shape: **a guard that did not guard.**
None was found by reading. All were found by breaking something and checking
whether anything noticed.

### Added

- **`mutation-sweep`** — replaces `bin/<name>` with a stub that exits 0, runs
  `bin/<name>-test`, and reports whether the test noticed. The stub records its
  own invocation, so a test that passes without running it is `UNSWEEPABLE` by
  name rather than counted healthy. Result on this repository: 41 pairs,
  **0 SURVIVED** — no test here is wholly empty.
- **`skill-map`** — renders `skills/local/README.md` from frontmatter: 66 skills
  in 11 domains, each with its first registry sentence and the siblings it
  mentions. `--check` fails a stale map by name; `ai-policy-lint` runs it.
- **Ten tests for commands that had none**, including `ai-doctor` — 658 lines,
  the health command every other gate defers to, itself judged by nothing.
- **`README.md`**, which had been 0 bytes on `origin/main` since 2026-08-30.

### Fixed

- **`ai-memory-hygiene` had a branch that could not execute.** Its size check
  returned at the advisory limit (20,000) before consulting the router budget
  (12,000), so "this file can NEVER be selected" was unreachable for every
  project file between them. Two were in that gap while the gate reported zero
  issues.
- **`skill-check` measured with a different ruler than it validated with** —
  an awk scan over by 188 characters across 36 skills. That number is the one
  figure a task can be held to.
- **`resume-brief` could not see a contract with no run.** A freshly accepted
  queue of eight reported "0 ready to start" — the command whose job is
  answering "where am I" saying "nowhere to go" at the moment there was most
  to do.
- **The memory router reached 26 of 69 project-memory files.** A project key may
  now name a list with per-file triggers; `ai-policy-lint` fails by name on any
  file no route reaches. Review caught that the first draft let a trigger-matched
  memory file outrank `STATUS.md` and `.delivery/current.json` — inverting the
  router's own rule that repository evidence is authoritative.
- **Payment work routed only to Stripe**, which no project uses, while DOKU,
  AutoLaris and Mengantar appeared in no routing table at all.
- **The multi-account Claude switcher was retired in 2026-07-29 but never
  removed.** A second profile survived on this device, still taking session
  writes with no `settings.json` — no `.env` deny, no hooks. Both installers now
  retire it; `device-register` reports it so the committed device record answers
  "is this machine clean?" without logging in.
- **`task.isolation.mode`** pinned a name OMP no longer prints. Behaviour was
  never affected; the gate's view of it was.

### Also fixed after the tag

- **`skill-map-test` failed only through its installed command link.** Direct
  repository execution passed, but `~/.local/bin/skill-map-test` treated
  `~/.local` as the repository root. Root discovery now follows relative and
  absolute symlinks, with a regression case for the installed invocation.
- **`shopify-content-helper` shipped the CTA text `CLAUDE.md` forbids.** Its meta
  templates offered "Buy Online at [Brand]", "Shop … at [Brand]" and "order online
  today", and asserted "Free Shipping & Best Price" about a shop the command knows
  nothing about — so the tool made the breach the path of least effort. Six
  templates replaced with descriptive ones. Found by reviewing the test written
  for the command, whose own header promised a CTA check and made none.
- **Its `≤60` and `≤155` headers were labels, not checks.** A 35-character keyword
  produced titles of 63, 70 and 73 characters under a header still claiming the
  limit. Each template now reports its length and names an overrun. Same defect
  shape as the CTA, found only because the first one was.

### Removed

- `cloudflare-one-migrations` — the one skill with no basis here after auditing
  all 67. Everything else that looked droppable was load-bearing.
- `config/omp/config.yml.lock`, `docs/dev-setup.md`, `docs/preview/` — verified
  by independent search to have no reader.

### Corrected in the record

- **Repository visibility is no longer recorded in memory at all.** Commit
  messages this cycle called it public, taken from a memory line instead of the
  `gh api` check `CLAUDE.md` names for exactly that claim. The line was corrected
  to private at 05:0x on 2026-09-04 — and by 06:34 the same morning `gh api`
  reported public again. A state written down is a claim with an expiry nobody
  sees, so the memory now carries only the command to run at the moment of the
  claim. The commit messages stand as written.
- TASK-049's original targets were unmeasured guesses and were **dropped, not
  renegotiated** after review showed the justification for dropping them was
  falsified by the artifact itself.

### Known limits

- `mutation-sweep`'s single operator finds wholly empty tests, not partially
  vacuous ones. It would **not** have caught the defect that motivated it.
- Four commands still have no test: `dotpush`, `vps-pgdump`, `tmux-setup`,
  `pi-update-safe`. The first wording here said they have "no safe seam"; review
  showed that is false — each is testable behind a shim, and `pi-update-safe`
  already exposes `PI_RUNTIME_SKILL_DIRS` for exactly that. "No seam" was doing
  work that "needs a shim" should do.
- **The ten tests shipped with escapes.** The review that returned after the tag
  found a plausible bug slipping past nine of them, including an `ai-doctor-test`
  that pinned this machine's health rather than the subject's contract and would
  have failed on any device reporting a single finding. Fixed after the tag.
- Two memory files exceed the router budget and can never be selected. They are
  now reported on every hygiene run instead of passing in silence.

## v2026.08.17

Prior baseline. See `docs/archive/` for the task contracts of that cycle.
