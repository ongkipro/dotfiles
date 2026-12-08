---
name: mengantar-documentation
description: "Mengantar Public API integration documentation and TypeScript toolkit; canonical repo ongkipro/mengantar-documentation"
metadata:
  node_type: memory
  type: project
  modified: 2026-08-07T00:00:00.000Z
---

Mengantar API Integration Documentation & Toolkit. Permanent checkout: `~/Projects/mengantar-documentation`.

- **Canonical repository:** `ongkipro/mengantar-documentation`; origin URL is `https://github.com/ongkipro/mengantar-documentation.git`.
- This is a documentation and integration-toolkit repository, not a runtime application. It contains the OpenAPI spec (count operations from `spec/openapi.yaml`, not from memory), a dependency-free server-only TypeScript client, cURL/HTTP examples, and Astro/Next.js integration guidance.
- Disk is authoritative. Before editing, inspect `git status`: the checkout may hold uncommitted work left for Ongki to review and commit. Never reset, clean, or overwrite those changes.
- Contract priority: safely captured live/sandbox evidence → official docs at `https://api-public.mengantar.com/docs/` (reviewed 2026-11-11; summarized in the `mengantar-api` skill) → `spec/openapi.yaml` → `docs/01-api-reference.md` → `examples/mengantar-client.ts`.
- Write endpoints use JSON. API keys stay server-side in `/api/public/{API_KEY}` paths. WooCommerce integrations set `x-client-source: woocommerce`.
- Keep the two origin identifiers separate: estimate `origin_id` is the area ID (`PICKUP_AUTOFILL`); `pickup.address_id` and `/time` use the pickup-address `_id`.
- `POST /time` returns one slot object; `GET /time` returns an array. Dates use `mm-dd-yyyy` (or Unix ms as a number); `time` is two-digit hours `09:00`–`20:00` (`9:00` is rejected, per the repo `AGENTS.md`), at least 90 minutes ahead.
- Preserve the full create-order response envelope: `data[]`, top-level `batch_id`, and `errors[]`. Insufficient balance is a successful response with `isPaid:false` and `cnote_no:null`; top up and call `/order/pay-unpaid`, never create the shipment again.
- Shipment creation belongs in a trusted server job after ownership, idempotency, address, weight, and payment validation. Never forward a browser payload directly to `/order`. Serialize create requests per account for JT Premium and SiCepat, and send an `idempotencyKey` header (Ninja is discontinued since 2026-09-01).
- Checkout gating must reject `unsupported:true`; COD checkout must also reject `unsupported_cod:true`.
- Local quality gate: `make all`, `bash -n scripts/check-links.sh scripts/smoke.sh`, and `npx -y @redocly/cli lint spec/openapi.yaml`.
- Live `make smoke` and sandbox-write `make smoke-full` need an API key. Never run production or write smoke operations without explicit approval.
- Account pickup authority is `GET /api/public/{API_KEY}/address`: pickup `_id` and area `_id` in `PICKUP_AUTOFILL` are one authoritative pair. The readable hierarchy comes from `PICKUP_*` fields; do not expose provider user, PIC, or phone fields to browser code.
- General area search is `GET /api/public/{API_KEY}/address/search?keyword={query}` and returns area `_id` plus province/city/district/subdistrict/ZIP hierarchy. Keep this route server-side even though the legacy docs say its path key is not validated.
- For private-account configuration, revalidate pickup membership and a stable connection authority version before persistence so a credential replacement cannot bind location data from the previous account.
