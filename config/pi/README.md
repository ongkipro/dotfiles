# Optional Pi Configuration

Pi, OMP, Codex and Claude Code may use 9Router. Antigravity keeps its own
native login. Each runtime owns its authentication; sharing a gateway does not
copy credentials or make Pi an OMP prerequisite.

## Installation (all devices)

Pi runs from the pi.dev managed install on every device: releases live in
`~/.pi/agent/install/releases/<version>` with a pinned lockfile,
`current-version` selects one, and `~/.local/bin/pi` links to the launcher
`~/.pi/agent/bin/pi`. It does not depend on mise's Node version, so a Node
upgrade cannot strand it.

| Situation | Command |
|---|---|
| New device | `curl -fsSL https://pi.dev/install.sh \| sh && mise reshim` |
| Device still on npm global | `pi-managed-migrate` |
| Old sessions closed afterwards | `pi-managed-migrate --cleanup` |
| Check a device | `pi-managed-migrate --status` or `ai-doctor` |
| Update Pi / packages | `pi update` / `pi update --extensions` |

Rules:

- Never `npm i -g @earendil-works/pi-coding-agent`; that recreates the second
  copy and, through the mise shim, can take `pi` back to an old version.
- Do not run the bare installer on a device whose Pi sessions run from npm: it
  migrates by `npm uninstall` underneath them. `pi-managed-migrate` runs the
  same official installer with npm's `pi` hidden from `PATH`, removes only
  npm's `pi` link, runs `mise reshim`, and uninstalls the npm package only when
  no Pi process still runs from it (exit 10 until then).
- Move a running session to the managed Pi without losing it: let it reach a
  stopping point, `/quit`, then `pi --session <same session file>`. History,
  todos and the working directory come back; background tasks and subagents of
  the old process do not, so finish or checkpoint them first.
- `settings.json`, `models.json`, `mcp.json`, auth, sessions and extensions live
  in `~/.pi/agent` and are untouched by install, migration and updates.
- `pi-update-safe` and `pi-9router-sync.js` look in the managed layout first and
  fall back to npm global, so the 9Router sync keeps `official: pi catalog`.
- `ai-doctor` reports the install kind, warns while a mise shim shadows the
  managed `pi`, and warns while the npm copy is still installed.

## Review pairing

The tracked `/review` prompt uses the same external, read-only `ai-ask review`
path as the other CLIs (see `skills/local/cross-cli/SKILL.md`). Use the actual
implementer, even if the Pi session has switched models.

| Implementer | Route | Reviewer |
|---|---|---|
| Claude (including Claude hosted by AGY) | claude | AGY CLI gemini-4-neon-high |
| Gemini | gemini | Claude CLI sonnet |
| GPT / Codex | gpt or explicitly gpt-neon | Claude CLI sonnet or AGY CLI Neon High |

The native `reviewer` override is static Sonnet via 9Router, not a dispatcher.
Use it only for explicitly requested native reviews of non-Claude work.
Advisor and evidence audit are separate roles.
- The `oracle` subagent (alias `advisor`: read-only plan, architecture and
  decision-drift checks) defaults to `cx/gpt-6.3-astra` at high thinking, outside
  the default Claude implementer family. Without an override it would inherit
  the session model and advise from the implementer's own blind spots. When the
  implementer is GPT, pass `model: "9router-fantastico/cc/claude-fable-5-2"`
  (Opus 5.6 is the fallback).
