# Identity Normalization & Advanced Matching Rules

Customer identity matching associates website conversions with Meta user accounts. High Event Match Quality (EMQ) relies on accurate normalization before SHA-256 hashing.

---

## What to Hash vs RAW Context

```text
RAW / UNHASHED FIELDS (DO NOT HASH):
- _fbp (Meta Browser Cookie)
- _fbc (Meta Click Cookie)
- client_ip_address (User IP)
- client_user_agent (User Agent String)

MUST BE NORMALIZED & SHA-256 HASHED:
- em (Email Address)
- ph (Phone Number)
- fn (First Name)
- ln (Last Name)
- ct (City)
- st (State / Region)
- zp (Zip / Postal Code)
- country (Country Code, e.g. "id", "us")
- external_id (First-Party Customer ID) — Meta says hashing is *recommended*, not required; this skill hashes it on both legs so Pixel and CAPI values match
```

Source: [Meta customer information parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters), accessed 2026-10-02.

---

## Normalization Implementation (TypeScript)

> **On Cloudflare Workers, Deno, or the browser, use WebCrypto — `node:crypto` needs the `nodejs_compat` flag and is the wrong default on an edge runtime.** Same normalization, async hash:
>
> ```typescript
> export async function sha256Hex(value: string): Promise<string> {
>   const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
>   return Array.from(new Uint8Array(digest))
>     .map((b) => b.toString(16).padStart(2, '0'))
>     .join('');
> }
> ```
>
> Hash the **same normalized source value on both legs**. A browser and server
> that hash different source values describe different people even when both
> hashes look valid. This is especially dangerous for phone normalization and
> `external_id`; they are separate identifiers and must not silently collapse
> into one permanent phone-derived hash.

```typescript
import { createHash } from 'crypto'; // Node runtimes only

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Normalizes email according to Meta standards:
 * - Strip leading/trailing whitespace
 * - Convert to lowercase
 */
export function normalizeEmail(email: string): string {
  const cleaned = email.trim().toLowerCase();
  return sha256Hex(cleaned);
}

/**
 * Normalizes phone number for Meta `ph`: country code + national number, digits only.
 * Meta: "Remove symbols, letters, and any leading zeros" and always include the
 * country code (so no '+'). Google Ads differs: it hashes '+E.164'.
 * - Strip non-digit characters
 * - Replace a national trunk '0' with the country code (default Indonesia '62')
 */
export function normalizePhone(phone: string, defaultCountryPrefix = '62'): string {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = defaultCountryPrefix + cleaned.substring(1);
  }
  return sha256Hex(cleaned);
}

/**
 * Normalizes name/city:
 * - Lowercase, strip punctuation, remove spaces
 */
export function normalizeText(text: string): string {
  const cleaned = text.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  return sha256Hex(cleaned);
}
```

---

## First-party browser identity

`_fbp` and `_fbc` are Meta-issued/browser attribution identifiers. Preserve them
raw, do not put them in URLs or logs, and read the latest same-origin cookie at
the server boundary whenever possible.

- `_fbp`: Meta's browser ID. The Pixel mints it.
- `_fbc`: Meta's click ID. Capture a valid `fbclid` landing as
  `fb.<subdomain_index>.<creation_time>.<fbclid>` before the Pixel loads.
  Exact rules are in the next section.
- Both: retain only for a deliberate first-party lifetime, then refresh from the
  current browser state; never hash them.

`external_id` is different: it belongs to the advertiser. Prefer an immutable
customer ID. If the flow has no account, mint a random first-party visitor ID
with Web Crypto, validate it server-side, retain it for a deliberate lifetime,
and SHA-256 hash it on both Pixel and CAPI. Never accept it from a URL, use an
order number, or send it raw to Meta. A phone-derived fallback may preserve an
upgrade path, but must be replaced by the durable advertiser identity.

## `fbc` rules (checked 2026-12-29)

Source: [ClickID and the fbp and fbc parameters](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/fbp-and-fbc).

- `creationTime` is **milliseconds**: when `_fbc` was stored, or when you
  **first** observed that `fbclid` if you store no cookie. `subdomainIndex` is
  `1` for `example.com`, `2` for `www.example.com`, and `1` when a server
  generates the value without saving a cookie.
- `fbclid` is case-sensitive. Never lowercase, trim or re-encode it.
- Write `_fbc` (90 days) only when it is absent or holds a **different**
  `fbclid`. Reopening the same ad link must not move `creationTime`.
- Send the most recent click. Meta recommends `fbc` on every server event.

Failures that unit tests usually miss:

