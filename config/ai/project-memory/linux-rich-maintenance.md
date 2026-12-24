---
name: linux-rich-maintenance
description: "Headless rich Ubuntu dev server (Dell OptiPlex 7050): host facts, boot failure cases, remote access over Tailscale, and /data/backups cold archive discovery"
metadata:
  node_type: memory
  type: reference
  modified: 2026-12-24
---

# Linux `rich` Maintenance

Reusable decisions and failure-prevention rules for `rich` only. `cuan` is a
different machine with different hardware and its own file — see
[[linux-cuan-maintenance]]. Dated execution history belongs in
`docs/linux-maintenance-log.md`, not here.

## Host facts that change what is safe

Re-verified over SSH 2026-12-23, except BIOS AC power recovery (not readable
without root; last confirmed in 2026-08). These are the facts a fix should be checked
against before it is applied, because each one makes some remedy safe that
would be destructive on a different box.

- Dell OptiPlex 7050 desktop, Ubuntu 24.04.5 LTS, user `ongki`.
- **No encrypted volumes** (`lsblk` reports zero `crypt` devices). Nothing here
  needs a passphrase prompt at boot, which is what makes removing the graphical
  splash safe. On a machine with an encrypted root, removing it would take away
  the prompt the user types into.
- **Headless since 2026-11-03**: GNOME, gdm, xorg, snapd, PipeWire and the portal
  daemons were purged (that same purge pulled `pulseaudio` in as an automatic
  package; its user service is enabled and running); default target is `multi-user.target` and
  sleep/suspend/hibernate are masked. A broken network or sshd now means a
  physical console visit, so keep `network-manager`, `openssh-server` and
  `tailscale` marked manual and simulate (`apt-get -s`) every purge/autoremove.
- Single system browser: Google Chrome `.deb` at `/usr/bin/google-chrome`
  ([[playwright-browser-setup]]). `gnome-keyring` stays: `login.keyring` holds
  credentials.
