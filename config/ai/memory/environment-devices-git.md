# Memory: Devices and Git identity

> Detailed shared reference for device-specific facts, the generated device registry, and cross-device Git identity. Verify the current machine before acting. See [environment.md](environment.md) for the compact environment index.

## User machines (multi-machine)
- Memory `~/.config/ai/` is synced via dotfiles to MULTIPLE machines — OS/toolchain facts must name the relevant machine.
- Each machine's identity + specs: the header of [environment.md](environment.md) (brief) and `devices/<hostname>.md` in dotfiles (full). Don't rewrite specs in another section.
- Toolchain differences to remember: Mac has brew; `cuan` **has NO brew** (mise/npm/pipx only). On `cuan` helix `languages.toml` is a symlink → dotfiles.
- The 9router autostart mechanism (launchd on mac vs systemd --user on linux) + its trap: see [environment-ai-runtimes.md](environment-ai-runtimes.md) "Pi, OMP, and 9Router"; service state is device-local.
- When giving OS-specific instructions (launchd vs systemd, brew vs apt, etc.), ALWAYS check the machine first (`uname -a`).

## Device registry + git credential (2026-07-13)
- **`devices/` in dotfiles = the cross-device registry.** One file per machine (`devices/<hostname>.md`): brand/model, CPU, RAM, GPU, disk, AI CLI, toolchain, and **the status of each dotfiles symlink**. Index: `devices/README.md`. Generate/refresh: `device-register` (idempotent, `--dry-run` available; called automatically by install.sh/install-macos.sh, non-fatal).
- **Specs for `cuan` (the only place in this file):** **Lenovo ThinkPad T480** (`20L6S3ED00`), i7-8650U 4c/8t, RAM **14.9 GB**, 4GB swap, NVMe 233GB, DUAL GPU Intel UHD 620 (`i915`) + NVIDIA MX150 2GB. Volatile numbers: `devices/cuan.md`.
- **Specs & Storage for `rich` (Dell OptiPlex 7050):** Intel Core i7-7700T, 32GB RAM; active `~/Projects` and AI CLI runtimes stay on the root SSD, the 1TB HDD at `/data` holds models, backups and cold archives (details: `~/.config/ai-local/device.md` on that device).
- **`dot` (Lenovo Yoga Book 9 13IRU8 / `82YQ`):** dual-screen, touch, audio, battery and workstation tuning are recorded in `docs/linux-maintenance-log.md`.
- **Cross-device workstation optimization:** use `docs/linux-dev-setup.md` ("Workstation performance and hardware-adaptive tuning") as the reference matrix when tuning any Linux, WSL2, or macOS device; always probe RAM, CPU, GPU (`vainfo`), storage bus (NVMe vs SATA), and `ai-capacity` first instead of copying another host's numbers.
- **`~/.config/mise/config.toml` is now a SYMLINK to `dotfiles/config/mise-config.toml`** → `mise use -g <tool>` is automatically recorded in dotfiles (already tested: mise writes THROUGH the symlink without breaking it). `node` is pinned in the shared config; read that file for the current version and verify globally installed AI CLIs after changing it.
- **Another device (Mac) ACTIVELY pushes to this repo.** Use `git pull --ff-only` before authorized Git work. If branches diverge, inspect and resolve explicitly; do not rebase automatically. A real conflict happened once in `install-macos.sh` (Mac added `pi-9router-restore`, linux added `device-register`) — the resolution is to MERGE, don't pick one.

## Git identity — ONE for all devices (2026-07-13)
- **Standard: `ongkipro <82156528+ongkipro@users.noreply.github.com>`** (GitHub noreply — the real email never enters commit history, but commits still count toward the profile). The ID `82156528` comes from `gh api user`, not a guess.
- Previously there were multiple identities in circulation: a machine-global private email, `install-macos.sh` hardcoding `get@ongki.pro`, the GitHub account `ongkipro`, and — the most deceptive — a repository-local override. Local config always wins over global, so that override attributed commits to the wrong identity.
- The local override in `~/dotfiles` has been REMOVED (`git config --local --unset user.name/user.email`) → it follows global. `install-macos.sh` has also been standardized.
- ⚠️ **Old commits (before 2026-07-13) still carry the old email** — not rewritten (already pushed; a rewrite = destructive).
- ⚠️ **Local overrides can appear unnoticed** (on `rich`, 2026-12-09: `~/dotfiles` and seven `~/Projects` repos had local `user.name`/`user.email` equal to the global value; source unknown). `ai-doctor` lists them (section 1); audit by hand with `git config --local --get-regexp '^user\.(name|email)$'`; unset an override only when it equals the global identity, and ask the owner about one that differs. Setting identity or global Git config needs approval (CORE System-wide gate).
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