| Failure | Cause | Fix |
| --- | --- | --- |
| Server `fbc` differs from the Pixel's `_fbc` for one click | Each landing is stored as a new row and the newest row's time is used | Send the cookie as it is when it holds the same click; else date the click from its first sighting |
| The first `ViewContent` after an ad click has no server `fbc` | Landing and view are two parallel requests, and `_fbc` does not exist until the Pixel's config has loaded | Read `fbclid` from the address of the page that sends the view |
| An old stored click beats a newer `_fbc` | Landings are recorded on some routes only | Compare times and send the newer click |

`fbp`: read the cookie when the event happens. The first server event of a new
visitor often has none, because the Pixel writes it later; omit it.

## Other customer parameters (checked 2026-12-29)

Source: [customer information parameters](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/customer-information-parameters).

- `country`: Meta asks to always include it, even when every customer is in one
  country. Lowercase ISO 3166-1 alpha-2, then SHA-256.
- `external_id` may also go through the Pixel: `fbq('init', ID, { external_id })`.
  Observed in `fbevents.js` 2.9.451 (not documented): a 64-hex value is sent
  unchanged, so a pre-hashed ID equals the server's hash. Re-check after a
  library change.
- `external_id` is user data. When consent separates ad storage from ad user
  data, leave it out of `init` after a user-data opt-out. `init` cannot be
  undone on a loaded page, so the change applies from the next page load.

## Email and absent fields

Hash a real email only after trim and lowercase. Never reuse a synthetic payment
provider email as customer identity. Omit an unavailable field entirely: an
empty-string hash, fabricated identity, or broad low-signal field set is worse
than no match key.

---

## Low key coverage: audit the data source before the hashing

When Events Manager reports a key's coverage (for example "ZIP code 0.66% of
total events"), the cause is usually a source value that is empty, not a broken
hash. Measure per key on your own queued payloads first (count events where the
raw source value is non-empty, by event name, over 7 days), then fix the source.
Field lessons (beranda-tani, 2026-12-13, 215 Purchase events):

- **The form never asks for it.** A landing-page COD form resolved the province
  from the edge and never asked for city or postal code, so 218 of 227 orders had
  neither and `ct`/`zp` were set on 5 events. Fix: capture the CDN's location for
  the buyer's own checkout request (Cloudflare `request.cf.city` and
  `request.cf.postalCode`) into the order's stored request context at order time,
  and use it only when the order has no address of its own (an address the buyer
  or an operator enters wins). Serve the same pair to the browser leg so both legs
  hash one value. An edge location is an estimate; never let it overwrite a typed
  address, and do not render it into cacheable HTML.
- **One-word names.** 121 of 215 buyers typed a single word, which sent no `ln`.
  Meta defines `ln` as the last name; for markets where one-word names are common
  (Indonesia), sending the single word as both `fn` and `ln` is a deliberate,
  owner-approved choice. Apply it in the one shared name splitter and in every
  inline copy (browser Purchase, Google Enhanced Conversions), with a test that
  fails when a copy drifts.
- **Delayed server events.** A Purchase sent by a cron, a payment callback or an
  operator action has no buyer request. Reuse the IP and user agent stored from
  the buyer's checkout request; never send the operator's, the cron's or the
  Worker's own address.

## IP diagnostics: which ones code can fix

- "Empty IP": the server never copied the visitor's IP. Read it from the CDN
  header for the buyer's request (`CF-Connecting-IP` on Cloudflare) and store it
  with the order for delayed events.
- "Server sending mismatched IP addresses" (fix text: "send the
  client_ip_address retrieved from customer interactions"): the server address
  differs from what the Pixel saw. First rule out your own causes: an operator or
  server address (look for one IP shared by many distinct buyers and user
  agents), Cloudflare Pseudo IPv4 (addresses in `240.0.0.0/4`), and a hostname
  without AAAA records (a dual-stack phone then reaches the store over IPv4 and
  facebook.com over IPv6). Once those are clean, the remaining mismatch comes from
  the buyer's network (dual-stack path choice, iCloud Private Relay, carrier NAT)
  and is not fixable server-side.
- "Update your IPv4 IP addresses to IPv6": the same checks; send IPv6 when the
  buyer's request arrived over IPv6.

---

## Event Match Quality evidence

EMQ is an Events Manager score from 1 to 10, not a threshold table that code can
guarantee. Do not promise an EMQ range, conversion uplift, CPA improvement, or
ROAS outcome from parameter coverage alone.

Measure separately:

1. browser emission and server ingress;
2. CAPI acceptance and event freshness;
3. browser/server deduplication key coverage and overlap;
4. EMQ per event in Events Manager;
5. business impact through a reconciliation, lift study, or approved experiment.

Local tests and browser smoke can prove payload construction and identity parity.
They cannot prove Meta acceptance, matching, attribution, or campaign impact.
