---
name: formalin
description: "Formalin — VolumX engine monorepo (ID direct-response commerce); canonical repo is irwansyah10/formalin, NOT ongkipro; production decommissioned 2026-10-09; invariants, provider facts and gotchas merged from the retired formalin-volumx note"
metadata:
  node_type: memory
  type: project
  originSessionId: d1bb94a0-db9b-4064-98b0-6761b1204808
  modified: 2026-08-05T00:00:00.000Z
---

Formalin — VolumX engine monorepo (Indonesian direct-response commerce). Usual checkout path `~/Projects/formalin`; it is device-dependent, so confirm the path and `git remote -v` before use.

- **Canonical repository:** `irwansyah10/formalin`; the verified `origin` points there. `ongkipro/formalin` is a docs-only ancestor.
- **Verified active branch:** `main`, tracking `origin/main`.
- The Markdown specification set is foundational project history. Do not overwrite it outside Git history.
- Current implementation truth lives in `docs/STATUS.md`; roadmap or backlog claims from older reference builds are not runtime proof.
- The project uses a pnpm/Turborepo monorepo and local PostgreSQL. Detect secret files, but never read or copy their contents into prompts or memory.
- Infrastructure history, addresses, and credential details are device-local operational data. Read the repository runbook and `~/.config/ai-local/` when authorized instead of storing them here.
- Development also happens on another machine. Pull and inspect the branch before editing.

**Deployment:** production was decommissioned on 2026-10-09 on owner request (Coolify resource, volume and project deleted; details and backup location in `~/.config/ai-local/formalin.md`). There is no live deployment.

- `recover/production-snapshot` is rollback evidence only, not a deployment base.
- The `/opt/formalin` rsync-compose path is retired and must not be recreated.
- Canonical migration files remain byte-identical through `0024`; approved additions continue as `0025+`.

The sections below were merged from the retired `formalin-volumx-project` note, written 2026-07 against the earlier `ongkipro/formalin_volumx` implementation. Treat them as orientation and confirm each against the canonical repository (`AGENTS.md`, ADRs, `docs/STATUS.md`).

## Identity and stack

- Formalin = multi-tenant direct-response conversion-commerce SaaS for Indonesia (order forms, AI landing pages, orders/payments/shipping). Rebranded 2026-07-18 from "Volumform"; the engine is **VolumX** (replaced "Perfect Form"). Never write "Volumform" or "Perfect Form".
- Hosts are env-driven, never hard-coded. Planned hostnames: `formalin.id` (main), `cuan.formalin.id` (super admin), `app.formalin.id` (client admin), `demo.formalin.id` + `{slug}.formalin.id` (storefront), `api.` / `platform-api.`.
- Stack (ADR 0008): pnpm + Turborepo. Admin surfaces (`client-admin`, `platform-admin`) and APIs (`api`, `platform-api`) are Next.js App Router. Storefront (`public-web`) is Astro, mobile-first, locked `max-w-[480px]` (ADR 0006), near-zero client JS. Postgres + RLS (vitest uses a separate test database), BullMQ worker (Redis).
- Providers: **Mengantar** (shipping) + **AutoLaris** (payment/COD), the same ecosystem as [[tokophi]], **white-label: brand hidden from merchants and buyers**.
- `AGENTS.md` has a "Traps that pass every gate" section: a green `lint`/`typecheck`/`test`/`build` has shipped real defects, because suites import `src/` and the API layer, not what ships. Verify at the boundary a real consumer crosses (boot the app, hit the HTTP surface). `turbo test` `dependsOn` `build` so a `dist/`-only defect is catchable; keep it.
- `contracts:check` (route↔OpenAPI parity) is CI-only, not a turbo task: run `pnpm --filter @formalin/contracts contracts:check` from the package (the repo root gives a misleading ENOENT) after touching routes. A changed lib signature does not fail a mocking suite with a diff; it fails at import ("No X export is defined on the mock") and the file reports zero tests.

## Non-negotiable invariants (also in AGENTS.md / ADRs)
- Tenant boundary is RLS (`withTenant`), never a hand-written `WHERE tenant_id` (ADR 0002).
- Versions immutable: publish = new version + atomic pointer swap; the ROUTE validates schema, the repo
  publish fn does not (ADR 0003).
