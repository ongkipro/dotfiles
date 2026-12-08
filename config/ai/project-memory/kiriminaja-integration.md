---
name: kiriminaja-integration
description: "KiriminAja in TokoΦ is retired runtime (TokoΦ ships through Mengantar); kept: where the history lives and the API quirks worth knowing if KiriminAja is integrated again"
metadata: 
  node_type: memory
  type: reference
  originSessionId: a3473a68-f7cb-4f46-aa14-c07821480525
---

KiriminAja is no longer a runtime dependency of [[tokophi]]: the client,
webhook, keys and provider switch were removed, and shipping goes through each
store's Mengantar account. Only the static area tables (`kiriminaja_areas`,
`kelurahan`) and old order rows remain, read-only. Authority: the TokoΦ
repository (`AGENTS.md` shipping rules, `specs/docs/KIRIMINAJA.md`, ADR 0023 in
`specs/decisions/`).

API quirks learned during the integration, for any future KiriminAja work:

- The API router takes the **last path segment** as the endpoint name and the
  version prefix **varies per endpoint** (`v6.1/shipping_price`,
  `v2/get_address_by_name`, unversioned `province`/`tracking`). A uniform prefix
  fails with `Unable to find your endpoint target`. Take exact paths from the
  official Postman collection or the `kiriminaja/node` SDK, not from the portal.
- `order_id` must start with the account's registered prefix and is capped at
  **20 characters including the prefix**.
- `request_pickup` returns `awb: null` at first (the courier AWB arrives after
  pickup), so tracking and cancel of a fresh sandbox shipment fail by design.
- Quote `cost` can arrive as a string; instant orders send `shipping_costs`, not
  `total_price`.
