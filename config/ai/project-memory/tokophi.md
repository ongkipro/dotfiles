---
name: tokophi
description: "TokoΦ commerce SaaS — pointer file: checkout ~/Projects/tokophi, repo contracts own status/deploy/visibility; pull-first rule, white-label rule, vendor-private-docs rule, market direction"
metadata: 
  node_type: memory
  type: project
  originSessionId: d80df881-dc15-46ed-8d1a-e20e2834efbf
---

TokoΦ (`ongkipro/tokophi`) is a Shopify-style commerce SaaS for Indonesia: one shared Seller admin, per-store storefronts, Bahasa Indonesia UI. npm-workspaces monorepo, scope `@tokophi/*`. The display brand string is literally `TokoΦ` (strings/JSX only, never a JS identifier).

**Checkout:** `~/Projects/tokophi`. The repository may not exist on every device; confirm with `git -C ~/Projects/tokophi worktree list` before acting, and do not infer clone state, branch freshness, or deployment status from this note. Private companion repo `~/Projects/tokophi-internal` (`ongkipro/tokophi-internal`) holds ops runbooks, host records, and audits.

**Alias:** the project's old name was `indostore`; rebranded 2026-07-08 (scope `@indostore/*` → `@tokophi/*`, DB role `indostore_app` → `tokophi_app`, local container `tokophi-db` on port 5433). The repo `ongkipro/indostore` still exists on GitHub but is dormant — don't use it, don't push to it. An old note mentioning "Indostore" means this same project.

## Where truth lives

Status, architecture, deployment, infrastructure, and migration state belong to the repository and live systems, not to memory. Read, in this order:

- `AGENTS.md` — working agreement, multi-agent rules, shipping/COD and payment rules.
- `STATUS.md` (and `specs/docs/STATUS.md`) — what is live.
- `specs/docs/DEPLOY.md` — the deploy runbook; a merge to `main` deploys nothing by itself, the deploy is triggered by hand.
- `DECISIONS.md` — DEC-009 owns repository visibility; ADRs live in `specs/decisions/`.
- `specs/docs/PROD_PLAN.md` — hosting plan and alternatives.

Device-local access (SSH aliases, Coolify wrapper, app identifiers): `~/.config/ai-local/tokophi-access.md`; host overview: `~/.config/ai-local/fleet-inventory.md`. Credentials only via `secrets-env`.

## Owner rules

- **Visibility:** never change repository visibility in either direction without a fresh explicit owner order. Owner ruling 2026-11-05: public during development, private when development finishes or pauses — raise it at that moment and run `gh repo edit ongkipro/tokophi --visibility private` only after the owner confirms. Verify the current value with `gh api repos/ongkipro/tokophi --jq .visibility`; do not trust a remembered one.
- **Vendor-private docs stay off the repo.** Anything a vendor marks private (e.g. the Mengantar Partner docs) must never land in the repository; keep it under `~/Documents/work/research/mengantar-partner-business-api/` and cite it as "kept off-repo". Before committing, check that no vendor-private doc, secret, or infra detail is in the diff.
- **White-label:** underlying provider/aggregator brand names are not shown on client surfaces (merchant admin + storefront); use generic labels (courier service names, bank/method names, "dikelola TokoΦ"). Super Admin may show the provider brand; code comments, internal identifiers, and env keys may keep it. Source: ADR 0004, amended by ADR 0018 (the Seller may see Mengantar named) and ADR 0023 — read those ADRs and `specs/docs/rules/shipping-cod.md` for the current provider scope. See [[kiriminaja-integration]] and [[autolaris-payment-integration]].
- **Pull first, always — GitHub `main` is the truth, local is a mirror** (owner rule 2026-09-25; the owner develops from several devices). At the start of every TokoΦ session, before touching anything:
  1. `git fetch origin && git status` → `git pull --ff-only origin main`. If a tracked local file conflicts and is not this session's work, the owner chose **GitHub wins**: save the patch to `~/Documents/work/notes/tokophi-local-backup-<date>/` first, then match HEAD. **Never `git stash`** (global, owned by other agents). Untracked local files are **moved** to that backup folder, not deleted.
  2. Bring the local DB to the same state: since 2026-10-11 the local DB is a copy of production, re-synced with `tokophi-sync-prod` before work and after every deploy. Never run `npm run seed` / `SEED_FORCE=1` / `npm run reset` against it, and never apply an unmerged branch's migration to it (use a separate database). Procedure and rules: `AGENTS.md` → "Database" in the repository.
  3. Check production parity read-only: the image tag of each app container equals the commit sha (`specs/docs/DEPLOY.md`), and the production migration count equals local.
  - Development: `feat/...` branch or worktree from the latest `main` → migration written by hand with a stamp above the production max → `npm test` + `test:db` + `verify-rls` + build → PR → merge one at a time → verify the deploy per `DEPLOY.md`. Local `main` is never committed to directly, and `main` is never pushed directly.
  - **Why:** local once fell ~30 commits and 7 migrations behind and carried uncommitted edits from another agent; work on a stale local tree produces a deploy that does not match live.

## Direction (owner notes, not backlog)

- **Market:** Indonesia only for now. Malaysia and Singapore are future expansion; multi-currency and i18n are deferred until then — do not build them early.
- **Edge vs origin:** Cloudflare is the edge (TLS, cache, WAF, R2, Images); the origin proxy is the Traefik that ships with Coolify. Skip HAProxy until there is more than one origin or a load balancer is needed in front of Postgres.
- **Stay host-agnostic:** no vendor-locked managed services (self-hosted Postgres, media on R2), so an origin move is a redeploy plus a database restore plus a Cloudflare origin change.

Dev and deploy gotchas the repo does not record: [[tokophi-dev-gotchas]]. See also [[kamus-almanak]].
