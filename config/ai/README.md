# Shared AI Context

This directory is the single tracked source for cross-CLI operating rules and
durable memory. One source, one small adapter per runtime — never one identical
megaprompt for every CLI.

```text
CORE.md             Shared policy every runtime needs in nearly every session (≤ 8 KB)
adapters/<rt>.md    Runtime facts only: paths, hooks, skills, ownership (5 runtimes)
context/<rt>.md     GENERATED: header + CORE.md + adapters/<rt>.md (committed, ≤ 10 KB)
policies/           Shared policy referenced by several skills (planning artifacts)
claude-home-memory/ Minimal bootstrap loaded only for Claude sessions at $HOME
memory/             Cross-project facts loaded on demand
project-memory/     Project-specific decisions and gotchas, indexed by MEMORY.md
MEMORY-MAP.md       GENERATED: graph index of nodes, links, hubs, and supersede edges (`ai-memory-map`)
```

Precedence is one line and lives in `CORE.md`: repository disk and executable
checks > repository contracts > project memory > shared memory > history.
Methodology belongs to the skill that owns it, never to the always-loaded core.

Two axes, kept apart deliberately. **Memory and skills are one shared source** for
every runtime. **How an AI works a task** — planning depth, subagents, search,
orchestration — is the runtime's own; dotfiles states boundaries (approval,
secrets, Git, source of truth, evidence) and facts, not working style. An adapter
that starts telling a runtime how to think is drifting back into one prompt for
all (TASK-087).

## Runtime wiring

`ai-memory-link` re-renders any stale `context/<rt>.md`, then links each runtime's
native global context path to its own rendered file. `ai-memory-link --check`
writes nothing and fails on a stale render; `ai-policy-lint` runs it and enforces
the byte budgets, and `ai-doctor` checks the live links.

| Live path | Rendered file | Consumer | How verified |
|---|---|---|---|
| `~/.claude/CLAUDE.md` | `context/claude.md` | Claude Code | loaded into this Claude Code session, 2026-09-15 |
| `~/.codex/AGENTS.md` | `context/codex.md` | Codex CLI | `codex debug prompt-input` renders it (Codex 0.154, 2026-09-15; needs no model quota) |
| `~/.gemini/GEMINI.md` | `context/antigravity.md` | Antigravity (`agy`) | strace, agy 1.2.0, 2026-09-15 |
| `~/.omp/agent/AGENTS.md` | `context/omp.md` | OMP | strace, OMP 18.1.x, 2026-09-15 |
| `pi()` `--append-system-prompt` | `context/pi.md` | Pi | `config/shell-tools.sh` |

agy opens only `~/.gemini/GEMINI.md` and probes `~/.gemini/AGENTS.md` and
`~/.gemini/config/{AGENTS,GEMINI}.md`. `~/.antigravity/AGENTS.md` and
`~/.gemini/antigravity-cli/{AGENTS,GEMINI}.md` are never read; `ai-memory-link`
removes them when they are dotfiles-managed links and leaves anything else alone.
`~/AGENTS.md` must remain absent because it would duplicate the policy for every
session below the home directory; `ai-memory-link` also removes dotfiles-managed
duplicate/shadow links (`~/AGENTS.md`, `~/.gemini/AGENTS.md`, `~/.pi/agent/AGENTS.md`,
`~/.agents/AGENTS.md`, etc.) and warns on unmanaged shadow files.

To change policy: edit `CORE.md` (only if nearly every session in every runtime
needs it) or one adapter, run `ai-memory-link`, and commit the source together
with the re-rendered `context/` files.

Claude's `$HOME` project entry links to a device-local, read-only copy of
`claude-home-memory/MEMORY.md`. This prevents Claude auto-memory from writing
unrelated project facts into tracked dotfiles. Project memory is selected on
demand by `ai-memory-access`; it is never exposed as one ambient directory.

The prompt hook reports advisory context selection under `ai-memory-routing`.
For an empty selection it prints:

```text
ai-memory-routing: no files selected for this request.
Context selection is advisory; it does not grant or deny memory access.
```

This describes the current request's routing result only. It does not establish
that memory is disabled or absent. Explicit memory inspection or maintenance
requests follow their own authorized scope and any separate access restrictions.
The JSON interface and private usage telemetry are unchanged. Verify the CLI
and real prompt hook with `bin/ai-memory-access-test` and
`bin/memory-usage-hook-test`; both use synthetic memory fixtures.