- BIOS AC power recovery is on; Tailscale key expiry is disabled for `rich`.
- **Docker `live-restore` is on** (2026-11-23, `/etc/docker/daemon.json`,
  applied with `systemctl reload docker`: no container PID changed). A dockerd
  restart, crash or **patch** upgrade (`YY.MM.x`) keeps containers running; a
  minor upgrade is outside Docker's support, so back up first (29.9.3 →
  29.10.0 on 2026-11-23 still kept every container PID, one observation). While dockerd is down there are no
  health checks, logs or restart policies. Inferred from moby source, not
  tested: loopback ports go through `docker-proxy`, which dies with dockerd,
  so `127.0.0.1:<port>` is unreachable until dockerd returns. The last three
  boots ended without a clean shutdown (Postgres logged automatic recovery);
  `postgres:16` given SIGTERM across its scope (systemd's shutdown kill) shut
  down cleanly in 1.2 s. Rollback: restore the `pre-live-restore` backup in
  `~/.config/ai-local/backups/` and reload.

## Remote access

- Reach it as `ssh rich` through Tailscale MagicDNS on every network; never by
  LAN IP. Server sshd is key-only with `ClientAliveInterval 15` x 20.
- The home ISP uses CGNAT (router WAN is a private address), so router UPnP
  works but cannot open the ISP NAT: off-LAN peers relay through DERP Singapore
  (55-62 ms) unless the other side has easy NAT. Remedies in order: router
  IPv6, a public IP from the ISP, or a Tailscale peer relay on a public VPS.
- Default remote access is pure SSH + tmux (mosh was initially removed 2026-11-03 for no scrollback/forwarding; later `mosh 1.4.0` was added strictly **opt-in** on 2026-12-14 as `rich m [N|name]` for unstable CGNAT/DERP café links while default `rich` stays pure SSH). Session survival comes from tmux plus this client config, matching the server's `TCPKeepAlive no` and `ClientAliveInterval 15` x 20:

```sshconfig
Host rich
  HostName rich
  User ongki
  TCPKeepAlive no
  ServerAliveInterval 15
  ServerAliveCountMax 20
  ControlMaster auto
  ControlPath ~/.ssh/cm-%C
  ControlPersist 10m
```

- Check the effective client values with `ssh -G rich`; `teman` still resolves
  to `tcpkeepalive yes` (2026-12-24).
- Never put `RemoteCommand tmux ...` or `RequestTTY yes` in `Host rich`: they
  break `scp`, `sshfs`, `rsync` and `ssh rich <command>`. Attach explicitly
  (`ssh -t rich tmux new -A -s main`) or through the controlling device's
  `rich` helper. Bulk transfers and tunnels need their own TCP connection so
  they never stall the multiplexed interactive session over DERP: pass
  `-S none` (or `-o ControlPath=none`). `-o ControlMaster=no` alone still
  reuses an existing master through `ControlPath`.

- Ghostty runs only on the controlling device (the Mac that opens the SSH
  session), never on `rich`. That device's Ghostty config
  (`~/.config/ghostty/config`) gets `shell-integration-features = ssh-terminfo`.
  The server side is already done: `~/.terminfo` on `rich` holds
  `xterm-ghostty` and tmux maps `xterm-ghostty:RGB`.

## Multi-AI sessions and per-project databases (2026-11-05)

Several AI CLIs run at once on `rich`, one tmux session each. Device-local
tools enforce isolation; their source and the full blueprint stay outside
dotfiles (`~/.local/bin/rich-db`, `~/.local/bin/rich-session`,
`~/.config/ai-local/rich-shell-guard.sh`, blueprint
`~/Documents/work/notes/rich-ai-db-isolation-blueprint.md`). Device-local on purpose, not in dotfiles:
`rich-db`, `rich-session`, and `rich-archive` (moves session transcripts older than N days from the SSD to
`/data/backups/ai-sessions-archive-<date>/`; dry run by default, copy then verified delete). The machine-wide
rules (parallel limits, SSD for hot data and `/data` for cold copies) are in `docs/parallel-ai-dev-machine.md`
and the device-local `device.md`.

- **One AI per checkout.** A second task gets its own worktree at
  `~/Projects/.worktrees/<slug>/<task>` (branch `work/<task>`, tmux session
  `wt-<slug>-<task>`); `~/Projects/<slug>` stays the primary checkout. The
  shell guard asks before starting `claude`/`pi`/`codex`/`omp`/`agy` in a
  checkout another pane's AI already uses; `RICH_ALLOW_SHARED_WORKTREE=1`
  overrides. Each tmux session exports `AI_FOCUS_SESSION=rich-<session>`.
- **No shared Postgres.** Projects pin different majors and cluster-global
  roles. Default is a per-worktree Unix socket container
  (`network_mode: none`, no host port); stacks that need TCP get a
  `127.0.0.1` 10-port block in `55100-55999` from
  `/data/backups/registry/project-ports.tsv`. Ports `5432` and `5433` stay
  vacant so a missing `.env` fails instead of writing another project's DB.
  Never `"5433:5432"` (binds `0.0.0.0`), never a fixed `container_name:`.
- **Backups** go to `/data/backups/postgres/<project>/` (0700): one
  `pg_dump -Fc` archive per primary DB, verified with the container's own
  `pg_restore --list` and a `.sha256`, plus a plain-SQL
  `pg_dumpall --roles-only --no-role-passwords` snapshot (exit status checked,
  not archive-verified). A container from another worktree of the same
  project writes into its own `<project>/<worktree>~<hash>/` subfolder, so
  equal database names never overwrite each other. `rich-db-backup.timer`
  runs 03:15 and 15:15 WIB; 14-day retention, at least 5 per DB; `*_test` and
  `*_e2e` DBs skipped. `rich-db-reap.timer` removes `gxdb-audit-<pid>-*`
  containers and networks only when that PID is no longer the isolated test
  runner.
- **Chrome DevTools MCP** runs with `--isolated --no-usage-statistics` so
  concurrent sessions never fight over Chrome's `SingletonLock`.
- Per-repo compose moves to the registry port blocks are queued in the
  blueprint, not here. An unmoved project claims its old port whenever its
  container runs (tokophi's compose still maps `127.0.0.1:5433`), so check the
  compose file as well as `ss -ltn` before assuming `5432`/`5433` are vacant.

## Root SSD pressure

- The 218 GB root refills within days: 73% on 2026-12-18, 99% on 2026-12-24.
  Read `df -h /` live; `devices/rich.md` is only a snapshot.
- Docker keeps up to 20.49 GiB of build cache by default (`docker buildx
  inspect`). With no build running and owner approval, `docker builder prune
  --filter until=24h` freed 11.75 GB on 2026-12-24 and left containers, images
  and volumes unchanged. Never prune volumes without the owner's decision.
- `/tmp/claude-<uid>/s/<id>` is session scratch. An old folder date and no
  attached process do not prove it is idle: check the newest file times inside
  and `git worktree list` in each repo.

## Cold archives and `/data/backups` discovery

- **Check before rebuilding:** Before assuming deleted work is gone or
  re-developing an archived feature, worktree, or database state on `rich`,
  inspect the device-local catalog `/data/backups/INDEX.md` and
  `~/.config/ai-local/device.md`, plus each archive folder's `INDEX.md`,
  `_INDEX.txt`, `RESUME.md`, or `RESTORE-*.md`.
- **Hot vs cold & local-only limit:** Keep active repos, Docker runtime data,
  and live databases on the SSD; `/data/backups/` (HDD) holds cold copies only.
  Never run builds, servers, or databases directly from `/data`. Because `/data`
  resides on the same host, it is not an off-machine backup (see
  `docs/parallel-ai-dev-machine.md`).
- **Layout & privacy:** Keep private backup catalogs, `dev-freeze` snapshots,
  and container/volume IDs strictly device-local (`0700`/`0600`, never
  committed to tracked dotfiles). Standard vaults under `/data/backups/`:
  `postgres/` (`rich-db`), `worktrees/` (`rich-db archive-worktree`),
  `dev-freeze-*` (`dev-freeze`), `docker-volumes-*`, and `ai-sessions-archive-*`
  (`rich-archive`). Update `/data/backups/INDEX.md` whenever adding or retiring
  an archive.
- **Archive vs prune rules:**
  - Never back up rebuildable caches or duplicate/re-pullable images (Docker
    BuildKit cache, `.next`, `dist`, `.turbo`, `node_modules`).
  - Never `cp -r` or `mv` pnpm worktrees across filesystems (breaks hardlinks
    into full copies, breaks `.git` worktree pointers, and hits HDD seek limits).
    Archive via `dev-freeze` (verified `git bundle --all` + patches + untracked
    tarball + `SHA256SUMS`) or `rich-db archive-worktree`.
  - Before removing a stopped Docker container, inspect mounts (excluding env
    vars): remove **without `-v`** so bind mounts and volumes survive, verify
    whether `tmpfs` containers already have dumps under
    `/data/backups/postgres/`, and record any preserved anonymous volume ID in
    `/data/backups/INDEX.md`.

---


## Lesson: Plymouth waiter can hold systemd boot indefinitely

### Symptom
systemctl is-system-running remained starting for six days and systemd-analyze timed out while plymouthd consumed CPU.

### Root cause
quiet splash started Plymouth, but the GDM handoff never quit plymouthd, leaving plymouth-quit-wait.service active.

### Durable invariant
A completed boot must have no running systemd jobs and systemctl is-system-running must report running or degraded for a known failure, never starting indefinitely.

### Fix
Run plymouth quit for the current boot; on an unencrypted headless host remove splash from GRUB_CMDLINE_LINUX_DEFAULT and regenerate grub.cfg.

### Regression check
systemctl is-system-running; systemctl list-jobs --no-pager; pgrep -a plymouthd; systemd-analyze

> Promoted from a reviewed local candidate on 2026-08-16.

The lesson above says "unencrypted headless host". In 2026-08 `rich` still had a
display manager (headless only since 2026-11-03) — and the fix still applied,
because what makes removing `splash` safe is the absence of an encrypted volume
needing a passphrase prompt, not the absence of a screen. Losing the graphical
splash on a desktop costs appearance, nothing else.

Applied on `rich` in 2026-08 and re-verified 2026-11-16: `GRUB_CMDLINE_LINUX_DEFAULT="quiet"`
with `splash` removed, `pgrep plymouthd` empty, and `systemctl is-system-running`
reporting `running` rather than `starting`.