- Recon and research agents are pinned too: `scout` runs `cc/claude-haiku-5-5`
  at low thinking (speed over the parent's heavy model), `researcher` runs
  `cc/claude-sonnet-5-6` at medium thinking (1M context), and `evidence-auditor`
  runs `cx/gpt-6.2-sol` at high thinking so it audits the researcher from another
  family. `worker` and `delegate` inherit the session model, because the
  implementer's family decides the review pairing.
- `enabledModels` is the scoped `/model` view and Ctrl+P cycle; keep only the
  curated daily set there. Tab in `/model` switches between `scoped` and `all`,
  so every authenticated catalog row remains selectable without duplicating the
  gateway catalog in settings. Add a row here only when it should cycle on all
  devices. `cx/gpt-6.1-terra` and `cc/claude-haiku-5-5` are the economical rows
  for light work.
- `pi-9router-restore` sets every tracked `agentOverrides` entry on each device
  (see the ownership rule below); agents only a device overrides stay. It also
  drops the retired `ag/` rows from a device's `enabledModels`.
- Stop and disclose failures. Record the actual runtime and reported model,
  not the Pi host, in delivery evidence; distinguish requested aliases from observed IDs.

## Tracked reference and local state

- `settings.json` runs Pi on its documented defaults (`docs/settings.md` in the installed package):
  it sets only the startup provider/model (`google-ai-ultra/gemini-helium`, falling back to `antigravity/gemini-helium` via `pi-9router-restore` when `google-ai-ultra` is not authenticated and `agy` is ready; owner
  choice 2026-12-26) and thinking level (`medium`; switch per task with `Shift+Tab`
  or `/thinking`, e.g. `high`/`xhigh` when needed, and to Neon/Opus/Sonnet with `Ctrl+P`), the `enabledModels` scoped
  list (Ctrl+P; Google AI Ultra and Antigravity `agy acp` Gemini 4 Neon/Carbon/Hydrogen plus a curated
  `9router-fantastico` daily set of `cc/` Claude and `cx/` GPT rows, no `ag/` since
  2026-12-02). A device without `google-ai-ultra` auth or `agy` login picks another model with
  `/model`; restore skips unauthenticated Ultra rows and skips `antigravity/*` rows unless `agy` and `~/.gemini/antigravity-cli` exist (see the ownership rule). In `/model`,
  Tab switches to `all` for the remaining authenticated 9Router rows.
  `quietStartup`, `hideThinkingBlock`
  (thinking shows as a `Thinking...` label, `Ctrl+T` reveals it; answers stay
  in full and tool output is already collapsed by default, `Ctrl+O`), the package set below
  (`pi-subagents` and `pi-lsp` stay pinned to their verified versions), and a
  bounded `rewind.retention`. Theme and startup
  output stay at Pi's defaults. `compaction.modelOverrides` makes the >300K-window models (daily `cc/` Claude 1M rows with `reserveTokens: 700000`, 500K `cx/gpt-6.2-sol`/`cx/gpt-6.1-terra` with `reserveTokens: 200000`, and Google AI Ultra/Antigravity Gemini 4 1M rows)
  compact at about 300K context instead of near window limit (272K non-`[1m]` Astra rows use Pi's default reserve): measured over a week of
  sessions on ongkis-MacBook-Air (2026-12-17), Opus turns took a median 5.6s
  under 100K context, 12.8s at 300-600K, and 17.1s above 600K. Each
  `reserveTokens` is the catalog window minus 300K; a catalog that shrinks a
  window to 300K or less would make that model compact every turn, so update
  the override with the catalog. Restore seeds `compaction` when absent and merges
  missing tracked overrides whose provider is ready here or already listed in
  `enabledModels`. Google expires `google-ai-ultra` OAuth grants every 7 days
  (`pi auth login google-ai-ultra` refreshes; `ai-doctor` surfaces expiry on
  devices configured for Ultra). The summary runs on agy (`agy-compaction.ts`, below)
  with the active model as fallback. The provider label
  preserves existing Pi authentication. Authenticate that provider through Pi
  before using it; a second label does not inherit its key.
- `packages[]` is the device-independent baseline of Pi packages (`pi-web-access`,
  `pi-agent-browser-native`, `pi-subagents`, `@narumitw/pi-lsp`, `cc-safety-net`,
  `pi-background-tasks`, `@ff-labs/pi-fff`, `@narumitw/pi-plan-mode`,
  `@juicesharp/rpiv-todo`, `pi-rewind-hook`, `@narumitw/pi-worktree`,
  `@narumitw/pi-btw`, `@narumitw/pi-goal`, `pi-antigravity`). Pi installs a missing package at
  startup, `pi update --extensions` reconciles versions, and `pi list` shows
  what a device actually resolved. The baseline is additive: a device may keep
  local packages the tracked list does not carry, and `pi-9router-restore`
  never removes them.
- `pi list` is the honest signal for registration, not for the installed version: a package listed without an install path is
  not in the device's package manifest. `pi update --extensions` skipped a
  scoped, version-pinned source (`npm:@scope/name@version`) on one device, so
  run `pi install npm:@scope/name@version` once to register it. After a re-pin,
  `pi update` can also report "already up to date" while the old version is still
  on disk (seen 2026-12-29 with `pi-lsp` and `pi-antigravity`): `pi list` shows
  the pin, so compare `version` in the installed `package.json`, and run
  `pi install <pinned source>` followed by `pi-9router-restore` (it reapplies the
  tracked `extensions` filter) to apply it now.
- A device that installs `pi-mcp-adapter` instead of Pi's built-in MCP
  extension must record `"extensions": ["-builtin:mcp"]` and
  `"defaultTools": ["+codemode"]` in its own `settings.json`: both register
  `/mcp`, and only the built-in extension turns codemode on by itself. Servers
  still come from `~/.pi/agent/mcp.json`, written by `ai-mcp-sync`.
- `cc-safety-net` is the Pi-side guard for destructive commands and secret-file
  reads. It does not replace the approval gates in `config/ai/CORE.md`.
- `models.template.json` is a non-secret starter. Set its copied `baseUrl` for
  the actual device: localhost only on the gateway host, otherwise the owner's
  configured remote endpoint. The helper contains no fixed tunnel address.
- `pi-fff.json` configures the `@ff-labs/pi-fff` search package (when a device
  installs it): `enableHomeDirScanning: false` stops it indexing all of `$HOME`
  when Pi starts from `~`. FFF search is then off for that session; start Pi
  from a project directory. Use `"warnOnHomeDirScan": false` instead to keep
  indexing `$HOME` and silence only the warning.
- `pi-lsp.json` routes `@narumitw/pi-lsp` to `typescript-language-server`,
  `pyright-langserver` and `bash-language-server` (install them with mise/npm;
  a missing server is skipped). The TypeScript route also needs the
  `typescript` package itself, because the language server starts that
  package's `tsserver.js`: TypeScript 7.x is the native port and ships no
  `tsserver.js`, so the route needs `typescript` 6.x or lower.
  The `astro` route runs `astro-ls --stdio` (`npm i -g @astrojs/language-server`)
  for `.astro` files. `astro-ls` refuses to start without
  `initialization.typescript.tsdk`, a device path, so the tracked seed carries
  the placeholder `@GLOBAL_TYPESCRIPT_LIB@`; `pi-9router-restore` fills it from
  the global TypeScript (mise's `node/<major>` alias when present), adds the
  route to an existing `pi-lsp.json` without touching other servers, keeps a
  device's own `astro` entry, and drops the route when no global TypeScript 6
  exists. Verified 2026-11-12: `lsp_diagnostics` on a `.astro` file reports
  `ts 2322` through `astro-ls` 2.17.3.

## Package set

Pi ships four tools; these packages close the gap to a full terminal coding
agent. Each was chosen because no dotfiles helper already covers it. Packages
run with Pi's permissions, so add one only after reading its source.

| Capability | Package | Notes |
|---|---|---|
| Guardrail | `cc-safety-net` | Blocks destructive commands and secret-file reads before the tool runs. Pi has no dotfiles hooks; this is its enforcement layer. Not a sandbox. |
| Plan mode | `@narumitw/pi-plan-mode` | `/plan`: read-only exploration and an approved plan before edits. |
| Worktree | `@narumitw/pi-worktree` | `/worktree`: create, inspect, switch, and prune Git worktrees in TUI while moving the active session into the new worktree directory. Registers no model tools. |
| Side thread | `@narumitw/pi-btw` | `/btw <question>`: ask side questions in an overlay thread without polluting the main conversation history or prompt cache. Registers no model tools. |
| Goal mode | `@narumitw/pi-goal` | `/goal [--tokens <budget>] <objective>`: keeps working after Pi goes idle until the model proves completion (`goal_complete`), hits a true blocker (`goal_blocked`), waits (`goal_wait`), or reaches a limit. Defaults are kept (no `pi-goal.json`): 25 automatic responses, pause after 3 no-progress turns, RPC off, usage-limit retry off. These are not dollar caps, so pass `--tokens`. Shares the `workflow:mutex:v1` lock with Plan mode (needs plan-mode >= 0.52). Interactive TUI only: `pi -p` exits at the idle boundary where Goal would continue. |
| Antigravity provider | `pi-antigravity` (pinned, filtered) | `antigravity/*` models (Gemini 4 Neon/Carbon/Hydrogen, Claude via the Google subscription) through the official `agy acp` only: no third-party OAuth, no direct `cloudcode-pa` calls. Pi's own tools are bridged over a loopback MCP server, so `read`/`bash`/`edit` run in Pi with `cc-safety-net` (verified 2026-12-12: `cat .env` from an `antigravity/gemini-4-neon` turn was blocked). Native agy permission requests prompt in the TUI and fail closed in `pi -p`; `ANTIGRAVITY_ACP_AUTO_APPROVE` stays unset. Residual risk: agy's own read-only tools may not ask permission and are not seen by `cc-safety-net`. The settings entry loads only `src/index.ts` and `src/features/generate-image.ts`; `google_search` and `read_url_content` are excluded because `web_search`/`fetch_content` cover them. Needs `agy` on PATH and logged in; without it the provider errors only when selected. Each session start refreshes the catalog via `agy models` (~3 s, awaited in headless runs). Since 0.18.0 it also compacts the Pi transcript after a settled run at 80% of the model window (`ANTIGRAVITY_CONTEXT_GUARD_TOKENS`, `0` disables) and cancels a turn after 5 minutes of ACP silence (`ANTIGRAVITY_ACP_IDLE_TIMEOUT_MS`); both stay at upstream defaults. Reverified on 0.18.0 (2026-12-29): the `read` bridge works and `cat .env` is still blocked. Commands: `/antigravity.usage`, `/antigravity.image`, `/antigravity.doctor`. |
| Compaction model | `config/pi/extensions/agy-compaction.ts` (tracked `extensions`) | Pi has no compaction-model setting, so a `session_before_compact` hook runs Pi's exported `compact()` (same summary prompts and split-turn handling; Pi marks the entry `fromHook`, so the next compaction does not reuse its structured file lists) on `antigravity/gemini-4-neon`, which spends agy subscription quota instead of the active 9Router model. `PI_COMPACT_MODEL=<provider/model>` changes the target, `off` disables it. Skipped when the active model or the last assistant message is `antigravity/*`: pi-antigravity shares one ACP session, and a summary prompt would supersede an agy turn suspended on a Pi tool result (a model switch mid-turn). A summary from agy resets that ACP session; the next agy turn starts fresh with Pi's context handoff. A cancelled or blank summary response is rejected; a user abort cancels compaction; any other failure (no agy, unknown model, error) falls back to Pi's default compaction. Verified 2026-12-12 over RPC `compact`: Haiku session summarized by gemini-4-neon in ~19 s; with `PI_COMPACT_MODEL=antigravity/bogus` the default ran; with an agy assistant message last, the hook stepped aside and the default ran. The conversation text goes to Google through agy, same trust as using an agy model. |
| Code map | `config/pi/extensions/codemap-brief.ts` (tracked `extensions`) | In a repository that keeps a `CODEMAP.md`, the session's first run gets `codemap --brief` as a `codemap` system prompt section (how to find code, the Quick find, whether the map is current, what changed since HEAD), computed once per session so later turns do not re-patch the prompt; the Pi counterpart of the codemap-brief SessionStart hook (TASK-245). Silent without a map, at `$HOME`, or when `codemap` fails. Tested by `bin/pi-extensions-test` without starting Pi. |
| Google AI Ultra usage | `config/pi/extensions/google-ai-ultra-usage.ts` (tracked `extensions`) | `/google-ai-ultra.usage` queries Google's `GET generativelanguage.googleapis.com/v1alpha:getUsagePerUserQuota` using Pi's own `ctx.modelRegistry.getProviderAuth("google-ai-ultra")` Bearer header (no DPoP header, `redirect: "error"`, 8 s timeout) and reports the pooled monthly allowance, reset time, and each model's share of used quota (omitted at 0%). Distinct from `/antigravity.usage` (`agy usage`), which reads Google Antigravity's 5-hour/weekly quota pools. Never prints tokens or raw error bodies; missing readings fail as unavailable rather than 0% or 100%. Tested offline by `bin/pi-extensions-test`. |
| Task list | `@juicesharp/rpiv-todo` (pinned) + `extensions/todo-progress.ts` | Upstream owns `/todos` and saved tasks. The tracked panel counts all non-deleted tasks in the current session branch, including completed rows hidden from the panel. Pinned to match the `rpiv-todo-state` snapshot and widget-disable config contract. |
| Rewind | `pi-rewind-hook` | `/tree` or `/fork` restores files with the conversation. Stores snapshots under `refs/pi-rewind/store` in the project's own `.git` with a temporary index (never the working index); retention keeps it bounded. Needs a Git repository. |
| Diagnostics | `@narumitw/pi-lsp` | `lsp_diagnostics`, `lsp_fix`; see `pi-lsp.json`. |
| Search | `@ff-labs/pi-fff` | Fast fuzzy file/content search; see `pi-fff.json`. |
| Web and docs | `pi-web-access` | Search, fetch, PDF, repository and video reading. |
| Browser | `pi-agent-browser-native` + Playwright MCP | Rendered UI evidence. Playwright MCP runs headless Chrome with `--isolated` and `--output-dir /tmp/playwright-mcp`, carries a system-prompt `description`, and hides `browser_run_code_unsafe` while keeping the remaining 24 tools behind Pi's built-in `codemode`. |
| Subagents | `pi-subagents` | `scout`, `reviewer`, `oracle`, parallel or background children. Children drop the global context unless an agent sets `inheritGlobalContext`. |
| Background shell | `pi-background-tasks` | The `pi()` wrapper sets `PI_BG_FEATURES=process`: background shell tasks only. Its `attribution` default reads Claude Code account IDs from `~/.claude.json`, `delegate` duplicates `pi-subagents`, and `fusion` accepts only subscription OAuth, not a base-URL gateway. |

Considered and not installed: a per-call permission dialog (`cc-safety-net`
plus plan mode already gate the risky cases without prompting on every edit)
and bundles that also install sandboxes, model routing or memory (they overlap
`focus`, `ai-memory-route`, `ai-recall` and 9Router).

### Todo progress

`/todo-progress` opens an interactive overlay with project subtotals, grouped milestones, filter tabs (`1`/`2`/`3` or `Tab`), scrolling (`↑↓`/`j`/`k`), and `Esc`/`q` to close (plain `notify` fallback outside TUI). `/todos` shows the original list, including completed tasks. Click the widget header or press Ctrl+Shift+T to fold or expand the themed progress panel. The time is the latest saved todo snapshot in local time, not a clock or a background heartbeat. Totals are per session branch, not percentages of a repository or a release. Switching branches, deleting or clearing tasks changes the denominator.

For grouped work, use todo metadata such as `{"project":"dotteam","milestone":"Batch 04","bgTaskId":"bf4ba38d4"}`. Older untagged tasks remain untagged. An unfinished prerequisite shows as blocked. Matching open titles (case, spacing and Unicode normalized) in one group are flagged, never auto-deleted. Only explicitly linked background jobs show their latest recorded status. A successful process still needs verification; it cannot close a todo. No polling or separate task database.

The restore script seeds `~/.config/rpiv-todo/config.json` (respects XDG) only if absent. On a customized device, merge `"maxWidgetLines":0,"collapseKey":"off"` into that file to avoid duplicate overlays and key bindings. Reload after existing background work finishes. To opt out locally, disable the tracked progress extension and restore the upstream widget settings.

## Multi-device setup and daily controls

On a new or existing device after `git pull`:

```bash
pi-9router-restore
ai-mcp-sync
```

`pi-9router-restore` seeds missing `settings.json`, `models.json`, `pi-fff.json` and
`pi-lsp.json`, and removes the retired `~/.pi/extensions/compact-free` copy.

**Ownership rule.** `config/pi/settings.json` owns the shared Pi stack; each
device owns its own choices. On an existing `settings.json`:

| Tracked file wins | Device keeps |
|---|---|
| Package set: missing tracked packages are added by name | Extra packages the tracked file does not list |
| A tracked version pin replaces the device's (an unpinned tracked entry keeps the device's pin); a pinned tracked object entry replaces the device's whole entry, filters included | Its default provider, model and thinking level once set |
| Every `subagents.agentOverrides` entry the tracked file defines (`reviewer`, `oracle`, `scout`, `researcher`, `evidence-auditor`) | Overrides for agents the tracked file does not define |
| Its `prompts` directories (appended once) | Its own prompt directories |
| `enabledModels` rows whose provider is ready here (`pi auth check`, or `agy` + `~/.gemini/antigravity-cli` for `antigravity`; retired tracked rows are removed) | Its own device-local rows; rows for an unauthenticated provider are skipped so Pi does not warn at every start |

The tool also deduplicates `packages` (keeping a pinned entry) and
`enabledModels`, guards `pi-mcp-adapter` against colliding with `builtin:mcp`,
and seeds `rewind`, `hideThinkingBlock`, `quietStartup` and
`defaultThinkingLevel` when absent. Pi installs a new or re-pinned package on
its next start.

`dotsync` runs it after every pull and on each up-to-date autopull, on a device
that already has `~/.pi/agent/settings.json`, so a change committed here
reaches every Pi device without a manual step. The review point for
third-party extension code is therefore the commit that adds or re-pins a
package in `config/pi/settings.json`: read the package source before that
commit. (Until 2026-11-12 autopull deliberately did not run it, and devices
kept their own pins and reviewer overrides; the owner chose shared-follows-
dotfiles instead.) A device that must keep a different reviewer or pin sets it
in the tracked file's terms or opts out of Pi sync by not using `dotsync`. `ai-mcp-sync` updates `~/.pi/agent/mcp.json` with the shared
MCP servers from `config/ai/mcp-servers.json`: Playwright (`--isolated`,
`--output-dir /tmp/playwright-mcp`, Pi `description`, and `toolExposure`) and
Context7 library docs (`context7`, pinned `@upstash/context7-mcp`, keyless)
launched directly via `ai-mcp-sync --exec` (cached pinned `node` entry, zero
resident `npm exec`/`sh` wrappers), official Astro Docs search (`astro-docs`)
over native streamable HTTP (`url`) in Pi, OMP, and Codex (pinned `mcp-remote`
bridge via `ai-mcp-sync --exec` elsewhere), read-only memory recall
(`ai-memory`), and `dottask` only on devices where its dot-eco module is
enabled.

| Control / Command | Behavior |
|---|---|
| `Ctrl+T` | Toggle the collapsed `Thinking...` block (`hideThinkingBlock: true` keeps reasoning collapsed by default). |
| `Ctrl+O` | Toggle collapsed tool output (file reads, grep, bash). |
| `Shift+Tab` or `/thinking` | Switch thinking level for the current task (`defaultThinkingLevel: "medium"`). |
| `Ctrl+P` | Cycle across `enabledModels` (Gemini 4 Neon, Opus 5.6, Sonnet 5.6, GPT-6.x, etc.). |
| `/plan <prompt>` | Enter read-only Plan mode (`@narumitw/pi-plan-mode`), clarify via structured questions, and review before edits. |
| `/worktree` | Create, inspect, switch, or prune Git worktrees (`@narumitw/pi-worktree`) and transfer the active Pi session into the selected worktree. |
| `/review [target] [focus]` | `config/pi/prompts/review.md`: independent diff or plan review via the cross-CLI routes above. |
| `/goal --tokens 200k <objective>` | Run one objective to verified completion (`@narumitw/pi-goal`); `/goal` opens the manager (status, pause, resume, edit, clear). Use for objectives with a checkable end state; approval gates still apply. |
| `/btw <question>` | Open a side-question overlay (`@narumitw/pi-btw`) without changing the main conversation history or prompt cache. |
| `/tree` or `/fork` | Navigate or branch conversation history while `pi-rewind-hook` restores tracked files to that point. |
| `/mcp` or `pi mcp list` | Inspect the connected MCP servers (Playwright, Astro Docs, Context7, ai-memory, and dottask where enabled) and their `codemode` tool exposure. |
| `/google-ai-ultra.usage` | Show the Google AI Ultra plan's pooled monthly allowance for third-party coding apps (`v1alpha:getUsagePerUserQuota`), separate from `/antigravity.usage` (`agy usage`). |

`pi-9router-restore` preserves existing real settings files and does not install or start 9Router.
On Linux it installs `pi-9router-sync.timer` (one minute after boot, then
hourly; failed runs retry every 30 s, because a boot-time run can reach the
gateway before it listens). Inspect the device's endpoint before enabling it.
Runtime settings must remain local copies, not symlinks into the repository.

## Catalog synchronization

Run `pi-9router-sync.js` to refresh existing Pi providers named `9router` or
`9router-*`. It uses each provider's configured `/models` endpoint, reads no auth
store, preserves provider credentials/custom fields and unrelated providers,
and replaces the model list only after successful validation. Protected catalog
responses fail closed; no credential is borrowed from Claude, Codex or OMP.

The installed 9Router catalog exposes discovery without an inference key.
Inference remains authenticated by Pi. Context/output limits and vision come
from the gateway; everything else comes from Pi's own generated catalog in the
installed `pi-ai` package, so a Pi upgrade updates the rows on the next sync:

- `cc/<id>` copies `anthropic/<id>`: `anthropic-messages`, thinking levels
  (including `xhigh`/`max`), prompt-cache lifetimes, strict tools, adaptive
  thinking. Its `baseUrl` drops `/v1`, because the Anthropic client appends
  `/v1/messages` itself. The mid-conversation flags (`supportsMidConvoEffort`,
  `supportsMidConvoSystemMessages`, `supportsMidConvoToolChanges`) are removed:
  with them every request carried `output_config.effort: "high"` regardless of
  the chosen level; without them `max` and `low` reach the gateway as sent.
- `cx/<id>` copies `openai-codex/<id>` thinking levels and compat and uses
  `openai-responses` (9Router's `/v1/responses`), which carries
  `reasoning.effort` up to `max`, returns reasoning summaries and reads the
  prompt cache; `openai-completions` did not. The gateway override
  `supportsStrictMode: true` lets Pi send `strict: false` explicitly for
  non-strict tools; omitting `strict` can cause `invalid_json_schema`.
- Other chat rows use the provider's `openai-completions` with no compat guess.
- Rows whose `/v1/models/info` kind is not `llm` (Jev is a `systemone`
  classifier) are dropped; Pi lists classifiers separately.
- Without the Pi catalog the helper falls back to conservative gateway-only
  metadata and reports it in its output.

Verified 2026-10-31 on Pi 1.4.0 and 9Router 0.5.112 with a read-tool roundtrip on
every chat row (12/13 pass; `mmf/mimo-auto` is rejected by its own upstream as
"Unsupported model", a gateway account issue). OpenCode `oc/*` rows need 9Router's
lazily installed `wreq-js` in `~/.9router/runtime`; when the service's PATH lacks
`npm` that install fails with `spawn npm ENOENT` until it is installed by hand
and the gateway restarted. Revalidate after a Pi or 9Router upgrade.

Revalidated 2026-11-23 on 9Router 0.5.123: the upgrade re-listed rows the owner had
hidden (`ag/` Gemini 3.x and `-low/-medium/-high/-max` variants). After every
upgrade, probe each `/v1/models` row and hide only rows that fail upstream;
rows that answer stay listed, then rerun `pi-9router-sync.js`. Dead
upstream (hidden in 9Router, dropped from `enabledModels`): `mmf/mimo-auto`
("MiMo bootstrap failed: 404"), `oc/glm-5.3-flash-free` ("Model is
unavailable"), `ag/gemini-3.{1-pro,6-flash,7-flash}-*` and `ag/gemini-pro-agent`
(404). `ag/claude-*` and `ag/gpt-oss` returned quota 503s that day, not removal.

Revalidated 2026-12-06 on 9Router 0.5.128 (Pi 1.8.0, OMP 19.4.5): every `/v1/models`
chat row probed live — all 8 `cc/` and 9 `cx/` rows answer, all `oc/` rows answer
except `oc/jev-1.13-free` (`ModelProtocolUnsupported`; it is the `systemone`
classifier, not a chat row, so it stays listed for the gateway and excluded from
Pi). No dead rows to hide; the 0.5.128 upgrade did not re-list `ag/` or `mmf/`
rows. OMP roundtrips with `retry.modelFallback: false` passed on
`cc/claude-sonnet-5-5`, `cc/claude-haiku-5-5` (`:minimal`, `:off`, `:low`),
`cx/gpt-6.2-sol:medium` and `cx/gpt-6.2-astra:high`. A stale duplicate Pi provider
named plain `9router` (unreferenced by settings, sessions or the seed template,
carrying an inline plaintext gateway key) was removed from this device's
`models.json`; `9router-fantastico` with auth-store credentials is the only Pi
provider. Note: `cc/` rows answer `/v1/chat/completions` as SSE even without
`stream: true` — probes must parse the stream or they false-fail on valid JSON.

The selected device can retain `9router-fantastico` while OMP calls its provider
`9router`: verify the same intended endpoint and available model IDs, rather
than copying accounts or demanding identical provider labels.

## Verification and updates

```bash
pi-update-safe --self
pi auth check --provider 9router-fantastico --model cc/claude-opus-5-6 --json
pi --list-models
~/dotfiles/bin/pi-9router-restore-test
systemctl --user list-timers pi-9router-sync.timer
```

The `pi()` shell wrapper appends only the shared `context/pi.md` to sessions
(`~/.config/ai-local/device.md` stays on-demand like other CLIs); `auth`,
`mcp`, `config`, `install`, `remove`, `list` and `update` reach Pi unchanged.
`ai-ask pi` appends the shared `context/pi.md` itself, since scripts bypass the
wrapper. It runs with the read-only built-ins `read,grep,find,ls` and without
discovery extensions, MCP, or project-local `.pi` files (loading only
`pi-antigravity/src/index.ts` via `-e` when installed so `antigravity/*`
models resolve cleanly), so a Pi reviewer can inspect the repository without
editing it.

Do not add `--credentials` to an auth check or print token commands. Registry
checks do not prove inference: use a small real tool roundtrip when changing
transport or authentication. Changelog entries titled `Fixed` describe release
history; they are not runtime error reports.

Keep `~/.pi/agent/{settings.json,models.json,auth.json,trust.json}`, sessions and
runtime extension state local. Project-local runtime directories
(`**/.pi/{tasks,fusion,delegate,subagents}/`) are excluded globally in
`config/gitignore_global` so `pi-rewind-hook` snapshots never race atomic `.tmp`
writes from `pi-background-tasks` or revert live task state, while project-tracked
`.pi/agents/` and `.pi/settings.json` remain trackable. OMP manages its own
configuration independently.
Shared context and skills are reconciled through `ai-memory-link` and
`skill-update`; supported MCP wiring uses `ai-mcp-sync`.