`ai-memory-link` also reconciles `config/ai/runtime-commands.txt` into
`~/.local/bin` when the AI context points into the repository. It validates all
sources, installs missing command links, and removes dangling command links
owned by this repository. It preserves user files and foreign links, reporting
collisions as failure. Runtime context directory collisions also return failure
after other runtimes are processed. `--check` still writes nothing. Existing `dotsync` versions
already call this entry point after pulling, so command renames migrate on the
first upgrade; current autopull also retries reconciliation when up to date.
See [device synchronization](../../docs/ai-memory-sync.md).

Owned skills live only in `~/dotfiles/skills/local/`. `skill-update` reconciles
the runtime-native discovery adapters, including OMP's
`~/.omp/agent/skills`; Claude (claude.ai-synced skills) and Codex (built-in
`.system`) keep their own content alongside per-skill links to the owned source. Only skill metadata is loaded up front;
bodies load on demand. Codex shortens every description to ~250 characters once
many skills are installed (measured with `codex debug prompt-input`), so an owned
skill states what it does and its boundary within the first ~240 characters;
`skill-check` warns when a "Not"/"NOT" boundary starts later.

OMP otherwise stays upstream-native. Dotfiles does not install its
`config.yml`, `models.yml`, or `agents/`, does not wrap the `omp` command, and
does not inject `PI_CONFIG_FILES`. See `config/omp/README.md`.

### Admitting an MCP server

An MCP server enlarges both the capability surface and the trust boundary. Before adding one to `config/ai/mcp-servers.json` or any global default:

- Require a capability gap that native tools or an installed deterministic CLI cannot already fill.
- Keep project-specific servers project-scoped.
- Pin the server version or source revision; do not admit a floating `latest` dependency.
- Inventory every exposed tool as read-only, source-writing, destructive, networked, or secret-bearing, and expose only the minimum set.
- Prefer stdio or loopback transport. Non-loopback transport requires authentication unless the server is public and read-only; credentials stay outside the repository.
- Reject nested-agent or nested-LLM tools unless they add a proven capability and their provider, cost, and data boundary are explicit.
- Require a bounded pilot, a health check, and a clean removal path before promotion.

### Keep CLI authentication independent

9Router is used by **Pi, OMP, Codex and Claude Code**. Each runtime owns its provider definitions,
model selection and credentials; sharing a gateway does not mean copying auth
stores. Pi's `9router-fantastico` compatibility name and OMP's `9router` name may
point to the same device-local endpoint. See [Pi](../pi/README.md) and
[OMP](../omp/README.md) for their separate configuration boundaries.

Codex is configured by 9Router's own CLI Tools page, which writes the device-local
`~/.codex/config.toml` (`model_provider = "9router"`, `cx/...` models, key in a
provider header) and `~/.codex/cx.config.toml` (`codex -p cx`). These files hold
the gateway key: never track, render or overwrite them from dotfiles. Dotfiles
owns only Codex's `AGENTS.md`, skills and hook wiring.

Owner decision 2026-12-29 (supersedes 2026-12-28): plain `claude` uses the
saved claude.ai login, and 9Router is the backup for when that account runs out
of quota. `~/.claude/settings.json` carries no gateway keys (`ANTHROPIC_BASE_URL`,
`ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_CUSTOM_HEADERS`, `ANTHROPIC_DEFAULT_*_MODEL`,
`CLAUDE_CODE_GATEWAY_HINT_HEADERS`, `CLAUDE_CODE_AUTO_COMPACT_WINDOW`).
The backup is a device-local launcher, `~/.local/bin/claude-backup`, not tracked
here: it passes the gateway, the newest `cc/...` models and an `apiKeyHelper`
(`secrets-env get NINEROUTER_REMOTE_KEY`) to one `claude` process through
`--settings`, so it writes no file and shares the same `~/.claude` profile. It
reads the gateway from the device's Pi `9router*` provider (or
`CLAUDE_BACKUP_URL`) and refuses `login`/`logout`; change the saved login only
with plain `claude`. It execs the binary directly, so shell wrappers around
`claude` (such as a worktree collision prompt) do not run for it.

Verify both paths with a one-line prompt:
`claude -p "ping" --output-format json` must name a native model in
`modelUsage` and `claude auth status --json` must report `claude.ai`;
`claude-backup -p "ping" --output-format json` must name a `cc/...` model
(`claude-backup --check` lists the gateway and models without starting a
session). Back up `settings.json` before removing old gateway keys, and confirm
no other override remains (`ANTHROPIC_*` in the shell, `apiKeyHelper`,
`~/.claude/settings.local.json`, a `cc/...` `model`). Never infer the account
from Pi, OMP or 9Router.

Antigravity uses its own native login. Synchronizing rules, skills and
supported hook/MCP wiring must not redirect it through 9Router or reuse another
CLI's account. Keep credentials and account identities out of tracked
references.

