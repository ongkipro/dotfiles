# Mengantar Public API — endpoint notes

Read from `https://api-public.mengantar.com/docs/` and the sandbox host on
2026-11-11, re-synced with docs **2.0.9** on 2026-12-07 and **2.2.0** on 2026-12-13 (v2 Markdown at
`/docs/en/<slug>.md` and `/docs/id/<slug>.md` via `/docs/llms.txt` includes
`[!SANDBOX]` callouts on both production and sandbox; `/docs/v1` holds legacy
HTML). Re-read the docs
before coding; they win over this file. All paths are under
`{BASE_URL}/api/public/{API_KEY}` unless marked otherwise.

## Addresses and pickup

| Endpoint | Notes |
|---|---|
| `GET /address/search?keyword=` | Area lookup (province/city/district/subdistrict/ZIP). The path key is not validated, but keep the call server-side anyway. Returns area `_id`. |
| `POST /address` | Add or update (`_id`) a pickup address from an area `_id` (`PICKUP_AUTOFILL`). Optional `pinpointData {lat,lng}` (required for Pos Indonesia scheduled pickup) and separate `SHIPPER_*` return address. |
| `GET /address` / `PUT /address/{id}` / `DELETE /address` | List, partial update, permanent delete. |
| `POST /time` | `address_id`, `date` (`mm-dd-yyyy`), `time` (two digits: `09:00`, `10:00` … `20:00`; `9:00` is rejected). Must be ≥ 90 min ahead or `invalid pickup time`. Returns one slot. |
| `GET /time` | Saved slots (array). |
| `GET /my-users` | Sub-account users for `assignee`. |

## Estimates

| Endpoint | Pricing | Notes |
|---|---|---|
| `GET /order/estimate` | Account discount (shipping volume) | `courier` one of `JNE`, `SiCepat`, `Sap`, `iDexpress`, `JT`, `lion`, `anteraja`, `pos`, `spx`, or `all` (default `JNE`). `COD_AMOUNT` = goods value + shipping fee. |
| `GET /api/order/allEstimatePublic` (no key) | Flat, 20% discount | All couriers; 16 keys since 2.2.0 incl. `iDlite` and `lionMinipack` (neither is a `courier` value). |
| `GET /api/order/allEstimate3PL` (no key) | Raw courier rates, no markup | All couriers (16 keys incl. `lionMinipack`); no COD parameter; coverage flags can be `null` (treat as unknown); `minimumWeightCargo` for cargo-capable couriers. |
| `POST /order/getPerformancePublic` | Courier scores | Whitelisted accounts only in production (403 otherwise); not whitelisted in sandbox. |

Coverage matrix: `unsupported` true → no delivery at all (COD or not);
`unsupported` false + `unsupported_cod` true → non-COD only.

Courier rules in the docs:
- **Dangerous Goods**: `isDangerousGoods=true` on the estimate; proceed only when
  `isDangerousGoodsSupported` is true **and** `unsupported` is false. The docs disagree
  on which couriers can *create* DG orders: estimates list SiCepat, SAP, IDExpress and
  J&T; the Create Order field description lists JT, SiCepat and iDexpress; the Create
  Order DG table lists only SiCepat (`HALU`) and iDexpress. Only those two are
  consistent. Do not offer DG with SAP or JT until a sandbox `POST /order` succeeds:
  the estimate flag alone can pass and the order then fail with "Dangerous goods
  service is not supported by courier …". DG cannot combine with cargo. **2.0.9
  SiCepat DG destination split**: `POST /order` returns HTTP `400` (`Dangerous
  goods service is not available for destination of orders[{index}]`) when the
  courier does not serve the destination at all; when the courier serves the
  route generally but not for DG (or not for DG + COD), the request passes
  validation and the order is NOT created — it returns in
  `ordersClosedDestination`.
- **SPX** (`spx`): ≤ 50 kg, COD ≤ Rp5,000,000, non-COD goods value ≤ Rp10,000,000.
- **Pos Indonesia** (`pos`) COD: delivered rate ≥ 82%, computed over orders of **all
  couriers** in the rolling 21–60 day window. Order creation answers 403 for
  `new_seller` (no delivered history), `insufficient` (no period yet, or under 21 days)
  and `blocked` (last three periods all below 82%); `eligible` and `warning` succeed.
  So a brand-new seller cannot use Pos COD from day one. Non-COD is unaffected.
