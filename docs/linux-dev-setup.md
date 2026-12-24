# Linux Development Environment

This runbook describes the current Linux terminal environment managed by this repository. For a fresh-machine command sequence, use [`linux-install-step-by-step.md`](linux-install-step-by-step.md).

## Authority

When sources disagree, use this order:

1. Live disk and executable behavior
2. Installer and tracked scripts
3. `README.md` and this runbook
4. AI memory and device records

`~/dotfiles` is expected to be the repository location. The installers and tracked shell source lines rely on that path.

## Canonical sources

| Concern | Tracked source | Live path or mechanism |
|---|---|---|
| Cross-shell tools | `config/shell-tools.sh` | Sourced by `~/.bashrc` |
| WSL-only tools | `config/wsl-tools.sh` | Sourced by `~/.bashrc` on WSL |
| Shared AI policy and memory | `config/ai/` | `~/.config/ai` symlink |
| Owned AI capabilities | `skills/local/` | Runtime links reconciled by `skill-update` |
| OMP shared context | `config/ai/context/omp.md` (CORE + OMP adapter) | `~/.omp/agent/AGENTS.md` symlink |
| OMP owned skills | `skills/local/` plus enabled companion repositories | `~/.omp/agent/skills` symlink to the skill farm `~/.local/share/dot/skills` |
| Tool versions | `config/mise-config.toml` | `~/.config/mise/config.toml` symlink |
| Terminal prompt | `config/starship.toml` | `~/.config/starship.toml` symlink |
| Helix | `config/helix/` | Links under `~/.config/helix/` |
| Git ignores | `config/gitignore_global` | `~/.gitignore_global` symlink |

Do not copy these files into home-directory configuration. Edit the tracked source, then verify the live link or source statement.

## Fresh Linux setup

Prerequisites: Git, Bash, `curl`, and mise. Install mise first by following its official installer if `mise --version` is unavailable. Do not install Node separately: `mise install` below installs the version pinned in `config/mise-config.toml`, and Node-based AI CLIs are installed after it.

```bash
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles
cd ~/dotfiles
bash install.sh
source ~/.bashrc
mise install
ai-doctor --self-test
```

Read `install.sh` before executing it. It installs or updates user tools, creates runtime links, migrates a legacy copied shell block, and writes a device record. Existing link targets are backed up before replacement.

## Shell lifecycle

`install.sh` maintains exactly one Linux source line in `~/.bashrc`:

```bash
source "$HOME/dotfiles/config/shell-tools.sh"
```

On WSL it also maintains:

```bash
source "$HOME/dotfiles/config/wsl-tools.sh"
```

The installer migrates the old `dev-tools setup (ongkipro/dotfiles)` copied block to this live-source model and preserves a timestamped `~/.bashrc.bak.*` copy first. Re-running the installer is idempotent: it must not duplicate source lines or rewrite an already-correct file.

`config/shell-tools.sh` owns PATH setup, aliases, mise activation, Pi context loading, and the interactive Starship prompt. It does not wrap OMP or inject OMP configuration or credentials. Shell UI initialization is TTY-gated so `bash -lc` remains quiet and suitable for automation.

OMP owns its native command, configuration, agents, providers, routing, updates,
workspace behavior, authentication, and session state. The installer only links
shared context and owned skills into OMP. A 9Router credential must not be
exported from `~/.bashrc` or inherited by unrelated child processes.

## Tool lifecycle

The shared mise declaration is tracked in `config/mise-config.toml`:

```bash
mise install
mise ls
mise up
```

Node is pinned in the shared mise declaration. Globally installed AI CLIs can be tied to a specific Node installation, so verify each CLI after changing Node:

```bash
for command_name in claude codex pi agy omp; do
  command -v "$command_name"
done
```

Owned AI capabilities are changed only in `skills/local/`. Run `skill-update` after adding or removing a capability, after installing a runtime, or when `ai-doctor` reports drift. Pi, OMP, Antigravity, and Devin link to one skill farm (`~/.local/share/dot/skills`); Claude and Codex get one managed link per skill beside their own runtime data (`synced/` for Claude, `.system` for Codex). Edits to an existing skill are visible through every link; a new or removed skill needs `skill-update`.

## Verification

Run the focused checks before relying on a changed environment:

```bash
for file in install.sh install-macos.sh config/shell-tools.sh config/bashrc.tools.sh bin/ai-doctor; do
  bash -n "$file" || exit 1
done
if command -v zsh >/dev/null 2>&1; then
  for file in config/shell-tools.sh config/zshrc.tools.sh; do
    zsh -n "$file" || exit 1
  done
fi
installer-link-test
shell-wrapper-test
skill-update-test
skill-check-test
project-init-test
security-check-test
ai-doctor --self-test
```

Then open a fresh login shell and verify command resolution:

```bash
bash -lic 'for c in claude codex pi agy omp skill-update ai-doctor; do command -v "$c" || exit 1; done'
```

`ai-doctor` is read-only unless `--self-test` is explicitly supplied. It reports drift; it does not silently repair runtime state.

## Workstation performance and hardware-adaptive tuning

