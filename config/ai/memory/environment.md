# Memory: Environment — toolchain & install
> Part of shared memory. Update if a tool/setup changes.
> **MULTI-MACHINE — OS-specific facts MUST name the machine. Check `uname -a` first.**
> `devices/` is the generated registry and outranks this list; if a machine is
> registered there but missing here, `devices/` wins.
> - Linux (laptop, primary): hostname **`dot`** — Lenovo Yoga Book 9 13IRU8 (`82YQ`, i7-1355U, 15.3GB RAM, Dual-OLED), Ubuntu 26.04.1 LTS, kernel 7.0.0.
> - Linux (laptop): hostname **`cuan`** — ThinkPad T480, Ubuntu 26.04, kernel 7.0.0.
> - Linux (desktop): hostname **`rich`** — Dell OptiPlex 7050 (i7-7700T, 32GB RAM), Ubuntu 24.04 LTS. Root SSD (`/dev/sda2`, 240GB) houses OS, AI CLI runtimes, and active `~/Projects` for zero-latency terminal development; secondary 1TB drive (`/data`) stores heavy AI models (`/data/ai`), backups, and cold archives.
> - Linux (desktop): hostname **`teman`** — MSI MS-7E84 (Ryzen 9 9950X, 120.9GB RAM, RTX 5080), Ubuntu 26.04.1 LTS; user `pc`, second NVMe at `/data`.
> - Mac (laptops): **`ongkis-MacBook-Air`** (primary Mac) and **`feris-MacBook-Air`** (secondary) — two separate MacBook Air M1 8GB machines with separate `devices/` records (OS version and CLIs there).
> `brew` instructions = MAC ONLY. On `dot`, `cuan`, `rich`, and `teman` use mise/apt.

## Installed tools (DO NOT reinstall)
- mise (no-sudo): the tool list is `config/mise-config.toml`; check with `mise ls`.
- ripgrep and jq are declared in `config/mise-config.toml`. Use `mise install`
  to provision them and `mise ls --missing` to detect local gaps. Verify `rg` in
  a clean shell; AI runtimes may inject their own binary into PATH.
- Editor: helix (`hx`). `EDITOR=hx`.
- npm -g: language servers only (typescript-language-server, vscode-langservers-extracted, @tailwindcss/language-server, yaml-language-server, bash-language-server, pyright). Pi is the pi.dev managed install (`config/pi/README.md`), never `npm i -g`; pnpm comes from corepack.
- Native OMP binary at `~/.local/bin/omp`; resolve the current version with
  `omp --version` because runtime versions are machine-local and change faster
  than shared memory.
- Mac only — Homebrew (system): gh, tmux, pnpm, google-chrome (cask), pipx.
- Browser: Mac: Google Chrome (`brew install --cask google-chrome`), required by the Playwright MCP `--browser chrome`; otherwise the device's installed browser.
- Git + delta diff pager + `~/.gitignore_global`.

## tmux (mandatory part of the dotfiles bootstrap)
- The full tmux setup is handled by `bin/tmux-setup` (idempotent, cross-platform): installs the binary (apt/dnf/pacman/zypper on Linux, brew on macOS) + a clipboard tool (wl-clipboard/xclip on Linux; built-in pbcopy on macOS) + links `~/.tmux.conf`, `~/.local/bin/tmux-clip`, and `~/.local/bin/tmux-battery` + clones TPM + installs/cleans plugins.
- Called automatically from `install.sh` and `install-macos.sh`. Can also be run manually: `tmux-setup`.
- Prefix `Ctrl+a`. Theme: plain-font friendly Catppuccin-inspired palette (no Nerd Font dependency). Plugins: tmux-sensible, tmux-yank, resurrect, continuum, prefix-highlight, tmux-open. Clipboard via `bin/tmux-clip`, battery/status helper via `bin/tmux-battery`. Reload: prefix+r. Update plugins: prefix+U / install new plugin: prefix+I. Save session: prefix+S. Restore: prefix+R.
- Terminal preference: no Nerd Font (it caused letter-spacing problems); starship runs in plain mode and `eza` aliases have no `--icons`. Do not reintroduce icon glyphs unless asked.

## How to install
- CLI / runtime → `mise use -g <name>` (no sudo); update `mise up`; remove `mise rm <name>`.
- Node tools → `npm i -g <package>`. Python apps → `pipx install <package>`.
- Mac only: system tools → `brew install <name>`. GUI apps → `brew install --cask <name>`.
- `sudo` ONLY for system files (rarely needed on macOS).

## Detailed references

This index keeps the cross-machine baseline small. Load only the subject that matches the request:

- [OMP, 9Router, Pi, and Antigravity runtimes](environment-ai-runtimes.md)
- [Device registry, multi-machine constraints, and Git identity](environment-devices-git.md)

Machine-local runtime, login, service, and checkout state must still be checked on the relevant device. Repository files and `devices/` outrank this advisory memory.