- **Ninja**: discontinued 2026-09-01 (`400 COURIER_DISABLED`), still readable.
- **Lion Minipack** (2.2.0): a `lion` parcel ≤ 0.3 kg (the weight sent; 0.31 kg is regular) is
  booked as Minipack automatically when the route has it, it is cheaper after the discount, and
  the account passes the same delivered-rate rule as Pos COD (recomputed daily). Keyed estimate:
  the `lion` entry carries `isMinipack: true`, `price1kg` (regular fee before discount),
  `minipackDiscount` (= `price1kg` − `price`), and `discountPercent` is the Minipack discount, so
  partner discount splits must read the returned percent, not assume Lion's regular one.
  Public/3PL: separate `lionMinipack` entry quoted at 0.3 kg (`unsupported: true`, `price` 0 when
  absent). Create order sends plain `courier: "lion"`; `SERVICE_CODE` stays `REG`; Lion cancels a
  Minipack parcel that weighs more than 0.3 kg. Observed 2026-12-13 (production, keyless): the
  `lionMinipack` entry also carries an undocumented `isNewDiscount`, and `discount` was fractional
  (1129.1), so never assume integer rupiah fields.

## Orders

`POST /order` — body `courier`, `pickup {type: scheduledPickup|dropOff, address_id,
time_id, volume: volumeTruck|volumeMobil|volumeMotor}` (`spx` accepts `dropOff` only when
SPX Drop Off is enabled for the account), `orders[]` with
`goodsValue` (non-COD) or `COD` (= goods + shipping + COD fee), `customerAddressDataId`,
`customerAddress`, `customerName`, `customerPhone` (10–15 digits), `weight` (kg),
`quantity`, `parcelContent`, optional `customProducts[]` (saved for every courier; `name`, `qty`, optional `variant`,
`sku` (2.4.0, any-length string; another type → `400 … customProducts[0].sku is invalid`), `price`, `weight`; totals
must match weight and quantity), `cargo`, `isDangerousGoods` (JSON boolean),
`eco` (boolean, `courier: "JT"` only — `true` books J&T ECO with
`SERVICE_CODE: "ECO"`, omitted/`false`/`null` books `REG`; cannot combine with
`cargo` or `isDangerousGoods`; corresponds to `JTEco` in estimates, though
`JTEco` is **not** a valid `courier` value; unsupported routes land in
`ordersClosedDestination` and are never silently downgraded to `REG`),
`dropShipper {id,name,phone}` (saved master, exact match; whole batch rejected on
mismatch), `assignee` (user `_id` from `GET /my-users`, per order; any other value → 400; a
top-level `assignee` is ignored). Since 2.0.7 the top level accepts only `courier`,
`pickup`, `orders` and `draft` (`true` saves a draft batch: no order, no tracking
number); any other top-level field → `400 Unknown fields in request`. `weight`,
`quantity`, `COD`, `goodsValue` must be numbers (or digit-only text), not negative,
`quantity` ≥ 1; `cargo` must be `false`/absent outside JNE/SiCepat/Sap/iDexpress;
`pickup.time_id` must be the account's own (`400 pickup.time_id is invalid`).
**2.0.8 Java Island pickup + separate return address validation**: when
`pickup.address_id` references a saved address with a different return address,
**both pickup and return locations must be on Java Island**; otherwise `POST /order`
rejects the whole request with HTTP `400` before batch creation for **every courier**
(no order, resi, or balance deduction). Kepulauan Seribu and Pulau Bawean count as outside
Java; Madura counts as Java. System fields now also include `isMinipack`, `minipackDiscount`,
`lionProduct` (2.2.0): sending any of them is a 400.

