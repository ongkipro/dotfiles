<div align="center">

# dotfiles

**Cross-CLI AI Engineering Control Plane & Portable Developer Environment**

*Single tracked source of truth for AI operating policy, scoped memory, 79 owned domain skills, safety hooks, MCP servers, and a zero-sudo `mise` terminal stack across Linux, WSL2, and macOS.*

[![Core Runtime CI](https://github.com/ongkipro/dotfiles/actions/workflows/core-runtime.yml/badge.svg)](https://github.com/ongkipro/dotfiles/actions/workflows/core-runtime.yml)
[![Spec Suite CI](https://github.com/ongkipro/dotfiles/actions/workflows/development-spec-suite.yml/badge.svg)](https://github.com/ongkipro/dotfiles/actions/workflows/development-spec-suite.yml)
![Platforms](https://img.shields.io/badge/platforms-Linux%20%7C%20WSL2%20%7C%20macOS-0f172a?style=flat&logo=linux&logoColor=white)
![AI Runtimes](https://img.shields.io/badge/AI%20CLIs-6%20native%20adapters-2563eb?style=flat)
![Owned Skills](https://img.shields.io/badge/owned%20skills-79%20across%2012%20domains-059669?style=flat)
![Node Runtime](https://img.shields.io/badge/node-24.22.3%20via%20mise-6d28d9?style=flat&logo=nodedotjs&logoColor=white)

[Overview](#overview) ·
[Architecture](#architecture) ·
[AI Runtimes](#supported-ai-runtimes) ·
[Install Flow](#installation-flow) ·
[Sync & Learning](#multi-device-sync-and-learning-loop) ·
[Skills & MCP](#skills-memory-and-mcp) ·
[CLI Toolchain](#cli-toolchain) ·
[Security](#security-and-governance) ·
[Verification](#verification-and-ci) ·
[Troubleshooting](#troubleshooting)

</div>

---

## Overview

`dotfiles` unifies terminal ergonomics and multi-CLI AI engineering across every workstation without locking you into a single AI vendor or polluting home directories with unmanaged copies.

Instead of maintaining separate megaprompts, divergent skill folders, and ad-hoc scripts per machine, every device symlinks directly to this repository and reconciles changes automatically through deterministic, tested tooling.

### Core Design Principles

| Pillar | Mechanism | Canonical Owner |
|---|---|---|
| **One Policy Core, Thin Adapters** | Shared policy (`≤ 8 KB`) renders with one per-runtime adapter into native contexts (`≤ 10 KB`) | [`config/ai/CORE.md`](config/ai/CORE.md), [`config/ai/adapters/`](config/ai/adapters) |
| **Runtime Sovereignty** | Each AI CLI keeps its own login, provider config, model catalog, and execution style | [`config/ai/README.md`](config/ai/README.md) |
| **Scoped Memory & FTS5 Recall** | Prompt/path routing within strict file and byte budgets plus cited local SQLite FTS5 search | [`config/ai/memory-router.json`](config/ai/memory-router.json), [`bin/ai-recall`](bin/ai-recall) |
| **Single-Source Owned Skills** | 79 domain skills maintained in one directory and linked into every installed runtime | [`skills/local/README.md`](skills/local/README.md), [`skills/agents-bin/skill-update`](skills/agents-bin/skill-update) |
| **Idempotent Symlink Bootstrap** | Installers back up existing files (`*.bak.<timestamp>`) before linking; re-runs never drift | [`install.sh`](install.sh), [`install-macos.sh`](install-macos.sh) |
| **Evidence Over Assumptions** | Repository disk and executable checks outrank contracts, which outrank memory | [`STATUS.md`](STATUS.md), [`TASKS.md`](TASKS.md), [`.delivery/`](.delivery) |

---

## Architecture

Every tracked component flows through explicit reconciliation scripts into native runtime locations and a unified terminal stack. Nothing silently copies secrets or overrides vendor-owned authentication.

```mermaid
flowchart TB
    subgraph Repo["Tracked Control Plane (~/dotfiles)"]
        Core["Shared Policy & Adapters<br/>config/ai/CORE.md + adapters/"]
        Memory["Durable & Project Memory<br/>config/ai/memory/ + project-memory/"]
        Skills["Owned Skills Registry<br/>skills/local/ (79 skills)"]
        MCP["Global MCP Manifest<br/>config/ai/mcp-servers.json"]
        Bin["Executable Toolchain<br/>bin/ (67 CLIs + 82 test suites)"]
        TermCfg["Terminal & Toolchain Config<br/>mise, Helix, tmux, Starship, Git"]
        Ledger["Execution Contracts & Ledger<br/>TASKS.md, STATUS.md, .delivery/"]
    end

    subgraph Engine["Reconciliation & Sync Engine"]
        MemLink["ai-memory-link + ai-rule-lock"]
        SkillUp["skill-update"]
        HookInst["ai-hooks-install"]
        McpSync["ai-mcp-sync"]
        Sync["dotsync (manual & 6h autopull)"]
    end

    subgraph Consumers["Device-Local Native Consumers"]
        Runtimes["6 AI CLI Runtimes<br/>Claude · Codex · Antigravity · OMP · Pi · Devin"]
        Shell["Terminal Stack<br/>Bash/Zsh + mise + Helix + tmux"]
        Learn["Private Learning & Recall<br/>ai-learn inbox · ai-recall FTS5 · ai-schedule"]
    end

    Core --> MemLink
    Bin --> MemLink
    Skills --> SkillUp
    MCP --> McpSync
    Core --> HookInst

    Sync --> MemLink
    Sync --> SkillUp
    Sync --> McpSync

    MemLink --> Runtimes
    SkillUp --> Runtimes
    HookInst --> Runtimes
    McpSync --> Runtimes
    Memory --> Runtimes

    TermCfg --> Shell
    Bin --> Shell
    Ledger --> Learn
    Memory --> Learn
    Learn -.->|"reviewed promotion"| Memory
```

### Source-of-Truth Precedence

```text
Repository Disk & Executable Checks
  > Repository Contracts (AGENTS.md, PRD.md, TASKS.md, STATUS.md, .delivery/)
    > Project Memory (config/ai/project-memory/)
      > Shared Durable Memory (config/ai/memory/)
        > Historical Notes & Archive
```

> [!NOTE]
> Generated files — [`config/ai/context/`](config/ai/context), [`skills/local/README.md`](skills/local/README.md), and the inventory block inside [`docs/DOTFILES_SITEMAP.md`](docs/DOTFILES_SITEMAP.md) — are never edited by hand. Update their sources and re-run `ai-memory-link`, `skill-map`, or `system-map`.

---

## Supported AI Runtimes

All six supported CLIs consume the same core policy, owned skills, and global MCP servers through their native discovery paths while preserving independent authentication and provider settings.

| Runtime | Command | Live Context Path | Skill Discovery | Global MCP Target | Safety Hooks | Auth & Provider Boundary |
|---|---|---|---|---|---|---|
| **Claude Code** | `claude` | `~/.claude/CLAUDE.md` | `~/.claude/skills/<skill>` *(per-skill; preserves `synced/`)* | `~/.claude.json` | Wired (`PreToolUse`, `UserPromptSubmit`, `SessionStart`) | Native `claude.ai` login; never routed via proxy overrides |
| **Codex CLI** | `codex` | `~/.codex/AGENTS.md` | `~/.codex/skills/<skill>` *(per-skill; preserves `.system`)* | `~/.codex/config.toml` | Wired (`~/.codex/hooks.json`; requires interactive `/hooks` trust) | Device-local `~/.codex/config.toml` (never tracked) |
| **Antigravity** | `agy` | `~/.gemini/GEMINI.md` | `~/.gemini/config/skills` *(directory link)* | `~/.gemini/config/mcp_config.json` | Policy-enforced (`CORE.md`) | Native Google login; `~/.gemini/` remains device-owned |
| **OMP** | `omp` | `~/.omp/agent/AGENTS.md` | `~/.omp/agent/skills` *(directory link)* | `~/.omp/agent/mcp.json` | Policy-enforced (`CORE.md`) | Upstream-native; dotfiles never overrides `config.yml`, `models.yml`, or `agents/` |
| **Pi** | `pi` | `pi()` wrapper (`--append-system-prompt`) | `~/.pi/agent/skills` *(directory link)* | `~/.pi/agent/mcp.json` | Policy-enforced (`CORE.md`) | Managed install (`pi.dev/install.sh`); optional `DOTFILES_SETUP_PI=1` |
| **Devin CLI** | `devin` | `~/.config/devin/AGENTS.md` | `~/.config/devin/skills` *(directory link)* | `~/.config/devin/mcp_config.json` | Policy-enforced (`CORE.md`) | Native device-local; keep `read_config_from.claude: false` alongside Claude |

Full runtime wiring details, verification methods, and authentication boundaries live in [`config/ai/README.md`](config/ai/README.md).

---

## Installation Flow

> [!IMPORTANT]
> **Follow the 5 stages in exact order.** Installing dotfiles and running `mise install` *before* installing Node-based AI CLIs ensures every global package builds against one tracked Node runtime (`24.22.3`), with no `nvm` or conflicting shims.

```mermaid
flowchart TD
    Start(["Fresh Machine"]) --> OS{"Select OS"}

    OS -->|"Linux / WSL2"| L1["Stage 1: OS Base (sudo apt)<br/>build-essential, git, curl, gh, tmux, Chrome .deb"]
    OS -->|"macOS"| M1["Stage 1: OS Base<br/>Xcode CLT + Homebrew + gh, tmux, Chromium"]

    L1 --> S2["Stage 2: Runtime Bootstrap (no sudo)<br/>Install mise binary only"]
    M1 --> S2

    S2 --> OS3{"Clone ~/dotfiles & Link"}

    OS3 -->|"Linux / WSL2"| L3["Stage 3: bash install.sh<br/>Symlinks + hooks + skills + MCP + tmux<br/>source ~/.bashrc & mise install"]
    OS3 -->|"macOS"| M3["Stage 3: bash install-macos.sh<br/>Symlinks + hooks + skills + MCP + tmux<br/>runs mise install & patches ~/.zshrc"]

    L3 --> S4["Stage 4: AI CLIs & Language Servers<br/>npm allow-scripts -> claude, codex, pi, agy<br/>Clean agy PATH injection from home/profile"]
    M3 --> S4

    S4 --> S5["Stage 5: Auth, SSH & Health Gate<br/>gh auth login + setup-git · new ed25519 SSH key<br/>ai-doctor · ai-policy-lint · device-register"]

    S5 --> Verify{"All checks green?"}
    Verify -->|"Yes"| Ready(["Workstation Ready"])
    Verify -->|"Drift / Warning"| Fix["Run targeted repair<br/>ai-memory-link · skill-update · ai-hooks-install"]
    Fix --> S5
```

### Prerequisites

| Requirement | Linux / Ubuntu / WSL2 | macOS (Apple Silicon & Intel) |
|---|---|---|
| **C toolchain & Git** | `build-essential git curl unzip ca-certificates gnupg` | `xcode-select --install` + [Homebrew](https://brew.sh) |
| **Daily utilities** | `gh tmux btop jq duf 7zip` | `gh tmux btop jq duf` |
| **Browser (MCP / QA)** | Google Chrome `.deb` (`/usr/bin/google-chrome`, avoid Ubuntu snap Chromium) | `brew install --cask chromium` |
| **Runtime manager** | `mise` only (do **not** install `nvm`) | `mise` only (do **not** install `nvm`) |
| **Repo location** | `~/dotfiles` (required by shell sources and linkers) | `~/dotfiles` (required by shell sources and linkers) |

---

### Linux (Ubuntu / WSL2)

Full step-by-step runbook: [`docs/linux-install-step-by-step.md`](docs/linux-install-step-by-step.md) · Architecture reference: [`docs/linux-dev-setup.md`](docs/linux-dev-setup.md)

#### Stage 1 — OS Base (`sudo`)

```bash
sudo apt update && sudo apt upgrade -y

# Required packages for native builds and bootstrap
sudo apt install -y \
  build-essential curl git unzip ca-certificates gnupg apt-transport-https

# Daily tools + system Chrome .deb (required for Playwright/agent-browser on Ubuntu 24.04+)
sudo apt install -y gh tmux btop jq duf 7zip
curl -fsSLo /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb \
  && sudo apt install -y /tmp/chrome.deb

# Optional work packages (Postgres client & Docker)
sudo apt install -y postgresql-client docker.io
sudo usermod -aG docker "$USER"   # log out and back in to activate group
```

#### Stage 2 — Bootstrap `mise` (no `sudo`)

```bash
curl -fsSL https://mise.run | sh
export PATH="$HOME/.local/bin:$PATH"
mise --version
```

> Do not add manual `mise activate` lines to `~/.bashrc`. `install.sh` wires a single tracked source line (`source "$HOME/dotfiles/config/shell-tools.sh"`) that owns PATH and `mise` activation idempotently.

#### Stage 3 — Clone, Link & Install Tracked Toolchain

```bash
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles
cd ~/dotfiles
bash install.sh
source ~/.bashrc

# Install Node 24.22.3 + full CLI toolchain from ~/.config/mise/config.toml (symlinked to repo)
mise install
mise which node && node -v && npm -v
```

#### Stage 4 — Install AI CLIs & Language Servers

> [!WARNING]
> **npm 12+ blocks install scripts by default.** On a first bootstrap, `npm` does not exist until Stage 3 finishes, so allowlist `@anthropic-ai/claude-code` before running `npm i -g` — otherwise `claude` exits with `native binary not installed`.

```bash
# 1. Allow Claude Code's native binary postinstall script, then install npm-based CLIs
npm config set allow-scripts=@anthropic-ai/claude-code --location=user
npm i -g @anthropic-ai/claude-code @openai/codex

# 2. Install Pi (managed install) and refresh mise shims
curl -fsSL https://pi.dev/install.sh | sh
mise reshim

# 3. Install Antigravity CLI (standalone binary at ~/.local/bin/agy)
curl -fsSL https://antigravity.google/cli/install.sh | bash
agy install

# 4. Clean redundant hardcoded PATH injected by the agy installer into symlinked home/profile & ~/.bashrc
cd ~/dotfiles && git checkout home/profile
sed -i '/^# Added by Antigravity CLI installer$/,+1d' ~/.bashrc
bash -n ~/.bashrc

# 5. Optional: Helix language servers
npm i -g typescript-language-server vscode-langservers-extracted \
  bash-language-server yaml-language-server @tailwindcss/language-server \
  pyright @astrojs/language-server typescript@6
```

#### Stage 5 — Authenticate, Create Device SSH Key & Verify

```bash
# GitHub CLI + git credential helper (required for HTTPS push)
gh auth login
gh auth setup-git

# Create a fresh per-device SSH key (never copy private keys across devices)
ssh-keygen -t ed25519 -C "$(hostname)"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "$(hostname)"

# Authenticate installed AI CLIs
claude        # browser OAuth login
codex login   # Codex login
agy           # browser OAuth login

# Re-reconcile hooks/skills/MCP for newly installed CLIs and verify health
ai-hooks-install --runtime claude
ai-hooks-install --runtime codex   # then run `/hooks` inside Codex to trust definitions
skill-update
ai-mcp-sync
ai-doctor
ai-policy-lint
device-register
```

---

### macOS (Apple Silicon & Intel)

Full step-by-step runbook: [`docs/macos-install-step-by-step.md`](docs/macos-install-step-by-step.md)

> [!WARNING]
> **Always use `install-macos.sh` on macOS — never `install.sh`.** `install-macos.sh` handles `~/.zshrc` + `~/.bashrc` normalization, `~/.gitconfig` creation, and the macOS `mise` bootstrap flow.

```bash
# Stage 1 — OS Base
xcode-select --install
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
# Follow Homebrew's printed PATH snippet for ~/.zprofile (/opt/homebrew vs /usr/local)
brew install gh tmux btop jq duf
brew install --cask chromium
# Optional: brew install libpq && brew link --force libpq

# Stage 2 — Bootstrap mise
curl -fsSL https://mise.run | sh
export PATH="$HOME/.local/bin:$PATH"

# Stage 3 — Clone, Link & Install Tracked Toolchain
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles
cd ~/dotfiles
bash install-macos.sh
source ~/.zshrc
mise which node && node -v && npm -v

# Stage 4 — Install AI CLIs (install-macos.sh already allowlists @anthropic-ai/claude-code once npm exists)
npm i -g @anthropic-ai/claude-code @openai/codex
curl -fsSL https://pi.dev/install.sh | sh
mise reshim

# Antigravity CLI + cleanup of hardcoded PATH lines
curl -fsSL https://antigravity.google/cli/install.sh | bash
agy install
cd ~/dotfiles && git checkout home/profile
sed -i.bak '/^# Added by Antigravity CLI installer$/,+1d' ~/.zshrc && rm -f ~/.zshrc.bak

# Stage 5 — Login, SSH & Verify
gh auth login && gh auth setup-git
ssh-keygen -t ed25519 -C "$(hostname)"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "$(hostname)"
claude        # browser OAuth login
codex login   # Codex login (then run `/hooks` inside Codex to trust hooks)
agy           # browser OAuth login
skill-update && ai-mcp-sync
dotsync doctor && ai-doctor && ai-policy-lint && security-check && hx --health && device-register
```

<details>
<summary><strong>Advanced & Optional Setups</strong> (Existing Machine Migration · Optional Pi/9Router · WSL2 · Parallel AI Machine · Daily Health Timer)</summary>

#### 1. Migrating an Existing Workstation
Both installers back up any pre-existing regular config file as `<file>.bak.<timestamp>` before creating symlinks. To capture local `mise` tools back into the tracked config:

```bash
diff ~/.config/mise/config.toml ~/.config/mise/config.toml.bak.*
mise use -g <missing-tool>   # writes through the symlink directly into ~/dotfiles/config/mise-config.toml
```

#### 2. Optional Pi + 9Router Adapter
Pi runs standalone and does not require a gateway. To opt in to the tracked Pi stack (`settings.json` package pins, `pi-fff.json`, `pi-lsp.json`, and 9Router model template) after installing `pi`:

```bash
DOTFILES_SETUP_PI=1 bash install.sh          # Linux
# or: DOTFILES_SETUP_PI=1 bash install-macos.sh
```

See [`config/pi/README.md`](config/pi/README.md) for credential and endpoint boundaries.

#### 3. WSL2 Host Tuning
`install.sh` automatically sources [`config/wsl-tools.sh`](config/wsl-tools.sh) when `/proc/version` reports Microsoft/WSL. On the Windows host side, tune memory and networking using [`docs/.wslconfig.template`](docs/.wslconfig.template) (and optional [`docs/win-debloat.ps1`](docs/win-debloat.ps1)). Always keep source code inside Linux `$HOME` (`~/Projects/`), never `/mnt/c/`.

#### 4. Parallel AI Dev Machine (Linux)
When running multiple concurrent AI terminals on one workstation, size concurrency and queue heavy jobs (builds, test suites, browser QA) without thrashing CPU/RAM:

```bash
ai-capacity measure && ai-capacity apply     # writes device-local limits & ~/.config/systemd/user/ai-heavy.slice
heavy-run --lock <repo>-env -- npm test      # flock-backed queue with bounded pool slots
ai-testdb run suite-a --from tmpl -- <cmd>   # throwaway RAM-backed Postgres clone per test run
DEV_FREEZE_ROOT="$HOME/.local/state/dev-freeze" dev-freeze   # read-only pre-maintenance snapshot
```

> `heavy-run` process-tree cleanup (`/proc`, `os.waitid`) and `dev-freeze` (Bash 4+, GNU coreutils) are Linux-only today; see [`docs/parallel-ai-dev-machine.md`](docs/parallel-ai-dev-machine.md) for platform caveats.

#### 5. Automated Daily Read-Only Health Report
Optional scheduled checks write a one-line alert to `~/.local/state/ai-health/latest` surfaced on your next interactive shell when attention is needed:
- **Linux (`systemd` user timer):** [`config/systemd/ai-health-daily.service`](config/systemd/ai-health-daily.service) & [`config/systemd/ai-health-daily.timer`](config/systemd/ai-health-daily.timer)
- **macOS (`launchd`):** [`config/launchd/com.dotfiles.ai-health-daily.plist`](config/launchd/com.dotfiles.ai-health-daily.plist)

</details>

---

## Multi-Device Sync and Learning Loop

Keeping multiple Linux and macOS machines aligned happens automatically on pull while keeping commits, pushes, and memory promotion strictly human-reviewed.

```mermaid
flowchart LR
    subgraph SyncLane["Multi-Device Sync (Pull-Only Automatic)"]
        Remote["origin/main"] -->|"6h background ff-only<br/>(clean tree only)"| Auto["dotsync autopull"]
        Auto --> Reconcile["ai-memory-link + ai-rule-lock<br/>skill-update + ai-mcp-sync"]
        Reconcile --> Notice["One-Shot Shell Notice<br/>~/.local/state/dotsync/notice"]
    end

    subgraph LearnLane["Verified Learning Loop (Human-Reviewed)"]
        Fix["Verified Non-Trivial Fix"] --> Capture["ai-learn capture<br/>or delivery-learning stage"]
        Capture --> Inbox["Private Inbox (mode 0600)<br/>~/.config/ai-local/memory-inbox/"]
        Inbox --> Review["ai-learn list / show<br/>ai-learn promote --yes"]
        Review --> Gate["ai-policy-lint + security-check"]
        Gate --> Push["Explicit git commit & push"]
    end
```

### Daily Sync Commands

| Command | Action | Safety Guarantee |
|---|---|---|
| `dotsync` / `dotsync status` | Show branch, ahead/behind, and working tree status | Read-only |
| `dotsync pull` | Fast-forward pull + `ai-memory-link` + `skill-update` + `ai-mcp-sync` | Refuses dirty tree; never commits |
| `dotsync doctor` | Verify symlinks, runtime contexts, skills, and last autopull result | Read-only |
| `dotpush "<msg>"` | Sync remote, run `security-check`, commit, and push *(clean intentional scope only)* | Blocks on secret findings |

> [!TIP]
> Interactive shells trigger `dotsync autopull` silently in the background (throttled to every 6 hours, `main` branch, clean worktree only). Set `export DOTSYNC_AUTOPULL=0` to disable background pulls on a specific machine. See [`docs/ai-memory-sync.md`](docs/ai-memory-sync.md).

---

## Skills, Memory, and MCP

### Scoped Memory & Budget Discipline

To keep context sharp and prevent prompt bloat across every model:
- **Hot context caps** (enforced by `ai-policy-lint`): [`config/ai/CORE.md`](config/ai/CORE.md) `≤ 8 KB`; every rendered [`config/ai/context/<runtime>.md`](config/ai/context) `≤ 10 KB`.
- **On-demand routing** ([`config/ai/memory-router.json`](config/ai/memory-router.json)): Selects at most `3` files and `12,000` bytes per request via `ai-memory-route` / `ai-memory-access`.
- **Curated recall** (`ai-recall`): Refreshes a private SQLite FTS5 index over explicitly selected repository contracts and verified ledger history, returning provenance citations without ingesting raw chat logs or secrets.

### 79 Owned Domain Skills

All owned skills live in [`skills/local/`](skills/local) and are indexed automatically in [`skills/local/README.md`](skills/local/README.md) by `bin/skill-map`. Each skill enforces a concise frontmatter description (including Codex's ~250-character truncation guard checked by `skill-check`).

| Domain | Count | Highlights |
|---|---:|---|
| **Cloudflare Platform** | 12 | `cloudflare`, `cloudflare-for-saas`, `workers-best-practices`, `wrangler`, `durable-objects`, `agents-sdk`, `cloudflare-one`, `sandbox-*` |
| **Web Frameworks & Interface** | 11 | `astro-development`, `nextjs-development`, `shadcn-ui`, `design-taste`, `admin-dashboard`, `admin-product-ux`, `dotuiux`, `ui-validation`, `web-perf`, `threejs`, `stitch` |
| **Delivery Practice** | 10 | `full-stack-development`, `testing-engineering`, `observability-engineering`, `github-actions`, `lean-code-review`, `native-first`, `continuous-learning`, `cross-cli`, `codebase-navigation`, `black-magic` |
| **Animation (GSAP)** | 8 | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-utils`, `gsap-performance` |
| **SEO, Content & Traffic** | 7 | `seo-website-builder`, `ai-traffic-os`, `automated-traffic-pipeline`, `content`, `copywriting`, `writer`, `cms-content` |
| **Planning & Specification** | 7 | `prd-taskbreaker`, `development-spec-suite`, `development-kit`, `adr-record`, `mermaid-diagram`, `product-intelligence`, `chain-of-thought` |
| **Commerce & Shopify** | 6 | `storefront-development`, `storefront-ux`, `shopify-development`, `headless-shopify`, `hydrogen-development`, `hydrogen-headless-tracking` |
| **Data, Auth & API** | 5 | `postgres-drizzle`, `supabase-stack`, `better-auth-security`, `openapi-spec`, `application-security` |
| **Advertising Signals** | 5 | `meta-ads-cli`, `meta-ads-signal-engine`, `meta-ads-scout`, `google-ads-signal-engine`, `tiktok-ads-signal-engine` |
| **Payments, Logistics & Anti-Abuse** | 4 | `autolaris-h2h`, `mengantar-api`, `stripe-best-practices`, `turnstile-spin` |
| **Infrastructure & Runtime** | 3 | `vercel`, `vultr`, `vps-deploy` |
| **Operations & Team** | 1 | `dottask` |

<details>
<summary><strong>Skill Management CLI (<code>~/.agents/bin/</code>)</strong></summary>

```bash
skill-list                # list all 79 owned skills and their domain boundaries
skill-open <name>         # open skills/local/<name>/SKILL.md in $EDITOR
skill-new <name>          # scaffold a new owned skill with trigger frontmatter
skill-check               # validate frontmatter, links, size debt, and Codex 250-char guard
skill-update              # reconcile directory & per-skill symlinks across all installed CLIs
skill-remove <name>       # remove an owned skill cleanly across every runtime
skill-map                 # regenerate skills/local/README.md from frontmatter
skill-upstream            # read-only drift report for vendored/watched upstream skills
```

</details>

### Global MCP Servers

Declared once in [`config/ai/mcp-servers.json`](config/ai/mcp-servers.json) and reconciled across all six AI runtimes by `ai-mcp-sync` (which also cleans up retired servers cleanly):

| Server | Transport / Entry | Purpose |
|---|---|---|
| `playwright` | `npx @playwright/mcp@0.0.85 --browser chrome --headless --isolated` | Real-browser QA, accessibility snapshots, screenshots, console & network checks (`browser_run_code_unsafe` hidden) |
| `astro-docs` | `npx mcp-remote@0.16.6` → `mcp.docs.astro.build` | Official Astro documentation search (`search_astro_docs`), no credentials |
| `ai-memory` | `ai-memory-mcp` (stdio) | Read-only memory routing (`memory_route`) and local FTS5 recall (`memory_recall`) |
| `dottask` | `dottask mcp` (stdio) | Operational task/project DAG & IDR ledger write path (token injected via `secrets-env`) |

---

## CLI Toolchain

Installers link every executable listed in [`config/ai/runtime-commands.txt`](config/ai/runtime-commands.txt) (67 commands + 82 self-test suites) into `~/.local/bin` and automatically prune dangling repo-owned links on upgrade.

| Category | Key Commands | Purpose |
|---|---|---|
| **AI Control Plane & Memory** | `ai-doctor`, `ai-policy-lint`, `ai-rule-lock`, `ai-memory-link`, `ai-memory-route`, `ai-memory-access`, `ai-memory-hygiene`, `ai-memory-check`, `ai-memory-mcp`, `ai-hooks-install`, `ai-mcp-sync` | Link contexts, enforce budgets & signatures, validate Markdown links, reconcile hooks & MCP |
| **Learning, Recall & Evals** | `ai-learn`, `delivery-learning`, `ai-memory-harvest`, `ai-recall`, `ai-schedule`, `ai-ask`, `ai-workflow-eval`, `ai-health-daily` | Capture/promote verified lessons, FTS5 recall, cross-CLI second opinions, offline allowlisted checks |
| **Delivery & Release Safety** | `delivery-ledger`, `project-init`, `project-check`, `diff-risk`, `production-gate`, `release-manifest`, `release-check`, `migration-risk`, `rollback-check`, `resume-brief`, `focus`, `system-map` | Scope-bounded delivery runs, R0–R4 diff risk, release/migration/rollback gates, contract scaffolding |
| **Sync, Capacity & Security** | `dotsync`, `dotpush`, `device-register`, `device-verify`, `dev-ready`, `secrets-env`, `security-check`, `heavy-run`, `ai-capacity`, `ai-testdb`, `dev-freeze`, `mutation-sweep` | Multi-device sync, secret isolation, parallel terminal queuing, throwaway test DBs, mutation checks |
| **Domain & Ops Helpers** | `dotuiux`, `dotads-meta`, `dotads-meta-mcp`, `dottask`, `shopify-content-helper`, `tmux-setup`, `vps-pgdump`, `pi-managed-migrate`, `pi-update-safe`, `rea-skill-sync` | UI/UX teardown & slop gates, Meta Ads workflows, Shopify SEO audits, tmux/Pi/VPS helpers |

> Ask the repo instead of manually hunting for files: `system-map --find <terms>` (add `--json` for agents) searches the full sitemap, project memories, and owned skills index.

---

## Terminal and Editor Environment

A fast, Nerd-Font-free, cross-shell (Bash & Zsh) terminal environment powered by a single symlinked [`config/mise-config.toml`](config/mise-config.toml).

- **Pinned Core Toolchain (`mise`):** Node `24.22.3`, Bun, `helix`, `starship`, `lazygit`, `delta`, `ripgrep`, `fd`, `fzf`, `bat`, `eza`, `zoxide`, `direnv`, `jq`, `yq`, `actionlint` (`1.7.12`), `ruff`, `shellcheck` (`0.11.0`), `shfmt` (`3.14.1`), `just` (`1.59.0`), `uv` (`0.13.7`), `ast-grep` (`0.51.1`), `hyperfine` (`2.0.0`), `marksman`, `taplo`, `supabase`, `shadcn`, `tealdeer`.
- **Helix Editor ([`config/helix/config.toml`](config/helix/config.toml)):** Relative line numbers, true-color mode indicators, `Ctrl+S` quick save, and preconfigured LSP mappings in [`config/helix/languages.toml`](config/helix/languages.toml).
- **tmux ([`config/tmux.conf`](config/tmux.conf)):** `Ctrl+A` prefix, Catppuccin palette, DECSET 2026 synchronized redraws (`tmux >= 3.4`) to eliminate TUI flicker, cross-platform clipboard bridge (`tmux-clip`), and automated TPM bootstrap via `tmux-setup`.
- **Starship Prompt ([`config/starship.toml`](config/starship.toml)):** Plain ASCII symbols that render cleanly in any terminal font, TTY-gated so non-interactive scripts stay quiet.

<details>
<summary><strong>Shell Shortcuts & Productivity Helpers (<code>config/shell-tools.sh</code>)</strong></summary>

| Command / Alias | Behavior |
|---|---|
| `ls`, `ll`, `la`, `lt` | `eza` with git status, directories first, relative timestamps, and 2-level tree (`lt`) |
| `lg` / `g` | `lazygit` / `git` |
| `ff` | Fuzzy-find files with `fzf` + `bat` preview and open selection directly in `$EDITOR` (`hx`) |
| `fkill` | Multi-select (`TAB`) process killer sorted by CPU/memory via `fzf` |
| `mkcd <dir>` | `mkdir -p` and `cd` in one step |
| `sch` / `shopify-full-audit <url>` | Shortcut for `shopify-content-helper` SEO & character-limit audits |
| `pi` | Shell wrapper injecting `context/pi.md` + optional device-local memory while passing subcommands cleanly |

</details>

---

## Security and Governance

> [!CAUTION]
> **Repository visibility is not a secrets boundary.** Verify live visibility anytime with `gh api repos/ongkipro/dotfiles --jq .visibility`, and never commit credentials, tokens, server addresses, private client names, or raw session logs regardless of whether the repository is public or private. See [`docs/repo-visibility.md`](docs/repo-visibility.md).

1. **Always-On Approval Gates ([`config/ai/CORE.md`](config/ai/CORE.md)):** Tool permission is never user approval. Every runtime must stop and ask before exposing secrets, running destructive commands (`rm -rf`, `git reset --hard`, discarding unrelated edits), making system-wide changes (`sudo`), executing production deploys/live mutations, or expanding scope.
2. **Secret Isolation (`secrets-env` & `security-check`):** Development credentials live exclusively outside every repository in `~/.config/ai-local/secrets.env` (mode `0600`). Commands inject values via `secrets-env run -- <cmd>` without ever sourcing the file into an interpreting shell. Run `secrets-env check` and `security-check` to audit hygiene.
3. **Fail-Closed Git Guardrails ([`config/ai/hooks/git-guard.sh`](config/ai/hooks/git-guard.sh)):** Wired into Claude Code and Codex via `ai-hooks-install`. Blocks force-push and `git commit --amend`, and requires explicit approval for `--mirror`/`--prune`, remote branch deletion, or forced `+refspec` pushes. *(Antigravity, OMP, Pi, and Devin enforce the same rules via policy text.)*
4. **Cryptographically Signed Owner-Locked Rules ([`config/ai/locked-rules.json`](config/ai/locked-rules.json)):** Critical owner invariants are signed with Ed25519 (key derived via `scrypt`, private key never stored). Each device pins the public key in `~/.config/ai-local/locked-rules.pinned.json`; `ai-memory-link` rejects unsigned or foreign-signed modifications on pull, and CI verifies signatures against the `AI_RULE_LOCK_KEY` repository secret.
5. **Git Conventions:** Unified GitHub `noreply` commit identity across all devices, zero AI attribution trailers (`Co-Authored-By` forbidden), straight-to-`main` for this config repository, and isolated `git worktree` branches for application development.

---

## Repository Layout

```text
~/dotfiles/
├── install.sh                  # Idempotent Linux / WSL2 installer (bash & zsh)
├── install-macos.sh            # Idempotent macOS bootstrap installer (zsh & bash)
├── README.md                   # This overview and installation guide
├── STATUS.md                   # Repository state authority
├── TASKS.md                    # Executable task contracts (R0–R4)
├── CHANGELOG.md                # Dated adoption notes and release history
├── .delivery/                  # Immutable delivery-ledger run records and evidence
├── .github/workflows/          # Core runtime + development-spec-suite CI pipelines
├── bin/                        # 67 executable CLIs, 82 self-test suites, and helpers
├── config/
│   ├── ai/                     # CORE.md, 6 adapters, rendered contexts, memory, hooks, MCP, rule lock
│   ├── templates/              # 10 standard project contract templates used by project-init
│   ├── helix/                  # Helix editor & LSP configuration
│   ├── omp/ & pi/              # Reference configs (OMP stays upstream-native; Pi is opt-in)
│   ├── systemd/ & launchd/     # Optional daily read-only health report timers
│   ├── mise-config.toml        # Single pinned cross-device developer toolchain
│   ├── shell-tools.sh          # Cross-shell (bash/zsh) aliases, wrappers, autopull, Starship
│   └── tmux.conf               # tmux config with DECSET 2026 sync & Catppuccin palette
├── skills/
│   ├── local/                  # 79 owned domain skills + auto-generated README.md map
│   └── agents-bin/             # skill-list, skill-new, skill-open, skill-check, skill-update, skill-remove
├── devices/                    # Per-machine hardware & symlink health manifests (device-register)
├── docs/                       # Runbooks, architecture blueprints, sitemap, audits, research
└── home/                       # Reference profile, gitconfig, and shell snapshots
```

### Authority & Entry Points

| Question | Authoritative Document |
|---|---|
| Full inventory of every tracked file (617 members) | [`docs/DOTFILES_SITEMAP.md`](docs/DOTFILES_SITEMAP.md) |
| Cross-CLI context wiring, auth isolation & owner-locked rules | [`config/ai/README.md`](config/ai/README.md) |
| Adaptive workflow, focus claims, learning, recall & evals | [`docs/adaptive-ai-system.md`](docs/adaptive-ai-system.md) |
| Task boundary, risk tiers (R0–R4) & ledger verification | [`docs/task-change-boundary.md`](docs/task-change-boundary.md) |
| Multi-device synchronization & reconciliation recovery | [`docs/ai-memory-sync.md`](docs/ai-memory-sync.md) |
| Fresh workstation runbooks | [`docs/linux-install-step-by-step.md`](docs/linux-install-step-by-step.md) · [`docs/macos-install-step-by-step.md`](docs/macos-install-step-by-step.md) |
| Whole-system reliability findings & recovery drills | [`docs/research/dotfiles-reliability-sources.md`](docs/research/dotfiles-reliability-sources.md) |
| Current repository status, active tasks & changelog | [`STATUS.md`](STATUS.md) · [`TASKS.md`](TASKS.md) · [`CHANGELOG.md`](CHANGELOG.md) |

---

## Verification and CI

Never assume a setup change is healthy until the repository's native checks pass:

```bash
# Fast structural & contract verification
ai-policy-lint            # policy canaries, budgets, workflows, routing, skills, memory, sitemap
system-map --check        # verifies every tracked member is indexed with zero broken links
security-check            # audits staged/tracked files for secret leaks
ai-rule-lock check        # verifies owner-locked rules have not drifted

# Device health & runtime wiring
ai-doctor                 # read-only check of links, hooks, skills, MCP, and autopull state
dev-ready --runtime claude ~/dotfiles   # pass explicit runtime: claude|codex|agy|pi|omp

# Full local fixture suite (CI equivalent)
ai-doctor --self-test     # authoritative cross-command regression suite (offline fixtures)
design-tools-test         # five UI/design-tool suites (needs Pillow + Chrome for full coverage)
```

### Continuous Integration

| Workflow | Trigger | Matrix & Coverage |
|---|---|---|
| [`core-runtime.yml`](.github/workflows/core-runtime.yml) | Push & PR (Ubuntu), weekly Monday & manual dispatch (Ubuntu + macOS) | Pinned `actionlint`, `bash -n config/wsl-tools.sh`, `ai-rule-lock` signature check, `ai-doctor --self-test`, Meta SDK/workspace contracts, and full browser-backed `design-tools-test` + `dotuiux-test` |
| [`development-spec-suite.yml`](.github/workflows/development-spec-suite.yml) | Push & PR (Ubuntu), weekly Monday & manual dispatch (Ubuntu + macOS) | Python 3.9 (`ubuntu-24.04`) & 3.12 compile checks, portable fixture suite, and source-ledger freshness audit |

> Passing local offline fixtures verifies tracked contracts and deterministic tooling; it does not certify live provider availability, native macOS parity, or interactive Codex hook trust.

---

## Troubleshooting

<details>
<summary><strong>Common Issues & Exact Recovery Commands</strong></summary>

#### 1. `claude` fails with `"Error: claude native binary not installed."`
npm 12+ blocks postinstall scripts unless allowlisted. Allowlist once and repair the binary:

```bash
npm config set allow-scripts=@anthropic-ai/claude-code --location=user
node "$(npm root -g)/@anthropic-ai/claude-code/install.cjs"
claude --version
```

#### 2. `agy install` dirtied `home/profile` or duplicated PATH in shell rc
Because `~/.profile` is symlinked to `~/dotfiles/home/profile`, the Antigravity installer writes a hardcoded home path into the repo. Clean it immediately:

```bash
cd ~/dotfiles && git checkout home/profile
sed -i '/^# Added by Antigravity CLI installer$/,+1d' ~/.bashrc   # or ~/.zshrc on macOS (use -i.bak)
```

#### 3. `git push` fails with `"could not read Username for 'https://github.com'"`
Configure GitHub CLI as the Git credential helper (portable, no hardcoded Linux path):

```bash
gh auth status || gh auth login
gh auth setup-git
```

#### 4. Stale rendered context, missing command links, or skill/MCP drift
Reconcile everything without re-running the full OS setup:

```bash
ai-memory-link
skill-update
ai-mcp-sync
ai-hooks-install --runtime claude
ai-hooks-install --runtime codex   # then trust updated definitions via `/hooks` inside Codex
ai-doctor
```

#### 5. Wrong email appears in commits inside a specific repository
Local repo Git config always overrides `~/.gitconfig`. Check and clear any stray local override:

```bash
git config --local --get user.email
git config --local --unset user.email
```

#### 6. Global AI CLIs disappear after upgrading the pinned Node version in `mise`
Updating `node` in [`config/mise-config.toml`](config/mise-config.toml) does not automatically migrate npm-global CLIs across Node versions. Re-verify installed binaries and follow [`docs/research/dotfiles-reliability-sources.md`](docs/research/dotfiles-reliability-sources.md):

```bash
for cmd in claude codex pi agy omp devin; do printf '%-8s %s\n' "$cmd" "$(command -v "$cmd" || echo missing)"; done
```

</details>
