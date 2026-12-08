---
name: coolify-vps-dev
description: Where the Coolify/Vultr/Cloudflare server facts live, the canonical setup runbook (which also owns the verified lessons), and durable Coolify invariants; live hosts stay device-local and must be re-verified.
metadata:
  node_type: memory
  type: project
---

# Coolify VPS fleet — pointer and invariants

## Where things are (read in this order)

1. **Which servers exist, how to reach them, how each deviates from the baseline:**
   `~/.config/ai-local/fleet-inventory.md` (device-local; one row per active host, retired hosts listed as history).
   Per-host detail: the `~/.config/ai-local/<host>-access.md` file named in that table.
2. **How to build or re-harden a server** (host baseline, provider firewall before Docker, `DOCKER-USER` guard,
   headless Coolify root user, Origin CA, SSL mode order, Cloudflare Access, Cloudflare-only origin):
   `skills/local/vps-deploy/references/coolify-behind-cloudflare.md` — the only procedure. The `vultr` skill only
   provisions the machine.
3. **Credentials:** names only, values via `secrets-env`. Vultr account: `dotfiles-a1` (`dotfiles-a1-vultr`).

As of 2026-11-26 there are three active Coolify hosts: 99ribu production (also co-hosts the GeraiExpress
`partner-relay`) and TokoΦ production, both on Vultr `dotfiles-a1`, Singapore, behind Cloudflare with Access one-time
PIN on each dashboard and `/api` + `/webhooks` bypassed; and `klinikmu-indo` (Biznet Gio, Indonesia, its own
Cloudflare account, no Access). KlinikMu never runs on `99ribu-prod`: its trial project there was deleted 2026-11-26.
The standalone GeraiExpress host was retired 2026-11-17. Addresses and IDs are device-local only. Before acting,
re-verify the host; when it differs, fix the inventory in the same session.

## Durable invariants

- Retired hosts (`volumdev`, `vps-main`) and the retired `dotfiles-vultr` / `dotfiles-coolify` / `coolify-api`
  access must never be reused: a reassigned IP could receive a token. Their history is in the inventory only.
- If email-based password recovery is unavailable, keep a tested console/CLI recovery path
  (`docker exec -it coolify php artisan root:reset-password`, needs a real TTY). Never pipe a secret through a
  non-TTY path to automate it, and verify the account can actually authenticate after any auth change.
- Container names, user records, SMTP state and network details are runtime facts: inspect the host, not memory.

Verified Coolify/Cloudflare lessons (SSL strict before Origin CA, vanished API tokens, Docker-published ports past UFW, installer root user, compose build-time variables) are owned by `skills/local/vps-deploy/SKILL.md` and `references/coolify-behind-cloudflare.md`.