**No order created → HTTP 400** (`success:false`, no `batch`/`batch_id`, every
`ordersClosedDestination[]` entry carries a `message`), e.g. `No order was created: the
courier cannot ship any of the orders to their destination`, or the Double Coverage Area
restriction. Before 2.0.7 this was 200 with an empty `data`. The text is English: map it
to your own user-facing copy.

Idempotency: header `idempotencyKey` (read from the header only, ignored on a
`validate` request); codes and retry rules in SKILL.md rule 3. A replay returns the
first response with `Idempotent-Replayed: true` / `"idempotentReplayed": true`; it is a
copy, not current state. A first request that failed with 5xx is replayed, never re-run.
Deleting a batch does not release the key: resend with a new key.

| Endpoint | Notes |
|---|---|
| `POST /order/pay-unpaid` | `courier`, `batch_id`; returns count and `cnote_no[]`. **2.1.0**: optional `idempotencyKey` header (same 1–50 chars / 24 h rules as create order, but a **separate key space**; sending `courier` once and omitting it later is a different body). Every error carries `code`: `BATCH_NOT_FOUND`, `INVALID_COURIER`, `INSUFFICIENT_BALANCE` (releases the key: top up, resend same key), `NO_UNPAID_ORDERS`, `PAY_UNPAID_FAILED` (some orders may already be paid: read `GET /order` first), `NOT_ALLOWED` (403), `INTERNAL_ERROR` (500), plus `IDEMPOTENCY_*` (`UNRESOLVED` → pay what is still unpaid with a new key). |
| `GET /order` | `keyword` is plain text (not a regex) since 2.0.7. `dateRange` counts whole WIB days; send plain dates (`2026-11-12`): a `Z` datetime is read on the WIB calendar (`…T23:59:59.999Z` = next day). `size` ≤ 100, `page` ≤ 100, then `cursor` (`nextCursor`). page × size ≤ 1,500 without `courier`, and also with `courier` when `dateRange` reaches archived orders (> ~6 months); `cursor` has no ceiling. `tracking_id` / `order_id` returns one order with `history[]` (`DD-MM-YYYY HH:mm`, Asia/Jakarta), `SERVICE_CODE` (`REG`/`ECO`/etc.), and `lastStatusChange` (ISO 8601 UTC timestamp of last status change, refined in 2.0.9), and searches the archive. **2.0.8 J&T (`JT`) `Manifes` (code `101`) rule**: a booking `Manifes` scan maps to `PENDING PICKUP`, whereas the same scan after a pickup or transit scan maps to `OUTGOING` (applies to both `GET /order` and webhooks). Default window ≈ last 6 months unless `dateRange`. **2.4.0** `productOrders[]` `{name, variant, sku, qty, price (per item, rupiah), weight (per item, kg)}` for every courier (`[]` when none; `sku`/`variant` may be `null`). `ticket`/`ticketRTS`/`ticketDamaged` are always `null`: read tickets with `GET /ticket`. |
| `DELETE /order` | Only while `active`, `error`, `PENDING PICKUP`, `PICKUP FAILED`, `PICKUP_FAILED_API`, plus `CANCELED`/`CANCELLED` orders the courier canceled before pickup (deleted on Mengantar's side, refunded once; same rule for `DELETE /batch`). AnterAja only after 5 minutes. Other couriers forward to the courier, which may refuse. |
| `GET /batch`, `DELETE /batch` | Batch list (`orderData[]`): `page` ≤ 100, `size` ≤ 100, no cursor; without `courier` the size is split across couriers. Delete reports `deletedCount`/`unDeletedCount`. |
| `POST /order/simulation` (sandbox only) | Set one own order to `ON DELIVERY`, `DELIVERED` or `RTS` (`orderId` or `trackingId`; `statusCategory` or `status`). Fires one webhook. 404 in production; 409 deleted order; 422 with `supportedValues` for a bad target. `ON DELIVERY` is stored per courier (e.g. SiCepat category `DELIVERY COURIER`). Ninja unsupported. |
| `GET /invoices` | Balance and invoices, cursor pagination. Some invoices carry `paymentSettings` (bank name, holder, masked account number): keep it server-side. **2.1.0** `updatedSince` (ISO 8601; no offset = WIB; encode `+` as `%2B`): only invoices changed since then, oldest `updatedAt` first, next pages via `cursor` only (`page` > 1 → 400; cursors do not cross between with/without `updatedSince`). Restart each sync ~5 min before the last saved `updatedAt` and dedupe on `_id`/`inv_number`. `dateRange` plain dates = WIB day start, `endDate` exclusive, equal plain dates = that whole day; one date missing → 400. |
| `GET /getReceiverScoreByNumberUser?search=` | Production: whitelisted (403 otherwise), daily allowance by order volume (429). Sandbox: open, deterministic sample data (number ending in `0` → no-valid-courier shape). One number per request (422 otherwise). `summary.average_score` may carry a `≈` prefix. |
| `POST/GET /dropshippers` | Saved dropshipper master; needs `createOrder` permission and the feature enabled; search `perPage` ≤ 100 (default 20). |

## Labels (asynchronous)

`POST /label-generation` (`orderId`, `courier`, `format`) → `202` with
`labelGenerationId`, never a URL. `GET /label-generation/{id}` → `PENDING`,
`PROCESSING`, `COMPLETED` (signed URL, 15 min per poll), `FAILED` (`errorMessage`).
`FAILED` still answers HTTP 200. Formats `normal-1/2/4/6`, `thermal-10x10/10x15/8x6`;
`thermal-new-10x10` and `thermal-new-10x15` only for J&T or SPX. No longer beta or whitelisted
(2.0.7): an active key from an allowed IP is enough. **2.0.9 rate-limit counting**:
**8 Print actions per 60 seconds** (fixed 60 s window starting at the first Print
action, shared between Seller Web and Public API per parent account). A valid
`POST /label-generation` consumes 1 Print action **even when it reuses an
already-active generation** for the same order and format; `GET /label-generation/{id}`
does **not** consume the limit.

## Webhook

Set in Pengaturan → Integrasi, **Webhook** tab (HTTPS, public host, ≤ 512 chars).
Production webhooks are enabled per account during the staged rollout; sandbox has
them for everyone. Body: `cnote_no`, `order_id`, `courier`, `service_code`
(`REG`/`ECO`/etc., or `null`), `status_category` (real webhook bodies always
include `service_code`, and the HMAC signature covers the full raw body including
`service_code`; docs walkthrough examples omit `service_code` only for brevity).
For J&T (`JT`), a booking `Manifes` scan (code `101`) maps to `PENDING PICKUP`,
while the same scan after pickup/transit maps to `OUTGOING` (2.0.8).
Headers `x-timestamp` (ms), `x-signature`, and `x-environment: sandbox` on sandbox only
(not signed). Respond 2xx within 5 s; no redirects. Docs test vector: secret
`testsecret`, timestamp `1787548800000`, body
`{"cnote_no":"JNE1234567890","order_id":"ORD-000123","courier":"JNE","status_category":"DELIVERED"}`
→ `05826dec707ea7164801d952cb7eaf7ce9adc0c8aa0b93366480434164a1a111`.
Mengantar-originated values: `ACTIVE/WAITING NEXT PROCESS`, `ERROR`. Paused after 20
consecutive failed updates within 24 h (any success resets); reactivate in the same
settings section; updates during the pause are not resent. **2.1.0**: for an account created
by a partner platform that receives updates itself (partner webhook), the seller's own Webhook
URL is not used. Ticket changes are not sent by webhook.

## Tickets and claims (2.3.0)

All under `{BASE_URL}/api/public/{API_KEY}/ticket`, permission `Create order`, sandbox and
production; `403 Not allowed` (no `code`) as elsewhere. Refusals carry a fixed `code`
(`INVALID_PARAMETER`, `ORDER_NOT_FOUND`, `TICKET_NOT_FOUND`, `TICKET_ALREADY_EXISTS`,
`TICKET_LOCKED`, `REQUEST_IN_PROGRESS`, `ORDER_NOT_PAID`, `NO_TRACKING_NUMBER`,
`STATUS_NOT_ELIGIBLE`, `NOT_AVAILABLE_FOR_COURIER`, `PACKAGE_DECLARED_NOT_RECEIVED`,
`OTHER_PLATFORM_ORDER`, `INVALID_ATTACHMENT`, `TOO_MANY_ATTACHMENTS`, `UNSUPPORTED_FILE_TYPE`
415, `FILE_TOO_LARGE` 413, `TOO_MANY_REQUESTS` 429). Messages are English.

- Identity: `ticketId` (unique across couriers, never changes) or `courier` + `trackingId` +
  `type`; at most one ticket per type per order. `courier` takes the shipment names or `all`
  (a tracking number found with more than one courier → `INVALID_PARAMETER`); Ninja tickets
  are not available. Pickup, branch and reseller tickets are out of the API.
- Values: `type` `order` (shipment ticket, `category` `StuckProgress`, `RequestRedelivery`,
  `RequestUpdateStatus`, `RequestTakeself`, `CancelShipment`, `RequestHold`; `Others` and
  `UpdatedbySystem` read-only), `rts` (return claim), `damaged` (damaged/lost claim);
  `status` `Open`/`Replied` (your reply expected)/`Pending`/`Closed`; `claimResult`
  `Pending`/`Checking`/`Waiting`/`Appeal`/`Approved`/`Disapproved` (decided by Mengantar and
  the courier, no approve endpoint); `priority` `Medium`/`High`/`Urgent`; `isForceClosed` =
  locked after a full approval (reply → `TICKET_LOCKED`). Message `from`: `SELLER`,
  `MENGANTAR`, `EXPEDITION`, `SYSTEM`.

| Endpoint | Notes |
|---|---|
| `POST /ticket` | `courier`, `trackingId`, `type`, `category` (order), `priority` (order), `packageReceived` (`received`/`not_received`, claims), `message` 30–2,000 chars, `attachments` ≤ 9. Checks in order: order found → paid → has AWB → (claims) not Product Source → no ticket of that type → `rts`: not SPX, status `RTS`, package received → `damaged`: `DELIVERED`/`RTS`/lost/enabled. Duplicate → `409 TICKET_ALREADY_EXISTS` + `data.existingTicket`; concurrent request still running after ~10 s → `409 REQUEST_IN_PROGRESS` (retry). Late claim is created with `warning`. |
| `POST /ticket/attachment` | `multipart/form-data`, exactly one `file`: JPG/JPEG/PNG ≤ 2 MB, MP4/MOV ≤ 10 MB, checked by content. Returns a **public** `url`; only own uploads are accepted in `attachments`. 20/min and 200/24 h per account (refused requests count) → 429 + `Retry-After`. |
| `GET /ticket` | Filters `courier`, `ticketId`, `trackingId(s)` (≤ 100), `type`, `status`, `claimResult`, `category` (comma lists; repeated param → 400), `created*`/`updated*` (WIB date or zoned datetime; unzoned → 400; ≤ 6 months; default last 6 months by creation). `sort` `updatedAt`/`createdAt`, `asc` `1`/`-1`, `size` ≤ 100, `page` ≤ 100, `cursor` (same filters). page × size ≤ 1,500 without `courier`. Returns `data[]`, `total`, `nextCursor`. Archived tickets are not listed. |
| `GET /ticket/detail` | `ticketId` **or** `courier`+`trackingId`+`type`. Adds `messages[]`, `forceClosedReason`, claim deadlines (`YYYY-MM-DD` WIB), `isPastDeadline`. Archived tickets included; reading changes nothing. |
| `POST /ticket/reply` | `courier`, `trackingId`, `type`, `message` 5–2,000, `attachments` ≤ 9. Status → `Open` (→ `Closed` when the ticket's order status is `DELIVERED`); `Disapproved` → `Appeal`. Not idempotent. |
| `GET /ticket/summary` | Counts per type: `total`, `byStatus`, `order.prioritized`, claims `byClaimResult` + `approvedAmount`; cached 5 min per filter. |

Sync: poll `GET /ticket?updatedFrom=<last>&sort=updatedAt&asc=1` at most every 5 min per
account, follow `nextCursor`, keep the last `updatedAt` (inclusive: skip the repeat), read
changed tickets with the detail endpoint.