Do not copy one machine's kernel, memory, or browser numbers blindly onto another device. Probe the target machine first, apply the shared cross-device baseline from this repository, and adapt OS/hardware settings to the device's actual RAM, CPU, GPU, storage bus, and form factor.

### 1. Probe hardware before tuning

```bash
uname -srm
lscpu | grep -E 'Model name|CPU\(s\)|Thread|Core'
free -h && swapon --show && zramctl 2>/dev/null || true
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT,ROTA,SCHED
lspci | grep -iE 'vga|3d|display' 2>/dev/null || true
head -n 5 /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io 2>/dev/null || true
ai-capacity status 2>/dev/null || true
```

### 2. Shared cross-device baseline (synced via dotfiles)

- **Shell initialization (`config/shell-tools.sh`)**: `_source_cached_init` caches deterministic init output (`zoxide`, `fzf`, `direnv`, `starship`) under `${XDG_CACHE_HOME:-$HOME/.cache}/shell-init/` keyed by binary path header and `mtime`, clearing positional parameters (`shift "$#"`) before sourcing so Bash and Zsh behave identically to top-level `eval`. `mise activate` stays uncached on purpose because its output embeds a snapshot of the caller's `$PATH`. Interactive `dotsync` and `ai-health` status checks use zero-fork shell builtins.
- **Tmux (`config/tmux.conf`)**: uses synchronized updates (`*:sync`, DECSET 2026), `status-interval 15`, and `@resurrect-capture-pane-contents 'off'` to prevent periodic disk writes across pane buffers. Prune idle unattached shell sessions before saving a `tmux-resurrect` snapshot.
- **Git performance defaults** (apply per host with approval so host-specific credential helpers stay untouched):

  ```bash
  git config --global feature.manyFiles true
  git config --global fetch.prune true
  git config --global fetch.writeCommitGraph true
  git config --global diff.algorithm histogram
  git config --global merge.conflictStyle zdiff3
  git config --global rerere.enabled true
  git config --global rerere.autoupdate true
  git config --global branch.sort -committerdate
  git config --global rebase.autosquash true
  git config --global rebase.autostash true
  ```

- **Local `.bashrc` hygiene (Linux)**: raise `HISTSIZE=50000` / `HISTFILESIZE=100000`, export `LESSOPEN="| /usr/bin/lesspipe %s"` and `LESSCLOSE="/usr/bin/lesspipe %s %s"` directly instead of forking `lesspipe`, and cache `dircolors -b` into separate `dircolors.default.bash` / `dircolors.custom.bash` files under `~/.cache/shell-init/`.

### 3. Spec-adaptive matrix by device class

| Device class | Memory & ZRAM | Storage & I/O | Browser & desktop | Parallel AI budget (`ai-capacity`) |
|---|---|---|---|---|
| **Low-RAM Linux laptop (`7–10 GB`)** | `systemd-zram-generator`: `zram-size = min(ram, 8192)`, single-line `compression-algorithm = zstd`, `swap-priority = 100`; `vm.page-cluster = 0`, `vm.swappiness = 40` | NVMe: scheduler `none` + `noatime`; SATA SSD: `bfq` + `noatime` | `--disk-cache-size=268435456` (256 MiB/profile), Chrome Memory Saver ON, GNOME `enable-animations false` | 1 AI terminal, 1 heavy slot (`≤ 2.5–3.0 GB`) |
| **Mid-range Wayland Linux laptop (`15–16 GB`, NVMe)** | `zram-size = ram / 2` (~7.5–8 GB `zstd`, `swap-priority = 100`) + disk swap fallback (`prio -1`); `vm.page-cluster = 0`, `vm.swappiness = 20` | NVMe: keep scheduler `none`, mount ext4 `/` with `noatime` (`findmnt --verify` before remount), weekly `fstrim.timer` | `--disk-cache-size=536870912` (512 MiB/profile), `--media-cache-size=134217728`, Wayland + GPU rasterization + verified VA-API | 2 AI terminals, 1 heavy slot (`3.5–4.0 GB`) |
| **High-RAM headless Linux workstation (`≥ 32 GB`)** | `zram-size = ram / 4` (~8 GB `zstd`, `swap-priority = 100`); `vm.page-cluster = 0`, `vm.swappiness = 10–20` | SATA SSD (especially DRAM-less): `bfq` via udev + `noatime` + keep usage `< 75%`; cold archives on HDD | `multi-user.target`, masked sleep/suspend, Docker `"live-restore": true`; single Chrome `.deb` with `--isolated --no-usage-statistics` for automation only | 4–5 AI terminals, 2 heavy slots |
| **High-RAM Linux desktop (`≥ 64 GB`, NVMe; reference `teman`, 120.9 GB)** | `zram-size = ram / 4` (30.2 GB `zstd` on `teman`, `swap-priority = 100`); `vm.page-cluster = 0`, `vm.swappiness = 20` | ext4 `/` with `noatime`; second NVMe at `/data` with `noatime,nofail` | Ghostty with `async-backend = epoll`, Google Chrome `.deb`, `performance` power profile, sleep/suspend/hibernate masked, Docker `"live-restore": true` | Use `ai-capacity`; on `teman` it applied 8 heavy slots with a 32 GB shared cap |
| **WSL2 (Ubuntu on Windows)** | Skip Linux `zram`; cap VM RAM/CPU in Windows `%USERPROFILE%\.wslconfig` (`docs/.wslconfig.template`) | Keep all repositories and caches on native Linux `$HOME` ext4, never `/mnt/c/` | Skip Linux GNOME/Wayland/NetworkManager settings | Size inside WSL2 VM memory limit |
| **macOS (`8 GB` vs `16 GB+` Apple Silicon)** | Skip Linux ZRAM/sysctl; macOS handles compressed memory natively | APFS native; keep `shell-tools.sh`, `tmux.conf`, and Git `feature.manyFiles` synced | Ghostty uses `kqueue` + Metal automatically; omit Linux `async-backend` and VA-API flags | 1 AI terminal on `8 GB` Macs, 2 on `16 GB+` Macs |

