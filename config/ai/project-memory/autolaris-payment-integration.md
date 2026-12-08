---
name: autolaris-payment-integration
description: "AutoLaris fee behaviour observed in TokoΦ: /submit total equals grand_total (provider fee nets against settlement) while create_payment adds the admin fee to the buyer total; the API contract lives in the autolaris-h2h skill"
metadata: 
  node_type: memory
  type: reference
  originSessionId: a3473a68-f7cb-4f46-aa14-c07821480525
---

API contract, channels and flows are owned by the `autolaris-h2h` skill; TokoΦ implementation history is in the repository (`BUILD-LOG.md`, `DECISIONS.md`, client in `packages/lib/src/autolaris.ts`). See [[tokophi]].

One observed difference the skill does not spell out (live probe, 2026-08-24): on `POST /api/h2h/create_payment` the response `total = amount + admin` (the provider admin fee is added to what the buyer pays), while on `POST /api/h2h/submit` `total` equals `grand_total` and the provider fee nets against settlement instead. Re-probe before relying on it for money math. The vendor field really is spelled `courir_id`.