- Money is an append-only double-entry ledger; balances derived (ADR 0007). `ledger_entries` has NO FK to
  orders → **never add `deleteStore`** (orders `ON DELETE CASCADE` would orphan money rows = permanent
  ADR-0007 violation). Deactivate, never delete, anything an order references.
- Order capture idempotent (ADR 0004): `Idempotency-Key` + fingerprint. Money movement (refund) needs
  actor + reason + before/after audit + step-up MFA; `finance:manage` is NON-mintable as an API-key scope.
- White-label safety = **whitelist the output keys that may leave**, never filter known-bad ones.
- Provider brand names must never reach merchant/buyer surfaces; a leaked provider ref turns a bearer link
  into a data leak — public projections echo no PII.

## Provider integration facts (2026-07)
Keys in **`apps/api/.env.local`** (gitignored `.env.*`) — NEVER commit; NEVER put keys in the doc repos.
Vars: `MENGANTAR_API_BASE_URL`=`https://api-public.mengantar.com` (prod, live-confirmed),
`MENGANTAR_API_KEY`, `MENGANTAR_ORIGIN_ID`; `AUTOLARIS_API_BASE_URL`=`https://api-h2h.autolaris.com`,
`AUTOLARIS_API_KEY`, `AUTOLARIS_CALLBACK_SECRET`, opt `AUTOLARIS_VA_CHANNEL`/`_CALLBACK_URL`/`_CUSTOMER_EMAIL`.
- **Mengantar** (`MengantarAdapter`): key in URL PATH `/api/public/{key}/…` (server-only);
  `GET address/search?keyword=`→wilayah `_id`; `GET order/estimate?…&courier=all&weight(kg)`→map keyed by
  courier, **no etd field**, needs WILAYAH `_id`. Shipping FAILS CLOSED (502 `SHIPPING_PROVIDER_UNAVAILABLE`)
  on live-error/partial-config/prod — a mock ongkir is a fabricated price, and this is the money path. Mock
  only when fully unconfigured AND non-prod.
- **AutoLaris** (`AutoLarisAdapter`, like TokoΦ `packages/lib/src/autolaris.ts`): `POST /api/h2h/create_payment`
  Bearer; envelope `{rc,ket,data}` rc "00"=Sukses; reff_id=`fl_<order20>`=providerRef; COD skips gateway;
  reserve-first init (gateway ≤1×/order, cached instruction on retry); NO silent mock fallback → 502.
  **GOTCHA: QRIS EMVCo merchant name = AutoLaris account name, CRC-signed — NOT a code leak.** Callback
  `POST /v1/storefront/payments/autolaris/callback` carries a PER-ORDER token = HMAC(secret, reff_id) via
  `?token=` (never the master secret in the URL), constant-time, **fails closed when live/prod**, dedups on
  trx_id, rejects amount_mismatch 409. Dev confirm path is env-gated `MOCK_PAYMENT_CONFIRM=1`.
- Vendor signature / IP-allowlist spec for AutoLaris callbacks was unconfirmed when this was written; the per-order HMAC above is the interim control. Host→tenant resolution is application-level (`resolveHost` + `GET /v1/storefront/context`).
- Doc repositories: `ongkipro/mengantar-documentation` (`~/Projects/mengantar-documentation`) and `~/Projects/autolaris-payment-gateway`.

## Gotchas that cost time
- pnpm 11.12 fails `--frozen-lockfile` on skipped esbuild/sharp build scripts → set
  `PNPM_CONFIG_STRICT_DEP_BUILDS=false` (env; .npmrc/workspace settings NOT honored).
- Turbo strict-env: declare `env: [DATABASE_*]` on the `test` task or vitest can't see the DB URL in CI.
- `next build` and `tsc` in parallel fail spuriously (`next build` truncates `.next/types` while `tsc`
  reads it, TS6053) → run build and typecheck SEQUENTIALLY.
- The root `.env` is loaded into each app via `process.loadEnvFile("../../.env")` in its config (Next only
  auto-loads an app-local `.env`); db/worker scripts use `node --env-file-if-exists`.
- `pnpm --filter X start` leaves a zombie `next` child on kill → free the port with `fuser -k <port>/tcp`,
  not `pkill -f "next start"` (matches your own shell script). Dev DB (:5435) migrated separately from the
  vitest test DB.

## Conventions
[[folder-convention-dev]]; Tailwind v4 bracket arbitrary values [[pixsgo-layout-width]]; page `<title>` uses " - ". Related: [[formalinads-malaysia-gateway]].
