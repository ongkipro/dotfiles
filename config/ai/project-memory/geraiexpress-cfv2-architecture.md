---
name: geraiexpress-cfv2-architecture
description: Canonical pointer for GeraiExpress v2 (geraiexpress-cfv2): 100% Cloudflare Serverless + geraimitra.com SaaS zone + retired v1 Vultr VPS + co-hosted partner-relay on 99ribu-prod.
metadata:
  node_type: memory
  type: project
---

# GeraiExpress v2 (`geraiexpress-cfv2`) — Architecture & Domain Pointer

Canonical repository: `~/Projects/geraiexpress-cfv2` (`github.com/ongkipro/geraiexpress-cfv2`, private).
The legacy Next.js/PostgreSQL repository `~/Projects/geraiexpress` is frozen history — never develop new features there.

## Locked Architecture & Domain Topology (`DECISIONS.md` from `DEC-201`, `docs/adr/`)
- **Core / Sales Platform Domain:** `geraiexpress.com` (`geraiexpress.com`, `www.`, `app.`, `owner.`, `hooks.`, `relay.`); transactional mail sends from the apex `noreply@geraiexpress.com`, no `mail.` subdomain (`DEC-227`, amended 2026-11-23).
- **Outlet White-Label & Cloudflare for SaaS Zone (`DEC-234`):** **`geraimitra.com`** (replaced `gerai.cc` on 2026-11-17) — `<slug>.geraimitra.com` (prod), `<slug>-stg.geraimitra.com` (staging), `cname.geraimitra.com` (CNAME target), `fallback.geraimitra.com` (originless fallback), `probe.geraimitra.com` (health probe). The Worker and its resources run on the dedicated GeraiExpress Cloudflare account since 2026-11-23 (`docs/runbooks/production-zones.md` and `wrangler.jsonc` in the repository; zone and account identifiers are read there, never from memory).
- **Project-Owned Cloudflare SaaS Token:** since the 2026-11-23 move to the dedicated GeraiExpress account the Worker uses its own zone-scoped `CF_SAAS_API_TOKEN`, shared with no other project; scope and rotation live in `docs/runbooks/production-zones.md` (section 6) in the repository. Run account-level Wrangler commands with `env -u CLOUDFLARE_API_TOKEN -u CF_API_TOKEN` so Wrangler uses its OAuth login.
- **100% Cloudflare Serverless Runtime:** one Hono Worker + Vite React 19 Static Assets (`app.` & `owner.`) + Hono JSX SSR (`geraiexpress.com` & `*.geraimitra.com`), D1 control plane (`DB`), per-tenant SQLite `GeraiVaultDO`, `PartnerQuotaDO`, R2 (`BUCKET`), Queues + Cron, KV (`CACHE_KV` area search only — never host routing), and Cloudflare Email Sending (`EMAIL`, `DEC-227`).
- **Retired Dedicated Vultr VPS & Co-Hosted Relay (`DEC-235`):** the dedicated `geraiexpress` Vultr VPS, firewall group, and SSH key were permanently deleted on 2026-11-17. The stateless 66-line Mengantar Partner API static-IPv4 forwarder (`infra/partner-relay`, zero Mengantar secrets) co-hosts on `99ribu-prod` Coolify (addresses in `~/.config/ai-local/fleet-inventory.md`).
- **Independent review:** follow the shared routing in `config/ai/CORE.md` and the `cross-cli` skill, plus any rule in the repository contract; no reviewer model is pinned here.

Always read `~/Projects/geraiexpress-cfv2/STATUS.md`, `DECISIONS.md`, and `docs/SYSTEM-MAP.md` for current state.