A prior gateway diagnosis on Claude Code 2.1.312 established that wrapping
HTTP 404 `thread_not_found` as HTTP 503 prevents the client's full-history replay
branch from recognizing the error. Disabling server threads was tested as a
proxy workaround, but is not part of the accepted Claude profile.
Restart the affected CLI and resume its saved conversation after changing auth
sources; do not delete transcripts or rewrite message IDs. Keep local settings
that contain credentials private (`0600`).

Sources: [Claude authentication](https://code.claude.com/docs/en/authentication),
[reported missing-thread recovery](https://github.com/anthropics/claude-code/issues/102850).

## Owner-locked rules

`config/ai/locked-rules.json` lists rules the owner fixed for every device and
every AI that uses these dotfiles (TASK-170, TASK-171): the form of address
**Gus Ongki** (it replaced "Paduka Ongki"), and the meanings of `dotads` (the `dotads-<platform>` ads CLI
family) and `dotuiux` (a retired name; UI/UX work is `bin/ui-audit`).
`ai-memory-link` (and so `dotsync autopull`) restores them before it renders, so
a local rename such as "Paduka Olan" or "Olan" is replaced on the next link;
`--check` and CI report drift.

The rule set is signed with Ed25519; the private key is derived from the owner's
password (scrypt) and never stored. Each device pins the owner's public key in
`~/.config/ai-local/locked-rules.pinned.json` on first contact and afterwards
enforces only a rule set signed by that key, with no password needed to verify.
An edited, unsigned, or foreign-signed rule set that arrives by pull is
rejected: the device keeps the last signed rules, restores the tracked file to
them, and `ai-memory-link` exits non-zero. CI additionally derives the key from
the `AI_RULE_LOCK_KEY` secret and checks it is the signed one.

To change a rule: edit the JSON, run `ai-rule-lock sign` (password, at least 12
characters), re-run `ai-memory-link`, and commit. To change the password, run
`ai-rule-lock sign` with the new one; it also asks for the previous password,
which endorses the new key so devices accept it (endorsements chain, so a
device that skipped a release still follows). Every signature carries a serial,
so an older signed set cannot be replayed, and a deleted lock file is restored
from the pin. A lost password means every device must delete its pin by hand.
Limits: the verifier lives in this repository, so a push that edits
`bin/ai-rule-lock` or `bin/ai-memory-link` defeats the device check (CI's verify
step, and review of such diffs, is the backstop); a person with full control of
a device can edit the tool or the pin; first contact trusts the key it sees;
lower-case names ("paduka olan") and bare names outside the declared slots are
not detected; a rotation does not revoke an old key on devices still pinned to it.

## Rules for working on dotfiles itself

Moved here from the former always-loaded `AGENTS.md`; they only matter when the
working tree is this repository.

- **Visibility is not a secrets boundary.** `ongkipro/dotfiles` visibility toggles;
  verify with `gh api repos/ongkipro/dotfiles --jq .visibility` before trusting any
  claim of it. Tracked memory must remain public-safe even while the repository is
  private; private/internal operational facts belong in `~/.config/ai-local/`.
  History and what to keep out of commits: `docs/repo-visibility.md`.
- **Device contributions are additive.** A device may add memory, owned skills, its
  own `devices/<host>.md`, or a reviewed lesson, but must not install OMP runtime
  settings, model catalogs, agent definitions, or provider routing. Device-only
  facts go to `~/.config/ai-local/`.
- **Straight to main.** dotfiles is a config repository whose workflow commits to
  `main`; commit and push still happen only on explicit request.
- **Hooks bind only where wired.** `~/.claude/settings.json` is device-local, so
  hook wiring is reconciled from `config/ai/claude-hooks.json` by
  `ai-hooks-install`: `install.sh` runs it on a new device, `dotsync` after
  every pull for each AI CLI already set up there (TASK-246), and by hand after
  a settings reset; `--check` reports drift, and `ai-doctor` runs it. A device
  that pulls needs no agent action for hooks; Codex's one-time trust in `/hooks`
  is the only manual step. `hooks/git-guard.sh` denies
  force-push, `--amend`, and `Co-Authored-By`/AI-attribution commit trailers, and
  re-prompts destructive refspecs, `git reset --hard`, `git clean -f`,
  `git stash drop/clear`, and `git add -A/.` from `HOME`. It cannot see Git launched inside Lazygit, wrapped in another
  interpreter (`bash -c`), or via `$(which git)`. `hooks/memory-usage.sh` records
  only which memory files were routed and their byte counts, and fails open.
  `hooks/codemap-brief.sh` gives a fresh or cleared session in a repository with
  a `CODEMAP.md` the `codemap --brief` orientation; compact and resume get the
  map's check status and changes through `session-restore` and `resume-brief`
  (no Quick find; only when `codemap` answers within a second) (TASK-245). Pi gets it
  from `config/pi/extensions/codemap-brief.ts`, and a direct `delivery-ledger
  start` names the map on stderr in any runtime (`ai-deliver` does not forward
  it to its workers). Claude Code and Codex share the canonical hooks; Codex wiring uses
  `ai-hooks-install --runtime codex`. Codex also requires trusting each exact
  hook definition through `/hooks` in an interactive session. Antigravity (`agy`)
  wires `hooks/git-guard.sh` (`PreToolUse` on `run_command`) into
  `~/.gemini/config/hooks.json` via `ai-hooks-install --runtime agy`. `ai-doctor`
  verifies wiring, not trust or actual execution. OMP
  relies on the Git rules in `CORE.md` alone. Pi has no dotfiles hooks; its
  `cc-safety-net` package blocks destructive commands and secret-file reads.

## Learning loop

All supported CLIs receive the same learning rule through `CORE.md`. After a
verified non-trivial fix, a CLI may summarize a reusable lesson with:

```bash
ai-learn capture \
  --title "Preserve full-replace fields" \
  --symptom "Saving metadata erased the existing body" \
  --root-cause "The read model omitted a field written by the form" \
  --invariant "A full-replace form must load every field it writes" \
  --fix "Return the field and seed the editor from persisted data" \
  --check "Edit metadata and assert the body remains byte-identical" \
  --scope project --project example --repo ~/Projects/example
```

This creates a mode-`600` candidate under
`~/.config/ai-local/memory-inbox/`; it does not modify dotfiles. Review and
promote deliberately:

```bash
ai-learn list
ai-learn digest [--json]
ai-learn show CANDIDATE.md
ai-learn promote CANDIDATE.md --target project:example --yes
```

Use `shared:workflow` for a cross-project target or `project:example` for an
existing project-memory file. After promoting or editing tracked memory, run
`ai-memory-map` to refresh `config/ai/MEMORY-MAP.md` (`ai-policy-lint` checks it
with `--check`). Promotion validates Markdown references, archives
the candidate locally, and performs no Git action. Raw sessions are never
ingested because they mix useful lessons with secrets, private data, transient
state, and unverified reasoning.

## Reviewed automation

An explicit structured lesson can be staged through `delivery-learning stage`
while a run is active. Finishing PASS finalizes the verified signal and harvests
a private review candidate; absent proposals, failed runs, and invalid evidence
never invent lessons. `delivery-learning finalize` retries a failed harvest.
Canonical memory and skill adoption remain reviewed operations.

`ai-recall` searches explicitly selected sources: repo contracts and verified
historical evidence, curated memory (`--memory`), the private notebook
(`--private`), or one named folder of Markdown notes (`--notes`). It returns source
citations and provenance, labels partial matches, excludes raw chats/logs and
sensitive sources, and does not replace current repository checks.

`ai-schedule` registers only allowlisted read-only jobs (`repo-status` and
`dotads-validate`). It stores local summaries, supports one due tick or a
foreground loop, and installs no service, cron entry, or live job. Both new
commands and their tests are in the shared runtime manifest for device sync.

Usage, boundaries, and recovery are documented in
[Adaptive AI workflow](../../docs/adaptive-ai-system.md#verified-learning-recall-and-scheduled-checks).
Checkpoint and phone access are deferred.

## Adaptive cross-CLI workflow

[Adaptive AI system](../../docs/adaptive-ai-system.md) connects intent, native
runtime capability, full-stack execution, continuation and reviewed improvement.
OMP is one adapter, not a dependency of other CLIs. Use
`dev-ready --runtime <cli> <repo>`; ambiguous auto detection stays unverified.
`ai-workflow-eval` supplies portable decision cases, not simulated execution proof.
[Research and limits](../../docs/research/adaptive-ai-sources.md) distinguishes
primary evidence, community hypotheses, metadata-only video discovery and local
validation. Methodology remains with the owning skills; CORE stays small.

## Whole-system reliability

TASK-135 hardens MCP reconciliation, memory promotion and telemetry, Pi
compaction, canonical evidence summaries, device migration, and operational
helpers. [Evidence and recovery](../../docs/research/dotfiles-reliability-sources.md)
connect the audit findings, community experience, tests, and remaining limits.
Private MCP configuration retains restrictive modes; unavailable or invalid
inputs never become a successful sync. Promoted memory must fit its retrieval
budget before replacing the target. Pi compaction failures retain native
fallback instead of substituting incomplete context.
