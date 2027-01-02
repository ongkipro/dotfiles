# Linux Maintenance Log

Operational history for Linux workstation maintenance. This file records observed state, actions, verification, and intentionally deferred work. Durable lessons belong in the per-device memory where one exists (`config/ai/project-memory/linux-cuan-maintenance.md`, `config/ai/project-memory/linux-rich-maintenance.md`), and cross-device tuning rules in `docs/linux-dev-setup.md`, rather than being duplicated here. Entries are dated history: check the live machine before relying on a version, port, or deferred item.

## 2026-08-07 — `cuan` — Safe standard maintenance

### Scope

- Audit `/tmp`, user caches, APT cache, package updates, firmware, and AI terminal tools.
- Apply conservative Ubuntu updates and cache cleanup.
- Update selected developer and AI CLI tools without forcing major-version upgrades.
- Do not prune Docker data, remove packages offered by `apt autoremove`, or force Ubuntu phased updates.

### Initial state

- OS: Ubuntu 24.04.4 LTS (Noble).
- Root filesystem: 218 GB total, approximately 50 GB used, 158 GB available (24%).
- `/tmp`: 341 MB.
- `~/.cache`: 430 MB.
- `~/.npm`: 1.39 GB, including about 1.17 GB of verified npm cache content.
- `/var/cache/apt`: 293 MB.
- System journal: 165.6 MB.
- Firmware: no updates available.
- Snap packages: up to date.
- Docker storage was not audited because the current user could not access the Docker socket without elevation.

### Actions

1. Refreshed APT indexes with `sudo apt-get update`.
2. Applied the normal, non-forced upgrade path with `sudo apt-get upgrade -y`.
3. Cleaned downloaded APT archives with `sudo apt-get clean`.
4. Applied the system tmpfiles retention policy with `sudo systemd-tmpfiles --clean`; no blanket deletion of `/tmp` was performed.
5. Cleaned npm cache with `npm cache clean --force`.
6. Pruned unused pnpm store data with `pnpm store prune`.
7. Pruned unreferenced mise runtimes with `mise prune -y`.
8. Updated configured mise tools with `mise up`.
9. Selectively updated Claude Code, Pi, 9Router, and Wrangler through npm. npm itself and the standalone global `better-sqlite3` package were not major-upgraded.
10. Checked Antigravity and OMP through their native update commands; both were already current.
11. Restarted the user-level 9Router service after its package update and waited for its health endpoint.

### System package results

Thirteen packages were upgraded, including:

- Docker CE and CLI 29.7.2.
- containerd.io 2.3.3.
- Google Chrome 151.0.7922.108.
- NetworkManager 1.46.0-1ubuntu2.8.
- GNOME Control Center 46.7-0ubuntu0.24.04.5.

Eight Ubuntu updates remained deferred by the distribution's phased rollout: `alsa-ucm-conf`, the Apport packages, `libinput-bin`, `libinput10`, and the related Python packages. They were not forced.

APT reported `libfwupd2` as automatically installed and no longer required. It was intentionally retained because the selected maintenance scope excluded `apt autoremove`.

### Tool results

| Tool | Before | After |
|---|---:|---:|
| Claude Code | 2.1.223 | 2.1.224 |
| Pi | 0.84.0 | 0.84.1 |
| 9Router | 0.5.40 | 0.5.50 |
| Wrangler | 4.118.0 | 4.120.0 |
| LazyGit | 0.63.1 | 0.64.0 |
| fzf | 0.74.1 | 0.74.2 |
| Ruff | 0.16.0 | 0.16.1 |
| GitHub CLI via mise | 2.96.0 | 2.97.0 |

Already current during the check:

- OMP 17.2.10.
- Antigravity 1.1.11.
- Codex CLI 0.147.0.

The running OMP process retained its pre-update PATH. A clean interactive shell resolved `gh` through the mise shim and reported 2.97.0; non-interactive inherited shells could still resolve Ubuntu's `/usr/bin/gh` 2.45.0 until the parent terminal was restarted.

### Cleanup results

- `~/.npm`: 1.39 GB → 133 MB after the final cache cleanup.
- `~/.cache`: 430 MB → 119 MB.
- `/var/cache/apt`: 293 MB → 36 KB.
- `/tmp`: 341 MB → approximately 335 MB; active and policy-retained files were left intact.
- Root filesystem after maintenance: approximately 49 GB used and 159 GB available (24%).

`mise prune` removed two unreferenced runtimes:

- Python 3.14.6.
- PostgreSQL 16.14 client runtime.

Reinstall an explicit mise version before relying on either runtime again.

### Verification

- Docker system service: `active`.
- 9Router user service: `active`.
- 9Router `http://localhost:20128/api/health`: `{"ok":true}`.
- All configured mise tools: up to date.
- Remaining global npm updates were major-only: npm 11.16.0 → 12.0.2 and `better-sqlite3` 12.6.2 → 13.0.3; both were intentionally deferred.

### Pending

`/var/run/reboot-required.pkgs` lists `libc6`. The user chose to reboot later. Complete activation with:

```bash
sudo reboot
```

Docker images, volumes, build cache, system journals, and `libfwupd2` remain untouched.
## 2026-08-15 — `rich` / `cuan` — OMP v17.3.4 & AI Engineering Control Plane Upgrade

### Scope

- Update OMP binary to `v17.3.4` and unpack full set of 11 specialist agents (`designer`, `librarian`, `reviewer`, `scout`, `security-reviewer`, `sonic`, `task`, `architect`, `complex-developer`, `debugger`, `writer`).
- Implement deterministic engineering tools: `project-check`, `diff-risk`, `ai-policy-lint`.
- Upgrade `config/templates/TASKS.md` with rich task execution contract.
- Formalize Risk-Aware Classification Framework (R0–R4) in `config/omp/ROUTING.md`.
- Integrate Control Plane and Audit blueprints into `docs/`.
- Run full system self-tests (`ai-doctor --self-test`, `ai-policy-lint`, `project-check`, `diff-risk`, `security-check`, `git-guard.test.sh`).

### Results

- OMP updated from `17.3.0` to `17.3.4`.
- All 15 `ai-doctor --self-test` gates: **PASSED**.
- All 21 `git-guard.test.sh` unit tests: **PASSED**.
- `ai-policy-lint`: **PASSED** (0 policy/routing errors).
- All 3 new tools (`project-check`, `diff-risk`, `ai-policy-lint`) linked to `~/.local/bin/`.
- Changes committed and pushed to `main` (`ongkipro/dotfiles`).

## 2026-11-03 — `dot` & `rich` — Lenovo Yoga Book 9i (13IRU8) Ubuntu 26.04 LTS Hardware & Zero-Mosh Workstation Optimization

### Scope

