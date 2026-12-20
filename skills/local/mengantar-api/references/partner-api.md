# Mengantar partner onboarding — what can be said publicly

Mengantar offers approved partner platforms a separate API to register their own
users as Mengantar sellers and to read or rotate those sellers' Public API keys. Its
documentation is shared **privately** with partners under an agreement and is marked
"do not share outside your team". This repository is public, so this file records only
how to work with it safely. Get the documentation from the Mengantar contact; a
device-local snapshot may exist in `~/.config/ai-local/mengantar/`. Never copy its
endpoints, headers, signing layout, limits or error codes into a public file.

Last re-read 2026-12-20: partner docs still **2.2.0**, unchanged since the 2026-12-10
snapshot. Read the pages from the production docs host when the sandbox host does not
answer from your network; both serve the same docs.

## Rules for any integration

- **Secrets.** Partner ID is an identifier; the Partner Secret signs requests and is
  never sent, logged, or committed. Keep it in `secrets-env` / the platform secret
  store. Each seller's Public API key is a credential of that seller: store keys
  per seller, encrypted, never in shared logs.
- **Signing.** Each request is signed over its own method, path, exact body bytes
  and timestamp. Build the JSON string once, sign it, send that same string; a
  re-serialized body fails. Recompute the signature for every call and keep the
  server clock in sync.
- **Egress allowlist.** Production refuses calls from addresses not registered with
  Mengantar. Register production egress IPs before go-live and before changing hosts.
- **Host: verify, never follow redirects.** The base URL in the private docs and the host
  that actually serves the partner routes have differed (checked 2026-12-03 and again 2026-12-13 with an unsigned probe: the documented
  production host answered the routes with a 301 to another Mengantar host, while the docs
  pages redirected the opposite way). Point the client at the host that answers an unsigned
  probe directly with an auth refusal, keep `redirect: "manual"` (a followed 301 replays a
  signed POST as a GET to another host), and alert on any 3xx. The private SDK in `~/Projects/mengantar-partner`
  (0.2.0) sends `redirect: "manual"` and fails with a config error naming only the target origin.
- **Idempotent registration.** Registration is keyed on your own stable user id, so a
  timed-out call is retried with the same values, never as a new user.
- **Consent and ownership.** Registering creates a real seller account, with real COD
  money, in the user's name. Tell the user, obtain their agreement to Mengantar's
  terms on your side, register an email they actually read, and explain the first
  sign-in through "Lupa Password". Offer a paste-your-own-key path for users who
  already have a Mengantar account.
- **Key lifecycle.** A seller can rotate their key in Mengantar at any time; on an
  invalid-key response fetch the current key instead of re-registering. Rotating a
  key also replaces that seller's Webhook Secret.
- **Partner webhook (partner docs 2.1+).** One Webhook URL and one Webhook Secret per
  environment cover every seller the partner registered (not users who pasted their own
  key); Mengantar registers the URL on request and hands the secret over once. While it is
  registered, sellers' own webhook URLs are not used. Verify like the public seller webhook
  (HMAC over the raw body + timestamp, constant time), keep the secret separate from the
  Partner Secret, treat a delivery as a trigger to re-read the order, and keep polling
  `GET /order` as the reconciliation path (best effort, not resent). Test deliveries are
  marked; acknowledge them without acting. Exact headers and the body live in the private
  docs only.
- **Seller verification (partner docs 2.1+).** The seller list reports Mengantar's KYC
  outcome and whether email and phone are verified — outcome only, never documents.

TokoΦ implementation (2026-12-13, migration 0137): `apps/admin/app/api/public/mengantar/webhook`.

Before coding, read the private docs for exact endpoints, limits and error codes, and
confirm the account's environment (sandbox vs production) with the Mengantar contact.

## Partner discount split (owner rule, 2026-12-01)

The partner's per-courier discount is a **commercial term**, not public data. The numbers
live only in the device-local file `~/.config/ai-local/mengantar/partner-discount-terms.md`;
never copy them into this public repository, a product repository, code, a migration or
public marketing. What may be written anywhere is the rule:

- A Mengantar quote carries a **base** discount and, for some couriers, an **extra** discount
  (`discountPercent` and `discountExtraPercent` on the estimate).
- The platform takes its share from the **base** discount only; the **extra** always goes to
  the seller or gerai, applied **sequentially** on the already-discounted price, not added to
  the base percentage: seller price = normal × (1 − seller base) × (1 − extra).
- Derive the platform share as (seller price − Mengantar's actual charge read from the live
  estimate or order), never from a formula for Mengantar's side. Measured 2026-12-01 on the
  public estimate: Mengantar itself applies the extra ADDITIVELY to the normal tariff
  (J&T 17000 at 20 + 5 → 12750, not 12920), so the two computations differ.
  Re-measured on a second route the same day: J&T and SPX 21000 → 15750 (additive again).
- Platform share by product: **TokoΦ 10 points, GeraiExpress 5 points** of the base discount.
  The seller/gerai gets the rest of the base plus the whole extra Mengantar returned.
- The discount is per **service**, not per courier: lite and cargo services of the same courier
  return different bases. When a base is below the platform points, the platform takes
  `min(points, base)` and the seller base floors at 0 — the seller never pays above normal.
- Read `discountPercent` / `discountExtraPercent`; never derive a percent from (normal −
  special): some 0 % couriers return special = normal − Rp100, and one cargo service returned a
  special that does not match its own percent. Money follows the charged amount.
- Integer basis points; the seller price rounds up (discount rounds down). A negative platform
  share (Mengantar charged more than the seller price) is recorded and alerted, never clamped
  silently. The split covers the shipping tariff only, not COD fee or insurance.
- Cap the seller/gerai share per courier, per quote, at the discount Mengantar actually
  returned (`least(assigned, observed)`), so a courier quoted below the partner rate is never
  subsidised. Show the platform share as an estimate until the partner terms are confirmed in
  writing by Mengantar.
- Shares are Super Admin configuration (integer basis points, effective date, source, audit),
  never constants in code.
