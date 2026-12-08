---
name: pi-9router-autostart-incident
description: Lessons from the 2026-08 gateway exposure incident: two launchers racing for one port, tray mode enabling a public tunnel, and tracing the real launcher; not service instructions
metadata:
  node_type: memory
  type: project
---

Durable lessons from the 2026-08 9Router exposure incident (the dated narrative
is in Git history). Not setup instructions: dotfiles installs and starts no
gateway ([Pi adapter contract](../../pi/README.md)).

- Two launch mechanisms for one port (a tray process and a `systemd --user`
  unit) race: the loser crash-loops into `failed` and nobody notices, while the
  winner keeps serving with its own settings.
- Tray mode started with the tunnel enabled and bound `0.0.0.0`, so the gateway
  and its provider credentials were publicly reachable for days.
- The trigger was an XDG autostart entry (`~/.config/autostart/*.desktop`), not
  a typed command; a procedural "do not run this" note could never have fixed it.
- Diagnose by tracing what launched the process (`ps -o ppid,lstart`, then the
  parent's origin, then every per-user autostart path) before accepting a
  plausible human-error story.
- A package upgrade under a running process leaves it on deleted files
  (`cwd … (deleted)`): `npm ls -g` then reports a version that is not running.
  Any service or tunnel change still needs authorization.