- Complete hardware enablement on `dot` (Lenovo Yoga Book 9 13IRU8 / `82YQ`, Ubuntu 26.04.1 LTS, Kernel `7.0.0-42-generic`, GNOME 50 / Mutter Wayland):
  - Bowers & Wilkins quad-speaker soundbar (Realtek ALC287 + 4x TI `TAS2781` `i2c-TIAS2781:00`).
  - Dual 2.8K OLED displays (`eDP-1` Top `SDC 0x4167` physically mounted 180° `upside_down` + `eDP-2` Bottom `SDC 0x4182`), GDM 50 login orientation, backlight sync, and layout switcher.
  - Dual touchscreen and stylus (`INGENIC 17ef:6161`) independent screen mapping and top-screen 180° coordinate inversion.
  - Native kernel 7.0 + UPower Battery Conservation Mode (`Long_Life` ~80% threshold).
- De-bloat Ubuntu 26.04 LTS on `dot` for maximum available LPDDR5x RAM and zero background disk/CPU jitter.
- Configure Full-Stack AI Terminal (`ghostty`, `tmux`, `pi` 10-package lean core synced to `rich`'s 9Router gateway) and Daily Browsing (Google Chrome native Wayland + Intel Iris Xe VA-API hardware video decoding).
- Configure bidirectional, roaming-resilient pure-SSH (`dot` ↔ `rich` over Tailscale WireGuard, without Mosh) on both client (`dot`) and server (`rich`).

### Actions & Hardware Fixes

1. **GRUB, PCIe LPSS I2C Bus & Audio (`TAS2781`)**:
   - Removed legacy `acpi=noirq` from `/etc/default/grub` and `/etc/modprobe.d/snd.conf` so `intel-lpss` (`00:15.1`) and `intel-ish-ipc` (`00:12.0`) enumerate normally.
   - Purged `easyeffects` and LV2 plugins (`lsp-plugins-lv2`, `mda-lv2`, `zam-plugins`) and cleaned PipeWire/WirePlumber state.
   - Verified `/lib/firmware/ti/audio/tas2781/TIAS2781RCA2.bin.zst` (`0x5c=0x19` across all 6 blocks) and `TAS2XXX3881.bin.zst`.
   - Enabled ALSA `Speaker Force Firmware Load = on` and `Speaker Analog Volume = 100%`, persisted via `alsactl store 0` and `/etc/udev/rules.d/99-tas2781-power.rules` (`ATTR{power/control}="on"`).
2. **Dual-Screen Touchscreen & Stylus (`17ef:6161` -> `eDP-1`, `17ef:6162` -> `eDP-2`)**:
   - Installed `/usr/local/bin/yogabook-touch-bridge` and `yogabook-touch-bridge.service` (`libevdev` + `/dev/uinput`) to grab raw `17ef:6161` `Touchscreen Bottom` and `Stylus Bottom` nodes and expose them as virtual product ID `17ef:6162`.
   - Installed `/etc/udev/rules.d/99-yoga-book-9i-touch.rules`: applies `ENV{LIBINPUT_CALIBRATION_MATRIX}="-1 0 1 0 -1 1 0 0 1"` to `Touchscreen Top` and `Stylus Top` (`17ef:6161`) to cancel `eDP-1`'s 180° physical panel mounting, and sets `ENV{LIBINPUT_IGNORE_DEVICE}="1"` on raw `17ef:6161` `Bottom`, `Keyboard`, and `Emulated Touchpad` nodes.
   - Configured GNOME `dconf` peripheral mappings: `17ef:6161` -> `['SDC', '0x4167', '0x00000000', 'eDP-1']` and `17ef:6162` -> `['SDC', '0x4182', '0x00000000', 'eDP-2']`.
3. **Dual-OLED Display Orientation, Backlight & Battery Conservation**:
   - Synced `~/.config/monitors.xml` (`<rotation>upside_down</rotation>` on `eDP-1`) to `/etc/xdg/monitors.xml` and `/var/lib/gdm3/.config/monitors.xml` for GDM 50 login screen alignment.
   - Locked `org.gnome.settings-daemon.peripherals.touchscreen orientation-lock = true`.
   - Installed `~/.local/bin/yogabook-layout` (`stacked` | `side-by-side` | `status`) using `gdctl set --persistent`.
   - Enabled `charge_types = Long_Life` on `/sys/class/power_supply/BAT0/charge_types` via UPower D-Bus (`EnableChargeThreshold(true)`) and `/etc/udev/rules.d/99-yoga-book-9i-power.rules`.
4. **Zero-Bloat Memory & Kernel Tuning on `dot`**:
   - Removed `/etc/default/grub.d/kdump-tools.cfg` and purged `kdump-tools` / `kexec-tools` to reclaim **512 MB of physical RAM** previously reserved by `crashkernel`.
   - Masked user-session bloat daemons (`localsearch-3.service`, `evolution-addressbook-factory.service`, `evolution-calendar-factory.service`, `evolution-source-registry.service`, `speech-dispatcher.service`, and `org.gnome.Evolution-alarm-notify.desktop`) and disabled system `ModemManager.service`, `cups-browsed.service`, and `snap.cups`, freeing ~560 MB RAM and eliminating background Tracker3 disk indexing spikes.
   - Applied `/etc/sysctl.d/99-workstation-tuning.conf`: `fs.inotify.max_user_watches = 524288`, `fs.inotify.max_user_instances = 1024`, `vm.swappiness = 20`, `net.core.default_qdisc = fq`, `net.ipv4.tcp_congestion_control = bbr`, `net.ipv4.tcp_slow_start_after_idle = 0`, `net.ipv4.tcp_mtu_probing = 1`.
5. **Browser Wayland + VA-API & AI Terminal Integration**:
   - Configured `~/.config/chrome-flags.conf`, `~/.config/chromium-flags.conf`, and `~/.local/bin/google-chrome-stable` wrapper for native Wayland (`--ozone-platform-hint=auto`) and Intel Iris Xe VA-API hardware video decoding (`VaapiVideoDecodeLinuxGL`, `AcceleratedVideoDecodeLinuxZeroCopyGL`).
   - Configured `~/.config/ghostty/config.ghostty` with `shell-integration-features = ssh-terminfo,ssh-env` (validated with `ghostty +validate-config`) and set Ghostty as the default GNOME terminal.
   - Pointed `dot`'s `~/.pi/agent/models.json` to `rich`'s 9Router gateway over Tailscale and enabled `pi-9router-sync.timer` (16 models synced).
   - Trimmed Pi package stack to 10 core extensions (`pi-web-access`, `pi-agent-browser-native`, `pi-mcp-adapter`, `cc-safety-net`, `pi-subagents`, `pi-background-tasks`, `@narumitw/pi-worktree`, `pi-lens`, `pi-context-view`, `pi-psql`), removing 449 redundant npm dependencies.
6. **Pure-SSH Roaming Architecture (`dot` ↔ `rich` over Tailscale, Zero Mosh)**:
   - Configured `~/.ssh/config` on `dot` and `/etc/ssh/sshd_config.d/99-ai-perf.conf` + `/etc/sysctl.d/99-ssh-ai-roaming.conf` on `rich` with `TCPKeepAlive no`, `ClientAliveInterval 15` / `ServerAliveInterval 15`, `ClientAliveCountMax 20` / `ServerAliveCountMax 20` (5-minute Wi-Fi/hotspot transition tolerance over Tailscale), `UseDNS no`, `IPQoS ef af21`, `ControlMaster auto` (`ControlPersist 4h`), `net.ipv4.tcp_slow_start_after_idle = 0`, and `net.ipv4.tcp_mtu_probing = 1`.
   - Installed `~/.local/bin/rich` on `dot` with automatic stale `ControlMaster` socket recovery (`ensure_healthy_socket`), persistent remote `tmux` session attachment (`rich`, `rich 1..7`, `rich ls`), port forwarding (`rich tunnel`), and resilient `sshfs` mounting (`rich mount`).
   - Consolidated idempotent hardware/system script at `~/Documents/work/notes/yoga-book-9i-ubuntu26-setup.sh`.

### Verification

- `org.gnome.Mutter.InputMapping.GetDeviceMapping`: `17ef:6161` Top Touch & Stylus -> `((0, 0, 1440, 900),)` (`eDP-1`); `17ef:6162` Bottom Touch & Stylus -> `((1440, 0, 1440, 900),)` (`eDP-2`).
- `systemctl --failed` and `systemctl --user --failed` on both `dot` and `rich`: `0 failed units`.
- Multiplexed `ssh rich` roundtrip latency on `dot`: `19ms`; bidirectional `dot` ↔ `rich` SSH verified.
- `ai-policy-lint` and `system-map --check`: **PASSED**.

## 2026-11-03 — `rich` — Headless dev server conversion

### Scope

- Turn `rich` from an unused GNOME desktop into a headless dev/AI-terminal server reached over SSH and Tailscale.
- Keep one browser for MCP and Playwright; remove unused daemons, snaps and caches without touching project data.

### Initial state

- Boot target `graphical.target`; gdm showed a login screen nobody used. All sessions arrived over SSH/Tailscale into tmux.
- Google Chrome was missing, so `chrome-devtools` MCP (`/usr/bin/google-chrome`) and Playwright MCP (`--browser chrome`) were broken.
- Root filesystem 59 GB free (72%); about 2.9 GB RAM free. One stale `tsserver` held 3.9 GB.

### Actions

1. Installed Google Chrome `.deb` (156) as the single system browser.
2. Marked network, SSH, Tailscale, Docker, fonts and other essentials manual, simulated every purge, then purged GNOME/gdm/xorg/cups/avahi/fwupd, snapd with all snaps, pipewire/wireplumber, xdg portals, gvfs, udisks2, upower, accountsservice, rtkit, packagekit and mosh. Kept `gnome-keyring`, `poppler-utils`, `ghostscript`, `p11-kit`.
3. Set `multi-user.target`; masked sleep/suspend/hibernate, `wpa_supplicant` (no Wi-Fi hardware) and `motd-news`.
4. Pruned the Docker build cache, npm cache and pnpm store; removed `~/snap` and residual configs of old kernels. Kept `chromium-1228` (seven projects pin Playwright 1.61.1), tagged Docker images and all volumes.
5. Rebound kliniknuma Postgres to `127.0.0.1:55435` (it was open to the LAN). Its port comes from `POSTGRES_PORT` in the shell, not `.env`: run `POSTGRES_PORT=55435 docker compose up -d`.
6. Pointed live 99ribu docs (README, OBSERVABILITY, TASKS) at `/usr/bin/google-chrome`.
7. Added `xterm-ghostty:RGB` to tmux terminal features.

### Verification

- `playwright screenshot --channel chrome` rendered CJK and emoji; 99ribu `npm run test:prototype` passed 36/36 with Google Chrome.
- After the purge: `ssh`, `tailscaled`, `docker`, `NetworkManager`, `unattended-upgrades` enabled and active; zero failed units; only port 22 listens on all interfaces.
- Result: 81 GB free (62%), about 8 GB RAM free.
- `tailscale netcheck`: UPnP mapping works, but the router WAN address is private (ISP CGNAT), so off-LAN peers still relay via DERP Singapore.

### Deferred

- Router IPv6 or an ISP public IP for direct off-LAN Tailscale paths.
- Client-side `~/.ssh/config` and Ghostty `ssh-terminfo` on each controlling device (see `config/ai/project-memory/linux-rich-maintenance.md`).

## 2026-11-05 — `rich` — Multi-AI isolation, Postgres vault and SSH client alignment

### Scope

- Stop parallel AI sessions (claude, pi, codex, omp, agy) from colliding on one checkout, one database, one Chrome profile or one host port.
- Back up every running project Postgres to the 1 TB HDD with verification.
- Correct the documented `Host rich` client snippet.

### Initial state

- Six tmux sessions ran AI CLIs at once, one per project checkout.
- Postgres containers: tokophi on `0.0.0.0:5433` (LAN/Tailnet, default dev credentials); clinic-dashboard on `127.0.0.1:5432` (+5433 backup profile); geraicuan's default `55433` blocked by geraiexpress PostgREST; bukalaris ~1.6 GiB RAM with 122 leftover test databases; no project had a `mem_limit`. Only 99ribu used a per-worktree Unix socket.
- geraiexpress isolated tests created a Docker bridge per run, so `tailscaled` logged `LinkChange: major, rebinding`; killed runs left `gxdb-audit-<pid>-*` orphans.
- The documented `Host rich` snippet used `RequestTTY yes` + `RemoteCommand tmux new -A -s main`, which breaks `scp`, `sshfs`, `rsync` and non-interactive `ssh rich <cmd>`.

### Actions

1. Created the vault `/data/backups/{postgres,worktrees,registry}` (0700) and the port registry `/data/backups/registry/project-ports.tsv` (Unix-socket tier, `127.0.0.1` 10-port blocks in `55100-55999`, `5432`/`5433` reserved vacant).
2. Installed device-local `~/.local/bin/rich-db` (status, verified backup, port registry, socket compose template, worktree archive, orphan reaper) with user timers `rich-db-backup.timer` (03:15/15:15 WIB, Persistent) and `rich-db-reap.timer` (15 min).
3. Installed `~/.local/bin/rich-session` (agent radar, free terminal, `rich work <slug> [task]` worktrees under `~/Projects/.worktrees/<slug>/<task>`) and `~/.config/ai-local/rich-shell-guard.sh` (per-session `AI_FOCUS_SESSION`, prompt before a second AI in one checkout).
4. `chrome-devtools` MCP for Claude now runs `--isolated --no-usage-statistics`.
5. Review fixes applied the same day (originals kept in `/data/backups/registry/tool-backups-20261105T153829/`):
   - `rich-db`: the reaper treated any process whose cmdline contained `node` as the live owner, so a reused PID kept orphans and an unrelated runner could be mistaken; owner must now be `test-backend-isolated`. Networks need the same minimum age as containers before removal, read from `docker network inspect` JSON; an unknown or unparsable creation time keeps the network. Worktree containers (`.worktrees/<slug>/<task>`, `<slug>-wt/<task>`) now back up under their project instead of a folder named after the task, each in its own `<worktree>~<hash>/` subfolder so equal DB names cannot overwrite each other; the primary checkout keeps the project folder. A failed roles snapshot or database listing is counted as a failure instead of being skipped or crashing the whole run. Dump names keep a hash suffix when sanitizing changes a DB name, so two databases cannot share a retention group. `ports --allocate` is locked, idempotent and bounded to `55990`. SHA-256 is streamed.
   - `rich-session`: a symlinked `.worktrees/<slug>/<task>` can no longer place a worktree outside the root; conflicts count AI panes in subfolders and in detached sessions; long session names get a hash suffix instead of colliding on truncation.
   - `rich-shell-guard.sh`: other windows of the same tmux session now count as a conflict (compares pane IDs, not session names).
6. Corrected `Host rich` in `config/ai/project-memory/linux-rich-maintenance.md`: `TCPKeepAlive no`, `ServerAliveInterval 15`, `ServerAliveCountMax 20`, `ControlMaster auto`; no `RemoteCommand`/`RequestTTY`. Bulk/tunnel connections need `-S none`; `ControlMaster=no` alone reuses an existing master.

### Verification

- After the fixes: `rich-db self-test` 35 assertions (worktree subfolders, PID reuse, Docker timestamps incl. offsets, recent/old network creation and fail-closed inspect failure, invalid JSON, unparsable, zero and null creation times, bounded locked allocation) and `rich-session self-test` 13 assertions pass; guard prompt shown and declined in a pty against a fake tmux pane list; `rich-db status` and a reaper dry run on the live fleet; all five running containers still map to their existing project folder.
- Before the fixes (timer run 15:19 WIB): 39 verified dumps, 0 failures, roles snapshots present, 78 `.sha256` files. That run predates the worktree subfolder change; no worktree container was running.
- `rich-session resolve-work` reports the live conflict on an occupied checkout and rejects `../x` and `bad/task`.
- `ai-mcp-sync --check`, `ai-policy-lint`, `system-map --check`: see the delivery run for TASK-190.

### Deferred

- Per-repo compose migrations (tokophi `0.0.0.0:5433` → `127.0.0.1:55131`, clinic-dashboard `5432/5433` → `55141/55143`, geraicuan `55433` → `55151`, kliniknuma, bukalaris `mem_limit` and test-DB cleanup, geraiexpress shared-netns tests) wait until each project's agent is idle; queue in the blueprint.
- tokophi remains reachable on `0.0.0.0:5433` until that migration.

## 2026-11-06 to 2026-11-07 — `rich` — Machine tidy, parallel AI limits, an orphaned build, data routing

### Scope

- Make `rich` (4 cores, 31 GB, SATA SSD without DRAM) comfortable for several AI terminals and projects at once, and safe to resume after a forced close.
- Record what was measured, what was changed, and what is still open. Ownership of the rules is in `docs/parallel-ai-dev-machine.md` and the device-local `device.md`; this entry is the dated evidence.

### Initial state

- SSD at 83% used; load 5 to 7 with no heavy job queued; test and build jobs from several terminals overlapped.
- 51 stale per-test PostgreSQL databases, 26 per-task Docker images and a large Docker build cache on the SSD.
- Observed: a process `npm prune --omit=dev` (its parent was a `sh -c 'npm run build && npm prune --omit=dev && rm -rf .next/cache'` shell whose own parent PID was 1) had been running for 1 day 9 hours. `ps` reported 421% CPU, which is cumulative CPU time divided by elapsed time (a lifetime average of about 4.2 cores); a 3-second sample taken later read about 1.5 cores. Its cgroup was a Docker container scope, not `ai-heavy.slice`, and `heavy-run --status` showed both slots free, so `heavy-run` was not accounting for it.
- Inferred, not observed: the parent command line, the start time (2026-11-06 03:04) and a `dockerd` restart at 03:12 in the journal fit a Docker image build whose client died with the daemon. No build log was kept, so this cause is a reconstruction.
- `tokophi-db` was published on `0.0.0.0:5433` (all interfaces).

### Actions

1. Froze the working state before changes (`dev-freeze`: 66 repositories, 4 GB, plus restart notes) and dumped the 51 test databases before dropping them. SSD went from 83% to 61-63%.
2. Added the queue and caps (`heavy-run`: pool slots, named locks, `ai-heavy.slice`), throwaway databases (`ai-testdb`, tmpfs), the freeze tool (`dev-freeze`) and per-device sizing (`ai-capacity`: 4 terminals comfortable, 5 maximum, 2 heavy slots, 3 children per run on this device). Commits `7957e73` and `6e38288`.
3. Owner-run, with sudo: zram swap and the `bfq` scheduler for the SATA SSD (`/etc/udev/rules.d/60-io-scheduler.rules`); apt upgrades (Docker, Tailscale, Chrome).
4. The orphaned `npm prune` and its parent were stopped by the owner with sudo, by exact PID; the process was gone at the next check. The 1-minute load average, 7.3 at the last check with the process present (5-minute value 6.8), read 4.9 at the first check after it was stopped (the 1-minute figure lags) and between 0.6 and 2.5 at later separate checks.
5. Took a full `pg_dumpall` of `tokophi-db` first, then bound it to `127.0.0.1:5433` through its compose file. Afterwards a live check found the container healthy on the same volume with 18 non-template databases and 85 tables in `public`; no matching count was taken before the change (the dump holds 1,499 `CREATE TABLE` statements across all schemas, which is not a comparable figure). The compose change is left uncommitted in that project for its own agent.
6. Port audit (read only, local view: `ss`, `tailscale serve status`, `sshd -T`; no external scan was run, so reachability from outside was not tested). Non-loopback listeners were SSH on all interfaces (port 22) and services bound to the Tailscale address; Tailscale Serve entries are marked "tailnet only" and no Funnel is configured. `sshd -T` reported `passwordauthentication no`, `permitrootlogin no`, `pubkeyauthentication yes`. `ufw` and `fail2ban` are inactive. Loopback listeners (for example the PostgreSQL containers) were not part of the non-loopback list.
7. Added `ai-capacity status` advice for long-running CPU users outside `heavy-run` (advice only; it cannot tell an orphan from a legitimate long build). Device-local `rich-archive` (dry run by default; copy, size check, then delete) moves cold session transcripts to `/data`. Data routing rule recorded in the device-local `device.md`: hot work on the SSD, cold copies on `/data`, one direction.

### Verification

- Load before and after step 4, `heavy-run --status` (both slots free) and `ai-capacity status` were read live (1-minute load average 7.3 before, with the 5-minute value 6.8 from the same reading; 4.9 right after the process was stopped, and 1.5, 2.0, 0.6 and 2.5 at separate later checks, listed without a time order). `dotuiux-test` timed out once while the process was running and passed inside the full self-test after it was gone. That is consistent with load-related timing pressure; the cause of the timeout was not isolated.
- CI: `6e2cf00` green on both jobs; the two commits before it were red on `ai-memory-route-test` (a memory file over the 12,000-byte router budget).
- `rich-archive --days 14` dry run: 747 files, 9.90 GB movable; not applied.

### Deferred

- `/etc/systemd/zram-generator.conf` has `compression-algorithm =` with `zstd` on the next line, so the active algorithm is `lzo-rle`, not `zstd`. Optional fix, needs sudo.
- Backups are written to `/data` on the same machine only. An off-machine destination is not chosen.
- The dangling Docker volumes hold development PostgreSQL data and were not deleted; their count went from 42 to 47 between 2026-11-06 and 2026-11-07 and the cause was not investigated.
- `rich-archive --apply` and the Gemini transcripts (3.7 GB older than 14 days, report only) await the owner.
- tokophi is only partly migrated: its database is now bound to loopback, but the compose change is uncommitted in that project (its own agent has to take it into a PR), and the move from port `5433` to its registry block is still open, so the rule that `5433` stays vacant is not met yet.
- Not measured: four heavy terminals working at once after these changes.

## 2026-11-23 — `rich` — Docker `live-restore` enabled

### Scope

- Enable `live-restore` so a dockerd restart or crash no longer stops the development databases. The docker-ce 29.9.3 → 29.10.0 upgrade is not part of this entry and stays deferred.

### Initial state

- Docker 29.9.3, containerd 2.4.2, Swarm inactive, cgroup v2 with the systemd driver; `LiveRestoreEnabled=false`.
- 7 running containers (all `RestartCount` 0); 8 `docker-proxy` processes, children of dockerd, all bound to `127.0.0.1`.
- The previous three boots have no clean-shutdown marker in the journal, and `gxdb-postgres-1` and `tokophi-db` logged "not properly shut down; automatic recovery" after each one.

### Actions

1. Backed up `/etc/docker/daemon.json` to `~/.config/ai-local/backups/daemon.json.20261123T031816.pre-live-restore.bak`.
2. Added `"live-restore": true` (the other keys are unchanged) and validated the new file with `dockerd --validate`. Installed it atomically, `root:root 0644`.
3. `sudo systemctl reload docker` (SIGHUP; moby's `reloadLiveRestore` applies the key without a restart).

### Verification

- The journal shows "Reloaded configuration"; dockerd MainPID stayed 980 with `NRestarts=0`; `docker info` reports `LiveRestoreEnabled=true`.
- Before and after snapshots of every container (PID, `StartedAt`, `RestartCount`) and of the 8 loopback listeners are identical. `pg_isready` passes on all 5 Postgres containers.
- Throwaway `postgres:16` probe, run with a writer mid-transaction and an idle client: SIGTERM sent to every process in its scope at once (what systemd does at shutdown) gave a clean shutdown in 1.2 s, and the next start logged "database system was shut down at". The probe was removed and left no volume.

### Deferred and limits

- Docker supports live-restore only across patch releases (`YY.MM.x`). 29.9 → 29.10 is a minor upgrade and still needs a quiet window, `rich-db backup` and an explicit container check.
- Inferred from moby source, not exercised: `docker-proxy` gets `Pdeathsig: SIGTERM`, so the loopback ports are unreachable while dockerd is down, even though the containers keep running. No health checks, log draining or restart policies run during that time.
- `clinic-dashboard-postgres-1` keeps `restart: no`; it does not come back after a reboot until someone starts it.
- Rollback: copy the backup back over `/etc/docker/daemon.json` and run `sudo systemctl reload docker`.

## 2026-11-23 — `rich` — Docker Engine 29.9.3 → 29.10.0 with live-restore

### Quiet window (checked 10:00–10:05 WIB)

- `heavy-run`: 0 of 2 slots busy. No test runner, `docker compose`, or `ai-testdb` job was running.
- Postgres: no client connections except PostgREST on gxdb. Over 45 s the transaction counters moved only 2–48, which is health checks. `clinic_dashboard` moved 18 in 30 s, with no client backend.
- Two clinic-dashboard agent panes were still working on documentation and ledger steps, with no process holding the database.
- `rich-db backup`: 17 verified dumps, 0 failures. This includes `t107dev` from the tmpfs `ai-testdb-pg16`.

### Action

- `apt-get install --only-upgrade` of six packages:

  | Package | From | To |
  |---|---|---|
  | `docker-ce`, `docker-ce-cli`, `docker-ce-rootless-extras` | 29.9.3 | 29.10.0 |
  | `containerd.io` | 2.4.2-3 | 2.4.2-4 |
  | `docker-buildx-plugin` | 0.38.1 | 0.39.1 |
  | `docker-compose-plugin` | 5.7.0 | 5.8.0 |

- `daemon.json` was kept (`--force-confold`).
- The postinst restarted containerd, then dockerd. The daemon was back within 3 s (10:06:05 to 10:06:08).

### Verification

- `docker version` reports 29.10.0 (API 1.57). `LiveRestoreEnabled=true`, with no daemon warnings.
- All 10 containers have the same PID, `StartedAt`, and `RestartCount` as before. The `restart: no` container `clinic-dashboard-postgres-1` stayed up as well.
  - This exceeds Docker's documented support: live-restore is promised only across patch upgrades, yet it held across this minor one.
  - Treat that as one observation, not a guarantee.
- The new dockerd re-adopted all 8 `docker-proxy` processes. Every published port accepted TCP, PostgREST and Mailpit answered 200, health checks returned to healthy, and `t107dev` still has 280 tables.
- On restore, dockerd warned about two sandbox IDs that no current container uses (stale). `packagekit.service is masked` in the apt log is expected on this headless host.
- A new container ran. The `busybox` image pulled for that check was removed afterwards.

### Rollback

- `apt-get install docker-ce=5:29.9.3-1~ubuntu.24.04~noble`, plus the matching `docker-ce-cli`, `docker-ce-rootless-extras` and `containerd.io=2.4.2-3~ubuntu.24.04~noble`. The 29.9.3 packages are still in the apt repository.

## 2026-12-05 — `dot` + `rich` — Café network tuning and `rich` orphan cleanup

### Scope

- Check and tune the Haya Espresso café ONT for Wi-Fi throughput, diagnose slow `ssh rich` from `dot`, and close unused processes on `rich` while keeping every tmux terminal and its agents running.
- Do not change any Wi-Fi or modem login password (user constraint).

### Observed state

- Café ONT: Huawei EG8041V5 (Biznet, config mode `BIZNETEBG2`, firmware V5R023C00S298), registration O5, RX optical −20.76 dBm. WAN `1_INTERNET_R_VID_323` is IPv4 only on CGNAT (`10.108.x.x`); plan 300 Mbps.
- The local web account is the restricted end-user account. Per-SSID rate limits (`X_HW_AttachConf` up/down) exist in the data model but are UI-gated to `TELECOM2`; a forced submit was rejected (values stayed 0, session logged out). No QoS/bandwidth page is exposed. The ISP technician will not hand over the admin account.
- `rich` is **not** on the café LAN: its gateway (`80:54:d9:77:ee:32`, public 118.99.113.0) is a different Biznet router at home that reuses `192.168.18.0/24`. Both ends report `MappingVariesByDestIP: true` and no IPv6, so `dot` ↔ `rich` always relays via DERP `sin` (~62–64 ms baseline).
- `dot` Wi-Fi power save was **on** for `Haya Espresso 5G` (profile had reverted to `default`), adding spikes up to ~350 ms on the hop to the gateway. Remaining spikes (130–600 ms to 1.1.1.1) come from café congestion at busy hours; `rich`'s own uplink stayed flat at ~17 ms.
- `rich`: RAM 22/31 GB and swap 14.97/15.8 GB used; 61 orphaned (`PPID=1`) `next-server` processes from clinic-dashboard test runs (15 h–1.6 d old, several with deleted cwd), an idle orphaned pi `agent-browser` Chrome (2.5 d), an orphaned `codex app-server` daemon (3.9 d) and an orphaned `mcp-remote`.

### Action

- ONT Wi-Fi: 2.4 GHz channel width Auto 20/40 → 20 MHz (channel 1 kept); all three SSIDs (`Haya Espresso Bar`, `Haya Espresso 5G`, `Development`) WPA/WPA2 + TKIP(&AES) → WPA2-PSK + AES, passphrases unchanged. 5 GHz channel 153 / 80 MHz kept. UPnP disabled (user did it in the UI).
- `dot`: `nmcli con modify "Haya Espresso 5G" 802-11-wireless.powersave 2`.
- `rich`: `tmux kill-session -t terminal-6` (empty bash); TERM then KILL for the orphans above (only orphan `next-server` older than 1 h). Left alone: the live Playwright test Chrome, MCP servers and tsservers owned by running agents.

### Verification

- `dot` reconnected to `Haya Espresso Bar` (130 Mbit/s link) and `Haya Espresso 5G` with the saved passphrases; modem config readback shows `11i` + AES on all SSIDs; `tailscale netcheck` shows empty `PortMapping` after UPnP off.
- Power save off: gateway RTT avg 14.8 → 9.8 ms, max 348 → 144 ms (60 samples each); DERP baseline to `rich` unchanged at 62–64 ms.
- `rich` after cleanup: RAM used 22.0 → 18.0 GB, swap 14.97 → 8.54 GB, orphan `next-server` 0, terminals 1–5 still attached; fresh `ssh -o ControlPath=none rich` succeeds.

### Deferred

- Guest rate limits, SQM and `Development` priority need an own router behind the ONT (DMZ to it; Epuser can set DMZ). Shortlisted MikroTik hAP ax³ (preferred) or hAP ax²; not bought yet.
- Faster `ssh rich` off-LAN needs a Tailscale peer relay on a public VPS (Biznet Gio candidate) or IPv6/public IP; user declined for now.
- clinic-dashboard test runs leak `next-server` processes; root cause not investigated.
- Stale NetworkManager profile `haya espresso bar 5G` still has power save `default` and auto DNS.

## 2026-12-21 — `dot` — Daily workstation speed, ZRAM, shell-init cache, and cross-device reference

### Scope

- Audit and optimize Linux workstation responsiveness, memory headroom, network latency, and battery efficiency on `dot` (Ubuntu 26.04.1 LTS, kernel `7.0.0-48-generic`, 15.3 GB RAM, NVMe, dual 2.8K OLED at `2.0x` integer scale) while preserving all existing dual-screen, touch, audio, and battery conservation hardware fixes.
- Promote reusable cross-device shell/tmux/Git improvements and a hardware-adaptive optimization reference into tracked dotfiles.

### Initial state

- `/proc/pressure/io` stayed pinned at `full ≈ 95%` and `/proc/stat` recorded ~58% fake CPU `iowait` with zero NVMe inflight I/O, isolated to 14 Ghostty `libxev` `io_uring` (`io_cqring_wait`) threads.
- Global NetworkManager config still set `wifi.powersave = 3`, re-enabling Wi-Fi power save on newly joined SSIDs; multi-band profiles shared equal `autoconnect-priority = 0` and a stale duplicate profile still had `autoconnect = yes`.
- No ZRAM swap configured (only a 4 GB disk swapfile on NVMe); root `/` ext4 mounted with `relatime`; 8 disabled snap revisions (`2.2 GB` total snap store); 451 MB journal logs; `apport` and `ubuntu-insights` timers active.
- `~/.cache/google-chrome` grew to 13 GB across 22 profiles with no per-profile cache cap; `~/.cache/mise` held 1.6 GB of installer archives; 39 idle unattached `tmux` sessions (59 idle bash panes) were auto-restored and dumped every 15 minutes.
- Power profile remained stuck on `performance` while on battery (`13.05 W` discharge) because the user-level display/power watcher latched `_last_on_battery` before a 2 s early-boot `powerprofilesctl get` D-Bus activation timeout.

### Actions

1. **Terminal & shell**: added `async-backend = epoll` and `gtk-single-instance = true` to `~/.config/ghostty/config.ghostty`; cached deterministic init scripts (`zoxide`, `fzf`, `direnv`, `starship`) keyed by binary path + `mtime` with positional-arg clearing (`shift "$#"`) and replaced `grep`/`cat`/`cut` startup forks with shell builtins in `config/shell-tools.sh` (keeping `mise activate` live because it snapshots `$PATH`); added `_source_cached_init` regression coverage to `bin/shell-wrapper-test`; eliminated `lesspipe` fork, split cached `dircolors` (`default` vs `custom`), and raised history limits (`50000`/`100000`) in `~/.bashrc`.
2. **Tmux & Git**: disabled `@resurrect-capture-pane-contents` in `config/tmux.conf`, closed the 39 verified idle unattached sessions (keeping the active attached session intact), and refreshed the `tmux-resurrect` snapshot; enabled `feature.manyFiles = true` and modern diff/merge/commit-graph defaults in `~/.gitconfig` (and `feature.manyFiles` in `home/gitconfig`).
3. **Browser & caches**: added `--enable-gpu-rasterization`, `--enable-zero-copy`, `--disk-cache-size=536870912`, `--media-cache-size=134217728`, and `CanvasOopRasterization` to `~/.config/chrome-flags.conf` and `~/.config/chromium-flags.conf`; cleared `~/.cache/google-chrome` (leaving `~/.config/google-chrome` untouched) and ran `mise cache clear`.
4. **Desktop, power & Wi-Fi**: disabled GNOME animations (`enable-animations false`), masked user `ubuntu-insights-*.timer`, fixed the early-boot latch bug in `~/.local/bin/yogabook-display-guard` (5 s timeout, update `_last_on_battery` only after `powerprofilesctl` succeeds), disabled Wi-Fi power save across all saved profiles, set higher `autoconnect-priority` on 5 GHz profiles over 2.4 GHz fallbacks, and disabled `autoconnect` on the stale duplicate profile without changing credentials or DNS.
5. **Owner-run root script**: set `/etc/NetworkManager/conf.d/default-wifi-powersave-on.conf` to `wifi.powersave = 2`, installed `systemd-zram-generator` with single-line `compression-algorithm = zstd` (`7.7 GB`, priority `100`) and `vm.page-cluster = 0`, added `noatime` to `/` in `/etc/fstab` (backed up and verified via `findmnt --verify` before remount), set `snap refresh.retain=2` and removed all 8 disabled snap revisions, vacuumed systemd journals to ~112 MB, and disabled `apport` units.
6. **Cross-device reference**: documented the spec-adaptive tuning matrix in `docs/linux-dev-setup.md` and linked it from `config/ai/memory/environment-devices-git.md`.

### Verification

- Live system: `wlp0s20f3` reports `Power save: off`; `zramctl` shows `/dev/zram0` `zstd` `7.7G` at priority `100`; `findmnt /` shows `rw,noatime`; loop mounts dropped from 25 to 16; `systemctl --failed` and `systemctl --user --failed` both report `0`.
- Reclaimed ~14.6 GB cache (`~/.cache/google-chrome` `13G` → `4.0K`, `~/.cache/mise` `1.6G` → cleared); active tmux footprint dropped from 40 sessions / 61 panes to 1 active session / 2 panes; steady-state battery discharge dropped from `13.05 W` to `7.65 W` (`balanced` profile).
- Apples-to-apples `shell-tools.sh` startup on `balanced`: interactive `131.1 ms` → `99.7 ms` (-24%), non-interactive `86.0 ms` → `56.2 ms` (-35%).
- `ghostty +validate-config`, `shell-wrapper-test`, `dotsync-test`, `codemap --check`, `ai-policy-lint`, `security-check`, and `ai-doctor`: all pass.
- Pending manual restart: long-running Ghostty and Chrome instances from initial boot remain open; `async-backend = epoll` (PSI I/O drop) and the new Chrome GPU/cache flags take effect on their next restart.

## 2026-12-22 — `rich` — AI CLI, dev tool, and security update pass

### Scope

- Sync dotfiles, update AI CLIs, Pi extensions, 9Router, dev tools, and Ubuntu packages; no forced major upgrades.

### Actions

1. Fast-forwarded dotfiles `c6e721a3` → `50c39731` (clean tree, ahead/behind 0/0).
2. Native update checks: Claude Code 2.1.353, Codex 0.179.0, agy 1.6.1, OMP 19.8.6, Devin 3000.17.27, Pi 1.10.0, 9Router 0.6.3 were already current (9Router service not restarted).
3. `pi-update-safe --extensions`: `@narumitw/pi-plan-mode` 0.67.1 → 0.68.0; the other 13 packages were current.
4. npm global patch updates: `wrangler` 4.176.0 → 4.176.1, `@shopify/cli` 5.2.8 → 5.2.9. npm 12 skipped the `esbuild`/`workerd` postinstall scripts; the `workerd` binary still runs (2026-12-17), so `allow-scripts` was left unchanged.
5. `mise up starship` 1.28.0 → 1.28.1; `pipx upgrade-all`: `rembg` 2.0.91 → 2.0.94.
6. `sudo apt-get update` + `upgrade -y` (no `autoremove`): 7 security packages (`jq`, `libjq1` 1.7.1-3ubuntu0.24.04.4; `krb5-locales`, `libkrb5-3`, `libgssapi-krb5-2`, `libk5crypto3`, `libkrb5support0` 1.20.1-6ubuntu2.13), 0 removed, no reboot required. The `packagekit.service is masked` message is expected on this host.
7. Evaluated `arbitre 3.1.0` ad-hoc: retained `actionlint 1.7.12` as canonical gate alongside pinned `zizmor 1.33.1` and `act 0.2.99` (matching CI SHA-256 pin), applied the 3 workflow hygiene fixes it surfaced (`concurrency` in `.github/workflows/core-runtime.yml`; `push.branches: [main]` + `timeout-minutes: 15` in `.github/workflows/development-spec-suite.yml`), and uninstalled temporary `arbitre@3.1.0`.

### Verification

- `ai-doctor`: SEHAT; `ai-memory-link --check`: rendered context matches sources; `dotsync status`: `main...origin/main` in sync.
- Workflow hardening gates: `actionlint`, `zizmor .github/workflows`, `arbitre 3.1.0`, `bin/ai-policy-lint`, `bin/ai-policy-lint-test`, and `skills/local/development-spec-suite/scripts/test-suite.py` (37 tests) all exited `0`.

### Deferred on purpose

- Major jumps: Node 24.22.3 → 26.x and TypeScript 6.0.3 → 7.1.2.
- Playwright browsers `chromium-1243/1248/1259` stay: they match project-pinned Playwright 1.61/1.64/1.65; the global 1.66.1 needs revision 1260, which is not installed and not needed.
- `chromium_headless_shell-1255` has no matching `chromium-1255`; not proven orphaned, left in place.
- Docker (~2.98 GB reclaimable images, ~2.7 GB reclaimable volumes) not pruned: volumes may hold local database data.
- `actionlint` (mise warns it is deprecated in favour of `arbitre`): kept pinned at 1.7.12 because `bin/ai-policy-lint` calls `actionlint` by name and the pin keeps results reproducible across devices and CI. Replacing it is a cross-device decision.

## 2026-12-22 — `dot` — AI CLI and dev tool update pass

- Native update checks: Claude Code 2.1.355, Codex 0.179.0, agy 1.6.2, OMP 19.8.9, Devin 3000.18.2, Pi 1.11.0 (and Pi packages) were already current.
- npm global: `@astrojs/language-server` 2.17.4 → 2.17.5, `@shopify/cli` 5.2.8 → 5.2.9, `vercel` 69.6.1 → 69.7.0, `wrangler` 4.176.0 → 4.176.2. npm skipped `esbuild`/`workerd` postinstall scripts; `workerd` still runs, `allow-scripts` unchanged.
- `pipx upgrade-all`: `gdown` 6.5.2 → 7.0.1 (major), `yt-dlp` 2026.12.06 → 2026.12.12.
- Deferred: `npm` 12, TypeScript 7, and all APT upgrades (sudo not run).
- Verification: `ai-doctor` OK with one note (1 lesson candidate awaiting review).

## 2026-12-23 — `teman` — First-time desktop setup, performance tuning, and remote access

### Scope

- Bring the new `teman` desktop (Ryzen 9 9950X, 120.9 GB RAM, RTX 5080, Ubuntu 26.04.1) to a usable AI development state, controlled from `dot`. Work ran 2026-12-22 to 2026-12-23.

### Actions

1. Remote access: Tailscale SSH accepts user `pc` only (`ongki` is refused by the tailnet policy). Added `bin/teman` (tmux sessions, reconnect, `tunnel`). Disabled Tailscale key expiry for this machine.
2. Terminal and browser: installed Ghostty 1.3.0 (APT) and made it the default through `xdg-terminals.list`, GNOME, and `x-terminal-emulator`; its package does not register that alternative, so it was added by hand. Removed Firefox (snap and APT stub). Installed Google Chrome 159 from the official `.deb`, plus `btop`, `duf`, and `7zip`.
3. Ghostty config: `async-backend = epoll`, `gtk-single-instance = true`, `shell-integration-features = ssh-terminfo,ssh-env`.
4. Performance: power profile `power-saver` → `performance`; `/etc/sysctl.d/99-workstation-tuning.conf` with the shared baseline (`inotify` 524288/1024, `vm.swappiness = 20`, `bbr` + `fq`, no slow start after idle, MTU probing).
5. AI runtime: `ai-capacity apply` (8 heavy slots, 32 GB shared cap); Claude `permissions.deny` for `.env`, `.dev.vars`, `~/.ssh`, and `~/.aws`; Codex `omit_skill_descriptions = false`; signed in to agy 1.6.2 (Google AI Ultra).
6. Storage (set up by the owner): second NVMe mounted at `/data` (ext4, `noatime,nofail`) with `ai/` and `projects-backup/`.
7. Root tuning, applied by the owner with a one-time script (kept on the machine in `~/Documents/teman-setup/`, with undo steps): zram `ram / 4` (30.2 GB, zstd, priority 100) and `vm.page-cluster = 0`; `noatime` on `/`; `apport` off; `ufw` on, with Tailscale allowed; sleep, suspend, and hibernate masked. Originals are in `/var/backups/setup-root/`.
8. Containers and databases: Docker 29.1.3 and Compose 2.40.3 with `live-restore` and logs capped at 3 × 10 MB; `pc` is in the `docker` group; PostgreSQL client 18.7.
9. `ai.slice` (user unit): `CPUWeight=20`, so heavy jobs yield to terminals when the CPU is full.
10. Daily backup (device-local, not in dotfiles): `~/.local/bin/projects-backup` with a user timer at 12:30 and linger enabled. It takes hard-linked `rsync` snapshots of `~/Projects` into `/data/projects-backup`, keeps 14 plus one per month for 6 months, and skips `node_modules`, `.next`, `.turbo`, and `.venv`. It refuses to run when `/data` is not mounted.

### Verification

- After a reboot: SSH, the `performance` profile, every sysctl value, NVIDIA driver 620.73.04, and Tailscale were back; 0 failed units.
- The root tuning was applied before that reboot and was active when checked after it.
- Backup script: snapshot, restore of changed and deleted files, retention, and the unmounted-disk refusal passed in temporary folders; the first real run succeeded while `~/Projects` was still empty.
- `/data` was mounted after that reboot, so its automatic mount at boot is not yet proven.
- Headless Chrome rendered a test page, a tunnelled HTTP request reached `dot`, and `agy -p` answered a test prompt. Reconnect is covered by `teman-test` with a stubbed `ssh`, not by a real network drop.

### Notes

- agy sign-in can succeed and still list no plan: Google may ask for account verification (SMS) first. The verification link on that screen expires within minutes; Retry gives a new one.
- Tailscale SSH is the only remote entry; OpenSSH is not running. Remove the machine from the tailnet if it changes hands.
- Backup limits: databases outside `~/Projects` are not included, both disks are in the same PC, and a failed run sends no alert (`journalctl --user -u projects-backup`).
- Docker bypasses `ufw` for published ports: bind to `127.0.0.1:PORT:PORT`, and open dev servers from another device with `teman tunnel`.

## 2026-12-27 — `rich` — Kernel HWE, ZRAM zstd fix, SSD/Docker tuning, and disk cleanup

### Scope

- Update Ubuntu packages, HWE kernel, AI CLIs, Pi extensions, and dev tools on `rich`; fix validated Linux/Docker/full-stack tuning gaps; reclaim `/` SSD space while archiving cold data to `/data`.

### Actions

1. **Updates**: `apt-get upgrade` (`linux-libc-dev`, `linux-tools-common` `6.8.0-155.155` → `6.8.0-163.163`) + `apt-get full-upgrade` (`linux-generic-hwe-24.04` `7.0.0-44-generic` → `7.0.0-56-generic`, 0 removals). `pi-update-safe --all` (`pi-agent-browser-native` `0.9.94` → `0.9.97`, `cc-safety-net` `2.12.0` → `2.12.3`, `pi-background-tasks` `2.8.0` → `2.8.1`), `mise up lazygit` (`0.68.0` → `0.69.0`), `npm install -g vercel@69.10.0 wrangler@4.177.0`, `pipx upgrade-all` (`rembg` `2.0.95` → `2.0.98`). Kept `typescript` `6.0.3`, `node` `24.22.3`, and `actionlint` `1.7.12` unchanged.
2. **System tuning** (originals backed up to `/var/backups/rich-opt-2026-12-27/`): fixed stray newline in `/etc/systemd/zram-generator.conf` (`lzo-rle` → single-line `compression-algorithm = zstd`); added `vm.page-cluster = 0`, `vm.dirty_background_ratio = 3`, `vm.dirty_ratio = 10` to `/etc/sysctl.d/99-ai-dev-tuning.conf`; added `noatime` to `/` in `/etc/fstab` (`findmnt --verify` 0 errors); capped journald to `SystemMaxUse=200M` / `SystemKeepFree=2G` (`/etc/systemd/journald.conf.d/size-limit.conf`); added Docker `builder.gc` (`enabled: true`, `defaultKeepStorage: "2GB"`) validated via `dockerd --validate`; set `git config --global feature.manyFiles true`.
3. **Cleanup & `/data` archive**: cleared npm/mise/uv caches, vacuumed journals (`337.5M`), ran `pnpm store prune`, removed 3 stale untracked >30d `.next` dirs (`kliniknuma`, `99ribu`, `geraiexpress`), removed unused Docker CI images (`ci-local/ubuntu`, `catthehacker/ubuntu`), pruned BuildKit cache (`2.09GB`), and removed dangling `act-toolcache` volume (`543M`). Archived `agy` >14d (`2.8G`), `claude` `.jsonl` >14d (`836M`), and 4 cold `~/Documents/work/research/` dirs (`~2.0G`, byte-verified + symlinked) to `/data/backups/`. Moved `permatamall`, `geraiexpress-ui`, and `numa-klinik-brief` to `/data/projects/` (entry-count verified + symlinked). Removed merged clean worktrees `tokophi/polish` and `clinic-dashboard/{w32-nightly,w33,w34,w41,w42,w43,w44}`.

### Verification

- Post-reboot: kernel `7.0.0-56-generic`, `zram0` `zstd` `7.8G` (prio `100`), `vm.page-cluster=0`, `vm.dirty_background_ratio=3`, `vm.dirty_ratio=10`, `/` and `/data` `rw,noatime`, `sda` `bfq`, `sdb` `mq-deadline`, `0` failed system/user units, `0` OOM kills this boot, `9router.service` active, 5 Docker containers running (`gxdb-postgres-1` and `gxdb-mailpit-1` healthy), all 7 symlinks resolve, journal `65.9M`.
- Disk `/`: `169G / 218G` (`82%`, `39G` free) → `145G / 218G` (`70%`, `63G` free); `/data`: `100G / 916G` (`12%`).

### Deferred / kept intact

- 76 remaining `clinic-dashboard` worktrees (71 dirty, 5 clean unmerged), `adsbookcms` (3 unmerged), `cekat-shop` (1 unmerged), `bukalaris-wt/{after-93,l-ui}` (`l-ui` has 966 dirty PNGs + 1 MD), `~/Projects/agritani` (newer than `/data/projects/agritani`), all DB Docker volumes, and `.wrangler` dirs.
- Uncommitted dotfiles from 2026-12-22 (`.github/workflows/*`, `docs/linux-maintenance-log.md`) left uncommitted.
