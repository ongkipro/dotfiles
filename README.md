<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme-hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/readme-hero-light.svg">
  <img src="docs/readme-hero-light.svg" alt="dotfiles — One control plane. Five AI runtimes. Zero drift." width="100%">
</picture>

<br>

[![Core Runtime CI](https://github.com/ongkipro/dotfiles/actions/workflows/core-runtime.yml/badge.svg)](https://github.com/ongkipro/dotfiles/actions/workflows/core-runtime.yml)
[![Spec Suite CI](https://github.com/ongkipro/dotfiles/actions/workflows/development-spec-suite.yml/badge.svg)](https://github.com/ongkipro/dotfiles/actions/workflows/development-spec-suite.yml)
![Platforms](https://img.shields.io/badge/OS-Linux%20%7C%20WSL2%20%7C%20macOS-1f2328?style=flat-square)
![Node via mise](https://img.shields.io/badge/node-24.22.3%20via%20mise-0969da?style=flat-square)

[Architecture](#architecture) ·
[Install Flow](#install-flow) ·
[AI Runtimes](#supported-ai-runtimes) ·
[Commands](#daily-workflow-and-verification) ·
[Security](#security-and-governance) ·
[Reference](#reference-and-troubleshooting) ·
[Docs](#documentation)

</div>

---

**dotfiles** is a portable, learning-oriented developer environment for Linux, WSL2, and macOS. It brings the same tools, skills, AI policies and configuration to multiple devices without treating every device's experience as shared knowledge.

[How the system learns](docs/adaptive-ai-system.md#learning-across-devices): a verified fix can become a local candidate. Review decides whether it belongs in a project, a private notebook, a reusable skill, or nowhere. A tool runs a command; a skill explains how to use it; memory records what happened. None of them grants permission to act.

The setup uses symlinks, native CLI adapters, MCP servers, safety hooks and a pinned `mise` toolchain. Vendor logins remain device-owned. A public install does not require a private notebook.

### Highlights

- **Thin policy core, native adapters** — one [`CORE.md`](config/ai/CORE.md) (`≤ 8 KB`) renders with five runtime-specific adapters into native contexts (`≤ 10 KB`), keeping every CLI's auth, models, and workflow independent.
- **Evidence and reasoning** — the [shared rules](config/ai/CORE.md#evidence--reasoning-integrity) ask each CLI to distinguish facts from assumptions, challenge unsupported premises, and report failed or unverified checks instead of claiming completion.
- **Adaptive skill selection** — `writer` guides every exchange. Each CLI selects other skills by intent, affected surfaces, and risk, then reassesses as evidence changes. For example, changing admin permissions calls for both `admin-product-ux` and `application-security`. Selecting a skill never grants permission to act.
- **Scoped memory & local FTS5 recall** — prompt/path routing stays within a strict `3 files / 12 KB` budget via [`memory-router.json`](config/ai/memory-router.json), backed by cited offline recall (`ai-recall`).
- **68 single-source skills & 5 global MCP servers** — authored once in [`skills/local/`](skills/local) and [`mcp-servers.json`](config/ai/mcp-servers.json), reconciled across all installed CLIs via `skill-update` and `ai-mcp-sync`.
- **Fail-closed safety & cryptographic rule locks** — Git safety hooks (`git-guard.sh`), isolated `0600` credentials (`secrets-env`), and Ed25519-signed owner rules (`ai-rule-lock`).
- **Zero-sudo portable terminal stack** — one tracked [`config/mise-config.toml`](config/mise-config.toml) pins Node `24.22.3`, Helix, `tmux` (DECSET 2026 sync), Starship, Lazygit, Ripgrep, and the repository's own CLIs with self-test suites (checked counts: [`CODEMAP.md`](CODEMAP.md#inventory)).

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme-architecture-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/readme-architecture-light.svg">
    <img src="docs/readme-architecture-light.svg" alt="dotfiles three-stage architecture: Tracked Source -> Reconciliation Engine -> Native Device Consumers" width="100%">
  </picture>
</p>

> [!NOTE]
> Generated files — [`config/ai/context/`](config/ai/context), [`skills/local/README.md`](skills/local/README.md), and the inventory table in [`CODEMAP.md`](CODEMAP.md) — are never edited by hand. Edit their sources and run `ai-memory-link`, `skill-map`, or `codemap`.

---

## Install Flow

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme-install-flow-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/readme-install-flow-light.svg">
    <img src="docs/readme-install-flow-light.svg" alt="Strict 5-stage bootstrap pipeline: OS Base -> mise -> Clone & Link -> AI CLIs -> Verify" width="100%">
  </picture>
</p>

> [!IMPORTANT]
> Follow Stages **01 → 05** in order. Linking `~/dotfiles` and running `mise install` *before* installing AI CLIs ensures every global npm package compiles against the single pinned Node runtime (`24.22.3`), with no `nvm`.

### Linux / Ubuntu & WSL2

Full runbook: [`docs/linux-install-step-by-step.md`](docs/linux-install-step-by-step.md) · Architecture guide: [`docs/linux-dev-setup.md`](docs/linux-dev-setup.md)

```bash
# 01 · OS base (sudo) — build tools, daily CLI, and system Chrome .deb (avoid Ubuntu snap Chromium)
sudo apt update && sudo apt install -y build-essential curl git unzip ca-certificates gnupg gh tmux btop jq duf 7zip
curl -fsSLo /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb && sudo apt install -y /tmp/chrome.deb

# 02 · Bootstrap mise binary (no sudo, no manual mise activate)
curl -fsSL https://mise.run | sh && export PATH="$HOME/.local/bin:$PATH"

# 03 · Clone, symlink configs/hooks/skills/MCP, and install pinned toolchain
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles && cd ~/dotfiles
bash install.sh && source ~/.bashrc && mise install

# 04 · AI CLIs (npm 12+ requires allow-scripts for Claude Code's native binary)
npm config set allow-scripts=@anthropic-ai/claude-code --location=user
npm i -g @anthropic-ai/claude-code @openai/codex
curl -fsSL https://pi.dev/install.sh | sh && mise reshim
curl -fsSL https://antigravity.google/cli/install.sh | bash && agy install
cd ~/dotfiles && git checkout home/profile && sed -i '/^# Added by Antigravity CLI installer$/,+1d' ~/.bashrc

# 05 · Authenticate, generate a fresh per-device SSH key, reconcile & verify
gh auth login && gh auth setup-git
git config --global user.name ongkipro
git config --global user.email 82156528+ongkipro@users.noreply.github.com
git config --global core.excludesfile ~/.gitignore_global
ssh-keygen -t ed25519 -C "$(hostname)" && gh ssh-key add ~/.ssh/id_ed25519.pub --title "$(hostname)"
claude && codex login && agy    # inside Codex, run /hooks to trust definitions
ai-hooks-install --runtime claude && ai-hooks-install --runtime codex && ai-hooks-install --runtime agy && skill-update && ai-mcp-sync
ai-doctor && ai-policy-lint && device-register
```

### macOS (Apple Silicon & Intel)

Full runbook: [`docs/macos-install-step-by-step.md`](docs/macos-install-step-by-step.md)

> [!WARNING]
> Use **`install-macos.sh`** on macOS — never `install.sh`. It patches `~/.zshrc`/`~/.bashrc`, creates `~/.gitconfig`, and executes `mise install`.

```bash
# 01 · OS base (follow Homebrew's printed ~/.zprofile PATH snippet after install)
xcode-select --install
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install gh tmux btop jq duf && brew install --cask google-chrome

# 02 · Bootstrap mise binary
curl -fsSL https://mise.run | sh && export PATH="$HOME/.local/bin:$PATH"

# 03 · Clone, symlink, and install pinned toolchain
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles && cd ~/dotfiles
bash install-macos.sh && source ~/.zshrc

# 04 · AI CLIs + cleanup of hardcoded agy PATH lines
npm i -g @anthropic-ai/claude-code @openai/codex
curl -fsSL https://pi.dev/install.sh | sh && mise reshim
curl -fsSL https://antigravity.google/cli/install.sh | bash && agy install
for f in ~/.profile ~/.zshrc; do
  if [ -f "$f" ] && [ ! -L "$f" ]; then sed -i.bak '/^# Added by Antigravity CLI installer$/,+1d' "$f" && rm -f "$f.bak"; fi
done

# 05 · Authenticate, fresh SSH key & verify
gh auth login && gh auth setup-git
ssh-keygen -t ed25519 -C "$(hostname)" && gh ssh-key add ~/.ssh/id_ed25519.pub --title "$(hostname)"
claude && codex login && agy    # inside Codex, run /hooks to trust definitions
skill-update && ai-mcp-sync && dotsync doctor && ai-doctor && ai-policy-lint && device-register
```

<details>
<summary><strong>Optional Setups</strong> — Existing machine migration · Pi/9Router · WSL2 · Parallel AI machine · Daily health timer</summary>

- **Existing machine migration:** Installers back up regular files as `<file>.bak.<timestamp>`. Diff `~/.config/mise/config.toml` against `.bak.*` and re-add missing tools via `mise use -g <tool>` (writes directly through the symlink into the repo).
- **Optional Pi + 9Router stack:** Set `DOTFILES_SETUP_PI=1 bash install.sh` (or `install-macos.sh`) after installing `pi`. See [`config/pi/README.md`](config/pi/README.md).
- **Optional Helix LSPs:** `npm i -g typescript-language-server vscode-langservers-extracted bash-language-server yaml-language-server @tailwindcss/language-server pyright @astrojs/language-server typescript@6`.
- **WSL2 host tuning:** `install.sh` auto-sources [`config/wsl-tools.sh`](config/wsl-tools.sh); tune the Windows host with [`docs/.wslconfig.template`](docs/.wslconfig.template). Keep source code under Linux `$HOME`, never `/mnt/c/`.
- **Parallel AI dev machine (Linux):** Size local concurrency and queue heavy builds/tests with `ai-capacity measure && ai-capacity apply`, `heavy-run --lock <repo>-env -- <cmd>`, `ai-testdb`, and `dev-freeze` (see [`docs/parallel-ai-dev-machine.md`](docs/parallel-ai-dev-machine.md); `heavy-run`/`dev-freeze` have macOS fallbacks but are not verified on a real Mac).
- **Daily read-only health timer:** Optional [`systemd` user timer](config/systemd/ai-health-daily.timer) (Linux) and [`launchd` plist](config/launchd/com.dotfiles.ai-health-daily.plist) (macOS) surface warnings once per interactive shell.

</details>

---

## Supported AI Runtimes

Every runtime retains independent login, provider config, and session ownership. Full wiring matrix in [`config/ai/README.md`](config/ai/README.md).

| Runtime | Live Context | Skill Discovery | Global MCP Config | Hooks |
|---|---|---|---|---|
| **Claude Code** (`claude`) | `~/.claude/CLAUDE.md` | `~/.claude/skills/<skill>` *(preserves `synced/`)* | `~/.claude.json` | Wired (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `SessionStart`) |
| **Codex CLI** (`codex`) | `~/.codex/AGENTS.md` | `~/.codex/skills/<skill>` *(preserves `.system`)* | `~/.codex/config.toml` | Wired (`~/.codex/hooks.json`; requires `/hooks` trust) |
| **Antigravity** (`agy`) | `~/.gemini/GEMINI.md` | `~/.gemini/config/skills` *(dir link)* | `~/.gemini/config/mcp_config.json` | Wired (`~/.gemini/config/hooks.json`: `git-guard`) |
| **OMP** (`omp`) | `~/.omp/agent/AGENTS.md` | `~/.omp/agent/skills` *(dir link)* | `~/.omp/agent/mcp.json` | Policy-enforced (upstream-native config untouched) |
| **Pi** (`pi`) | `pi()` wrapper → `context/pi.md` | `~/.pi/agent/skills` *(dir link)* | `~/.pi/agent/mcp.json` | Policy-enforced (`CORE.md`) |

---

## Daily Workflow and Verification

**Memory storage:** `ai-learn capture` writes to the device-local `~/.config/ai-local/memory-inbox/`. The recall index is local too, but the canonical files in `config/ai/memory/` and `config/ai/project-memory/` are **tracked by this repository**. A public clone works without private access. Keep private notes in a separate private checkout, never in this repository or through its `~/.config/ai/` symlinks. [Optional private routing](docs/ai-memory-sync.md#optional-private-memory) requires a local grant per project. On verified owner devices `dotsync` registers a random notebook ID and syncs only explicitly approved `dot-eco remember` notes to private `dotmemory`. `dot-eco disable dotmemory` opts out. Failed refreshes or 24 hours without success pause managed private reads; this does not erase clones. Enable `dotads` separately for ads tools.

Interactive shells run a background `dotsync autopull` (ff-only, clean `main`, throttled to every 6 hours; disable with `DOTSYNC_AUTOPULL=0`) and print a one-shot summary when updates land.

```bash
# Sync & health
dotsync pull                    # ff-only pull + ai-memory-link + skill-update + ai-mcp-sync + Pi config + AI CLI hooks
ai-doctor                       # read-only check of symlinks, contexts, hooks, skills, MCP
dev-ready --runtime claude .    # explicit runtime readiness: claude|codex|agy|pi|omp

# Discovery, learning & recall
codemap --find <terms>          # paths + top 3 previews; --full for sections, --json for complete map entries
codemap --changed [BASE]        # after a task: entries to re-read and members to add
ai-learn capture ...            # stage a verified lesson into mode-0600 local inbox
ai-learn promote FILE --target shared:NAME --yes  # after review: writes tracked memory (also project:NAME); no commit
ai-recall "<terms>"             # cited local SQLite FTS5 search over contracts & ledger history

# Gates & CI parity
ai-policy-lint                  # policy budgets, workflows, routing, skills, links, sitemap
security-check                  # scan tracked/staged files for secret leaks
ai-doctor --self-test           # full offline regression suite (matches GitHub Actions)
```

| CI Workflow | Schedule / Trigger | Coverage |
|---|---|---|
| [`core-runtime.yml`](.github/workflows/core-runtime.yml) | Push/PR (Ubuntu) · Weekly & manual (Ubuntu + macOS) | Pinned `actionlint`, `bash -n wsl-tools.sh`, Ed25519 `ai-rule-lock verify`, `ai-doctor --self-test`, browser-backed `design-tools-test` & `ui-audit-test` |
| [`development-spec-suite.yml`](.github/workflows/development-spec-suite.yml) | Push/PR (Ubuntu) · Weekly & manual (Ubuntu + macOS) | Python 3.9 & 3.12 compile checks, portable fixture suite, and source-ledger audit |

---

## Security and Governance

- **Visibility is never a secrets boundary** ([`docs/repo-visibility.md`](docs/repo-visibility.md)) — verify live state with `gh api repos/ongkipro/dotfiles --jq .visibility`; never commit tokens, server addresses, private client data, or raw session logs at any visibility.
- **Isolated credentials (`secrets-env`)** — development secrets live only in `~/.config/ai-local/secrets.env` (`0600`, outside all repos) and are injected per command via `secrets-env run -- <cmd>`, never sourced into a shell.
- **Fail-closed Git guardrails** — [`git-guard.sh`](config/ai/hooks/git-guard.sh) denies force-push and `--amend` and prompts on mirror/prune or remote branch deletion; commits use GitHub `noreply` identity with zero AI attribution trailers.
- **Signed owner-locked rules** — [`locked-rules.json`](config/ai/locked-rules.json) is Ed25519-signed (key derived via `scrypt`, pinned per device in `~/.config/ai-local/locked-rules.pinned.json`, verified in CI via `AI_RULE_LOCK_KEY`).

---

## Reference and Troubleshooting

<details>
<summary><strong>68 Owned Skills (12 Domains) & 5 Global MCP Servers</strong></summary>

| Domain | Count | Representative Skills |
|---|---:|---|
| **Cloudflare Platform** | 8 | `cloudflare`, `cloudflare-for-saas`, `workers-best-practices`, `wrangler`, `durable-objects`, `cloudflare-email-service`, `cloudflare-one`, `sandbox-next` |
| **Web Frameworks & Interface** | 9 | `astro-development`, `nextjs-development`, `shadcn-ui`, `design-taste`, `admin-dashboard`, `admin-product-ux`, `ui-validation`, `web-perf`, `threejs` |
| **Delivery Practice** | 10 | `full-stack-development`, `testing-engineering`, `observability-engineering`, `github-actions`, `lean-code-review`, `native-first`, `continuous-learning`, `cross-cli`, `codebase-navigation`, `black-magic` |
| **Animation (GSAP)** | 7 | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-utils`, `gsap-performance` |
| **SEO, Content & Traffic** | 7 | `seo-website-builder`, `ai-traffic-os`, `automated-traffic-pipeline`, `content`, `copywriting`, `writer`, `cms-content` |
| **Planning & Specification** | 7 | `prd-taskbreaker`, `development-spec-suite`, `development-kit`, `adr-record`, `mermaid-diagram`, `product-intelligence`, `chain-of-thought` |
| **Commerce & Shopify** | 5 | `storefront-development`, `storefront-ux`, `shopify-development`, `hydrogen-development`, `hydrogen-headless-tracking` |
| **Data, Auth & API** | 5 | `postgres-drizzle`, `supabase-stack`, `better-auth-security`, `openapi-spec`, `application-security` |
| **Advertising Signals** | 3 | `meta-ads-signal-engine`, `google-ads-signal-engine`, `tiktok-ads-signal-engine` *(ads ops CLIs & skills live in companion repo `dotads`)* |
| **Payments, Logistics & Anti-Abuse** | 3 | `autolaris-h2h`, `mengantar-api`, `turnstile-spin` |
| **Infrastructure & Runtime** | 3 | `vercel`, `vultr`, `vps-deploy` |
| **Operations & Team** | 1 | `dottask` |

Full generated skill map: [`skills/local/README.md`](skills/local/README.md) · Skill CLIs: `skill-list`, `skill-open`, `skill-new`, `skill-check`, `skill-update`, `skill-remove`, `skill-map`, `skill-upstream`.

**Global MCP Servers ([`config/ai/mcp-servers.json`](config/ai/mcp-servers.json)):** `playwright` (headless Chrome QA, unsafe eval hidden) · `astro-docs` (official docs search) · `context7` (versioned library docs, keyless) · `ai-memory` (`memory_route`, `memory_recall`) · `dottask` (task DAG & IDR ledger via `secrets-env`; opt-in, installed only where the `dottask` dot-eco module is enabled).

</details>

<details>
<summary><strong>CLI Toolchain, Pinned <code>mise</code> Stack & Shell Shortcuts</strong></summary>

- **Core CLIs + test suites ([`config/ai/runtime-commands.txt`](config/ai/runtime-commands.txt)) + companion modules ([`config/dot-ecosystem.json`](config/dot-ecosystem.json)):**
  - *AI & Memory:* `ai-doctor`, `ai-policy-lint`, `ai-rule-lock`, `ai-memory-link`, `ai-memory-route`, `ai-memory-access`, `ai-memory-hygiene`, `ai-memory-check`, `ai-memory-mcp`, `ai-hooks-install`, `ai-mcp-sync`, `ai-learn`, `ai-recall`, `ai-schedule`, `ai-ask`, `ai-workflow-eval`, `ai-health-daily`
  - *Delivery & Release:* `ai-deliver`, `delivery-ledger`, `delivery-learning`, `project-init`, `project-check`, `diff-risk`, `production-gate`, `release-manifest`, `release-check`, `migration-risk`, `rollback-check`, `resume-brief`, `focus`, `codemap` (alias `system-map`)
  - *Sync, Ops & Domain:* `dotsync`, `dot-eco`, `dotpush`, `device-register`, `device-verify`, `dev-ready`, `secrets-env`, `security-check`, `heavy-run`, `ai-capacity`, `ai-testdb`, `dev-freeze`, `mutation-sweep`, `ui-audit`, `dottask`, `shopify-content-helper`, `tmux-setup`, `vps-pgdump`, `rea-skill-sync`
- **Pinned `mise` stack ([`config/mise-config.toml`](config/mise-config.toml)):** Node `24.22.3`, Bun, `helix`, `starship`, `lazygit`, `delta`, `ripgrep`, `fd`, `fzf`, `bat`, `eza`, `zoxide`, `direnv`, `jq`, `yq`, `actionlint` (`1.7.12`), `ruff`, `shellcheck` (`0.11.0`), `shfmt` (`3.14.1`), `just` (`1.59.0`), `uv` (`0.13.7`), `ast-grep` (`0.51.1`), `hyperfine` (`2.0.0`), `marksman`, `taplo`, `supabase`, `shadcn`, `tealdeer`.
- **Shell & terminal ergonomics ([`config/shell-tools.sh`](config/shell-tools.sh), [`config/tmux.conf`](config/tmux.conf), [`config/helix/config.toml`](config/helix/config.toml)):** `ls`/`ll`/`lt` (`eza`), `lg` (`lazygit`), `ff` (`fzf` + `bat` → `$EDITOR`), `fkill`, `Ctrl+A` tmux prefix with DECSET 2026 flicker-free sync & cross-platform `tmux-clip`, Helix `Ctrl+S` save, Nerd-Font-free Starship prompt.

</details>

<details>
<summary><strong>Troubleshooting Playbook (6 Common Fixes)</strong></summary>

1. **`claude` fails with `"native binary not installed"` (npm 12+):**
   `npm config set allow-scripts=@anthropic-ai/claude-code --location=user && node "$(npm root -g)/@anthropic-ai/claude-code/install.cjs"`
2. **`agy install` dirtied `home/profile` or duplicated PATH in shell rc:**
   Linux: `cd ~/dotfiles && git checkout home/profile`, then strip the `# Added by Antigravity CLI installer` block from `~/.bashrc`.
   macOS: strip the block from `~/.profile` and `~/.zshrc` with the stage 04 loop.
3. **`git push` fails with `"could not read Username"`:**
   `gh auth login && gh auth setup-git`
4. **Context, skill, hook, or MCP drift after a pull or new CLI install:**
   `ai-memory-link && skill-update && ai-mcp-sync && ai-hooks-install --runtime claude && ai-hooks-install --runtime codex && ai-hooks-install --runtime agy && ai-doctor` *(re-trust Codex definitions via `/hooks`)*.
5. **Wrong commit email inside one repo:**
   `git config --local --unset user.email` *(local repo config overrides `~/.gitconfig`)*.
6. **Global npm CLIs missing after a Node pin upgrade in `mise`:**
   Re-check `command -v claude codex pi agy omp` and follow [`docs/research/dotfiles-reliability-sources.md`](docs/research/dotfiles-reliability-sources.md).

</details>

---

## Documentation

| Document | Authority |
|---|---|
| [`CODEMAP.md`](CODEMAP.md) | Code map: complete engineering dictionary and tracked file inventory |
| [`config/ai/README.md`](config/ai/README.md) | Cross-CLI context wiring, auth boundaries, hooks, and owner-locked rules |
| [`docs/adaptive-ai-system.md`](docs/adaptive-ai-system.md) | Session focus, learning loop, curated recall, offline checks, and evals |
| [`docs/ai-memory-sync.md`](docs/ai-memory-sync.md) | Multi-device synchronization protocol and reconciliation recovery |
| [`docs/task-change-boundary.md`](docs/task-change-boundary.md) | Task contracts, R0–R4 diff risk tiers, and `.delivery/` ledger rules |
| [`STATUS.md`](STATUS.md) · [`TASKS.md`](TASKS.md) · [`CHANGELOG.md`](CHANGELOG.md) | Live status authority, active task queue, and release notes |