### 4. Component rules (apply only where matching hardware exists)

- **Ghostty on Linux kernels 6.x / 7.0+**: set `async-backend = epoll` and `gtk-single-instance = true` in `~/.config/ghostty/config.ghostty` (or `config`), then validate with `ghostty +validate-config`. Ghostty's default `io_uring` backend leaves `io_cqring_wait` threads marked `in_iowait = 1`, which inflates `/proc/pressure/io` above 90% and triggers spurious `intel_pstate` iowait frequency boosts. Omit `async-backend` on macOS (`kqueue`).
- **Chrome / Chromium on Linux Wayland**: inspect `lspci` and `vainfo` first. Launch via a user wrapper `~/.local/bin/google-chrome-stable` that loads `~/.config/chrome-flags.conf` (survives APT upgrades):
  - When Intel ANV Vulkan is installed (`/usr/share/vulkan/icd.d/intel_icd.json`), export `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/intel_icd.json` to prevent Mesa Lavapipe CPU software Vulkan loads. On **Intel + NVIDIA hybrid laptops**, this also keeps daily browsing on the Intel iGPU so the discrete GPU stays suspended on battery.
  - Enable `--ozone-platform-hint=auto`, `--enable-gpu-rasterization`, `--enable-zero-copy`, `CanvasOopRasterization`, and per-profile `--disk-cache-size`. Add VA-API decode/encode feature flags only for codecs confirmed by `vainfo` (Intel Gen 11+ `iHD` covers H.264/HEVC/VP9/AV1; older Gen 7–10 GPUs lack AV1). Add `--touch-events=enabled` only on touchscreen devices.
- **Display scaling & GNOME ergonomics**: prefer **integer HiDPI scaling (`100%` or `200%`)** over fractional framebuffer scaling on integrated GPUs, and set `gsettings set org.gnome.desktop.interface enable-animations false`.
- **Power profiles & watchers (Linux laptops)**: run `balanced` on battery (retains full turbo boost on bursts while cutting steady-state draw) and `performance` on AC. In any UPower/D-Bus watcher script that syncs `powerprofilesctl`, record the applied battery state only *after* `powerprofilesctl` succeeds so early-boot D-Bus activation timeouts retry cleanly.
- **Wi-Fi latency & multi-band roaming (Linux laptops)**: disable Wi-Fi power save globally (`/etc/NetworkManager/conf.d/default-wifi-powersave-on.conf` with `wifi.powersave = 2`) and per saved profile (`802-11-wireless.powersave 2`) to eliminate 50–350 ms gateway latency spikes. On multi-band sites, assign higher `connection.autoconnect-priority` (`20`/`10`) to 5 GHz/6 GHz profiles than 2.4 GHz fallbacks (`5`), and set `connection.autoconnect no` on stale duplicate profiles without altering saved credentials or DNS.
- **Ubuntu system hygiene**: set `fs.inotify.max_user_watches = 524288`, `fs.inotify.max_user_instances = 1024`, and TCP `bbr` + `fq` (`net.ipv4.tcp_slow_start_after_idle = 0`, `net.ipv4.tcp_mtu_probing = 1`) in `/etc/sysctl.d/`; mask unused desktop indexers (`localsearch-3`, `evolution-*-factory`) and user telemetry timers (`ubuntu-insights-*.timer`), disable `apport` crash reporting on dev workstations, cap `snap set system refresh.retain=2`, and prune disabled snap revisions.

## Parallel AI terminals

For running several AI terminals across several projects on one machine (queueing heavy jobs, per-device sizing,
throwaway test databases, memory-pressure limits, and how to reproduce it on another device), see
[`parallel-ai-dev-machine.md`](parallel-ai-dev-machine.md). Sizing is device-local: run `ai-capacity measure` and
`ai-capacity apply` on each machine instead of copying another machine's numbers.

## Recovery

Do not delete runtime configuration or installer backups without inspecting them. For a bad tracked change, use Git history to identify the exact file and restore only that file. For a bad runtime link, inspect its target, preserve any regular-file content, then rerun the relevant installer or link command.

Approval is still required before destructive cleanup, system-wide package changes, production operations, or exposing credential files.
