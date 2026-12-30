# Memory: Devices and Git identity

> Detailed shared reference for device-specific facts, the generated device registry, and cross-device Git identity. Verify the current machine before acting. See [environment.md](environment.md) for the compact environment index.

## Device registry + git credential (2026-07-13)
- **`devices/` in dotfiles = the cross-device registry.** One file per machine (`devices/<hostname>.md`): brand/model, CPU, RAM, GPU, disk, AI CLI, toolchain, and **the status of each dotfiles symlink**. Index: `devices/README.md`. Generate/refresh: `device-register` (idempotent, `--dry-run` available; called automatically by install.sh/install-macos.sh, non-fatal).
- **Cross-device workstation optimization:** use `docs/linux-dev-setup.md` ("Workstation performance and hardware-adaptive tuning") as the reference matrix when tuning any Linux, WSL2, or macOS device; always probe RAM, CPU, GPU (`vainfo`), storage bus (NVMe vs SATA), and `ai-capacity` first instead of copying another host's numbers.
- **`~/.config/mise/config.toml` is now a SYMLINK to `dotfiles/config/mise-config.toml`** → `mise use -g <tool>` is automatically recorded in dotfiles (already tested: mise writes THROUGH the symlink without breaking it). `node` is pinned in the shared config; read that file for the current version and verify globally installed AI CLIs after changing it.
- **Another device (Mac) ACTIVELY pushes to this repo.** Use `git pull --ff-only` before authorized Git work. If branches diverge, inspect and resolve explicitly; do not rebase automatically. A real conflict happened once in `install-macos.sh` (Mac added `pi-9router-restore`, linux added `device-register`) — the resolution is to MERGE, don't pick one.

## Git identity — ONE for all devices (2026-07-13)
- **Standard: `ongkipro <82156528+ongkipro@users.noreply.github.com>`** (GitHub noreply — the real email never enters commit history, but commits still count toward the profile). The ID `82156528` comes from `gh api user`, not a guess.
- **Credential helper is per host** (`credential.https://github.com.helper`), written by `gh auth setup-git`; the `gh` path in it is machine-specific (`home/gitconfig` is `merge=ours`). It was once set to the absolute path `/home/ongki/.local/bin/gh` which DOES NOT EXIST → every `git push` failed with `could not read Username`. If a push fails with that message: run `gh auth setup-git`.


---


## Lesson: Dotfiles-linked MCP servers fail when ~/dotfiles leaves main

### Symptom
Several MCP servers whose commands link into ~/dotfiles/bin fail at runtime start with spawn ENOENT

### Root cause
~/dotfiles was on a detached HEAD at an old commit (a git checkout of a stash parent), so the bin targets of ~/.local/bin links did not exist; the live runtime reads the working tree directly

### Durable invariant
The ~/dotfiles working tree serves live commands, skills and context, so it stays on main; inspect history with git show or a separate worktree, never by checking out an old commit in place

### Fix
With a clean tree and no commits on the detached HEAD, git switch main restores every link; then reconnect MCP in each runtime

### Regression check
git -C ~/dotfiles symbolic-ref --short HEAD prints main, and find ~/.local/bin -type l ! -exec test -e {} \; -print prints nothing

> Promoted from a reviewed local candidate on 2026-12-17.


---


## Lesson: Verify zram-generator syntax and probe storage/RAM before tuning any Linux host

### Symptom
On `rich`, `zram0` ran with `lzo-rle` instead of `zstd` despite `zstd` appearing in `/etc/systemd/zram-generator.conf`, and `/` on a 240GB DRAM-less SATA SSD reached 82% usage while multi-GB dirty writeback defaults and `relatime` remained active.

### Root cause
A stray newline after `compression-algorithm =` in `/etc/systemd/zram-generator.conf` caused `zram-generator` to ignore `zstd` and fall back to `lzo-rle`. Meanwhile, generic Linux defaults (`vm.page-cluster = 3`, `vm.dirty_ratio = 20`, `relatime`) did not fit that specific host (31Gi RAM + DRAM-less SATA SSD + separate HDD).

### Durable invariant
Keep every `key = value` line intact in `/etc/systemd/zram-generator.conf` and verify the live algorithm with `zramctl` after reboot/reload. Back up `/etc/*` configs and run `findmnt --verify` / `dockerd --validate` before applying changes. Never copy one machine's tuning numbers (`zram-size`, `vm.dirty_*`, `vm.swappiness`, I/O scheduler, `/data` paths) blindly to another device — always probe each device's RAM, CPU, and storage bus first per `docs/linux-dev-setup.md`.

### Fix
Example applied on `rich` (2026-12-27, device-specific values, NOT a template for other hosts): fixed `zram-generator.conf` to single-line `compression-algorithm = zstd`, set `vm.page-cluster = 0`, `vm.dirty_background_ratio = 3`, `vm.dirty_ratio = 10`, added `noatime` to `/`, capped journald (`200M`), added Docker `builder.gc` (`2GB`), set `git feature.manyFiles = true`, and moved cold data/repos to `/data` with verified symlinks (see `docs/linux-maintenance-log.md`).

### Regression check
On any Linux host after editing zram, sysctl, fstab, or Docker config: `zramctl` shows the intended algorithm; `sysctl vm.page-cluster vm.dirty_background_ratio vm.dirty_ratio` matches the host profile; `findmnt --verify` reports 0 errors; `df -h /` stays comfortably below the SSD headroom target.

> Promoted from a reviewed local candidate on 2026-12-27.
