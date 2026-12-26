---
name: google-ads-signal-engine
description: >-
  Google Ads conversion signals: gtag/GTM/sGTM, Enhanced Conversions, Consent Mode v2, transaction_id dedup, gclid/gbraid/wbraid, COD vs prepaid, offline uploads via Data Manager API. Not Meta or TikTok signals. Triggers: google tag, gclid.
---

# Google Ads Signal Engine

An engineering operating system for reliable Google Ads conversion measurement, sitewide Google Tag (`gtag.js`) / GTM architecture, Consent Mode v2 compliance, Enhanced Conversions, Click-ID preservation, and offline CRM conversion uploads.

## Verify the API version before writing code

**Never hardcode a Google Ads API version from memory or from these notes.** Google ships a major version roughly quarterly and sunsets older ones on a published schedule; a version written down here rots fast. (These notes once said `v18+` while the shipping version was `v25`; on 2026-12-07 the latest was `v26.2` (2026-11-11, `google-ads@35.1.0`; `v26` launched 2026-10-14, projected sunset Nov 2027; `v27` projected Jan 2027).) **Developer tokens were sunset on 2026-09-09**: API access levels now belong to the Google Cloud project used for OAuth; the `developer-token` header is optional and ignored.

| Check | Where |
| --- | --- |
| Current Google Ads API version + sunset dates | `https://developers.google.com/google-ads/api/docs/release-notes` |
| gtag / Consent Mode parameters | `https://developers.google.com/tag-platform/gtagjs/reference` |
| Offline conversion / EC-for-leads upload path | `https://developers.google.com/google-ads/api/docs/conversions/upload-clicks` (banner) and `https://developers.google.com/data-manager/api` |

Pin it once in config, never inline across call sites.

### Offline uploads moved to the Data Manager API (verified 2026-10-02)

Google's upload-clicks guide states: "Starting **June 15, 2026**, UploadClickConversion requests will fail if the developer token hasn't previously sent requests to upload offline conversions or enhanced conversions for leads. Use the Data Manager API instead." New integrations therefore target the Data Manager API (`POST https://datamanager.googleapis.com/v1/events:ingest`); an existing Google Ads API uploader is a migration item, not a template. Google Ads Help also states that from June 2026 enhanced conversions for web and for leads became one on/off setting, and that from April 2026 Ads accepts user-provided data from tags, Data Manager, and API connections simultaneously. Re-read both pages before building; field names differ between the two APIs.

Data Manager limits (`2,000` `Event` / `10,000` `AudienceMember`), the missing retraction, the COD primary/secondary pattern, the formatter's `+081…` trap and the Shopify app behaviour are in [Enhanced Conversions → Data Manager facts](references/ENHANCED_CONVERSIONS.md#data-manager-facts-that-change-cod-design-2026-11-02). The verified `events:ingest` field contract (multi-source vs offline destinations, `operatingAccount`, consent enum, identifier minimum, address-all-four rule, v1.9 `call_info`/`lead_id`/`record_indices`, 14-day trial, session attributes) is in [Data Manager field contract](references/ENHANCED_CONVERSIONS.md#data-manager-eventsingest-field-contract-read-2026-11-12) (updated 2026-12-07).

## Core Philosophy

Smart Bidding (Target CPA, Target ROAS, Maximize Conversions) relies heavily on **conversion signal quality, value accuracy, and deduplication**. Sending incomplete or duplicated conversion data distorts bidding models and wastes ad spend.

$$\text{Google Ad Click (gclid, gbraid, wbraid)} \longrightarrow \text{Sitewide Tag / GTM + Consent Mode v2} \longrightarrow \text{Enhanced Conversions (Web & API)}$$

---

## 4 Core Questions Every Google Signal Must Answer

1. **What business action occurred?** — Correct Primary vs Secondary conversion action (`Purchase`, `Lead`, `QualifiedLead`).
2. **Did it produce valid economic value?** — Accurate `value`, ISO 4217 `currency` (e.g. `IDR`), and canonical `transaction_id`.
3. **Who performed it?** — First-party customer matching via Enhanced Conversions (`email`, `phone_number`, address).
4. **Where did the click originate?** — Preserved click identifiers (`gclid`, `gbraid`, `wbraid`) across sessions and subdomains.

## Configuration contract before code

Freeze the ownership of every Google conversion action before adding a tag:

| Concern | Contract |
| --- | --- |
| Direct Google tag | One valid `AW-…` tag ID plus one conversion label; both or neither |
| GTM | May own GA4/dataLayer handling, but must not fire the same Google Ads conversion action as the direct tag |
| `transaction_id` | Stable backend order identity; never blank, browser-minted, or a payment-provider attempt ID |
| Enhanced conversions | Real first-party data only; consent and account setup are prerequisites |
| Consent Mode | Actual policy by jurisdiction and CMP behavior, initialized before `config` or `event` |

Do not make direct Google Ads and GTM mutually exclusive merely because both are
configured: GTM may legitimately consume ecommerce events for GA4. The invariant
is narrower—exactly one owner fires each Google Ads conversion action. Two paths
to the same `send_to` double-count while every local tag check appears healthy.

Environment fallback is configuration, not a bypass. Validate its `AW-…` ID and
label with the same atomic rule as dashboard settings; disable a malformed pair
rather than emitting a broken `send_to`.

Never use a synthetic payment-provider email, unavailable identity field, or an
empty-string hash for enhanced conversions.

---

## Skill Reference Manifest

| Task | Read |
| --- | --- |
| Consent Mode v2 configuration (`ad_storage`, `ad_user_data`, `ad_personalization`) | [Consent Mode v2 Specification](references/CONSENT_MODE_V2.md) |
| Enhanced Conversions Web setup & Google Ads API Offline Uploads | [Enhanced Conversions & API](references/ENHANCED_CONVERSIONS.md) |
| `transaction_id` deduplication, dynamic value rules, and count settings | [Transaction ID & Deduplication](references/TRANSACTION_ID_DEDUPLICATION.md) |
| Preserving `gclid`, `gbraid`, `wbraid` across checkout and CRM funnels | [Click ID Preservation](references/CLICK_ID_PRESERVATION.md) |
| Google Product Category (`google_product_category`) & PMax AI feed optimization | [Google Product Category Feed](references/GOOGLE_PRODUCT_CATEGORY_FEED.md) |
| Master Advertising Taxonomy, Custom Labels, Schema.org & 12-Point System Audit | [Advertising Taxonomy & Feed Audit](references/ADVERTISING_TAXONOMY_AND_FEED_AUDIT.md) |

---

## Checklist: 10 Commandments of Google Signal Architecture

1. **Primary vs Secondary Goals**: Set only real revenue events (`Purchase`, confirmed `Lead`) as **Primary** conversion actions for bidding.
2. **Consent Mode v2**: Set defaults before `config` or `event`; scope them to the jurisdictions where the actual consent banner and policy apply, then update on the user's stored choice. Do not grant or deny globally by reflex.
3. **Unique `transaction_id`**: Always pass a non-empty canonical backend order ID for Purchase; omit the field for events that do not have one rather than sending an empty string.
4. **Enhanced Conversions**: Send only real first-party data, using the Google-account method selected in Ads and the applicable consent state. Normalize/hash phone as `+` E.164 and email according to Google's current rules.
5. **Preserve Click IDs**: Capture `gclid`, `gbraid`, `wbraid` upon landing page entry and pass them through session storage / database orders.
6. **Conversion ownership**: A direct Google tag or GTM owns a given Google Ads conversion action, never both.
7. **Clean Values**: Pass raw numeric `value` (e.g. `549000`) and standard uppercase `currency` (`IDR`, `USD`). Never pass formatted strings like `"Rp 549.000"`.
8. **Server / Offline Uploads**: Upload delayed COD deliveries or offline CRM sales (via the Data Manager API for new integrations) only when the API contract, conversion action, click identity, consent state, and timezone-qualified timestamp are known. A stored click ID makes this possible; it does not authorize a made-up offline conversion.
9. **Separate Analytics**: Keep GA4 engagement events separate from Google Ads conversion bidding goals.
10. **Reconciliation**: Periodically audit Google Ads reported conversions against backend accounting truth.

## Verification evidence ladder

Keep these outcomes separate:

| Layer | Proves | Does not prove |
| --- | --- | --- |
| Unit/contract test | Valid destination pair, numeric value, `transaction_id` presence, click-ID persistence | Google received a conversion |
| Browser smoke | Consent command order, tag bootstrap, direct event wiring | Google Ads processed or deduplicated it |
| Google Tag Assistant / conversion diagnostics | Tag implementation and destination diagnostics | Incremental business impact |
| Google Ads reporting | Recorded conversions and enhanced-conversion status | Correct revenue or causality |
| Reconciliation / approved experiment | Backend-to-Ads completeness and business impact | A universal CPA or ROAS uplift |

Enhanced conversions require the advertiser to enable the corresponding Google
Ads setting and accept applicable customer-data terms. A correct browser payload
can still be discarded when that account-side prerequisite is absent.

---

## Catalog identity

`id` in a Merchant Center feed is 1–50 characters of alphanumerics, underscores
and dashes. There is **no minimum length and no digits-only rule**; any code
enforcing one invented it. The binding rules are that an id is stable forever,
never reused — even for a deleted product — and identical to what the conversion
and remarketing tags send.

Grouped variants need more than a shared `item_group_id`: Google requires them to
be distinguishable by `color`, `size`, `material` or `pattern`. A group submitted
without one is a common outright disapproval, and it will not surface as an error
in your own tests.

Derivation, grain, and the verification method are shared with Meta and are
documented once, in `meta-ads-signal-engine` → "Catalog identity: the id that
must match". Do not restate them here.

## Sources (accessed 2026-10-02; versions/Data Manager re-checked 2026-12-26)

- Google Ads API versions (`v26_3` latest via `google-ads` 35.2.0 on 2026-12-09; re-check sunset dates before pinning): https://developers.google.com/google-ads/api/docs/sunset-dates
- Developer token sunset (2026-09-09): https://developers.google.com/google-ads/api/docs/api-policy/developer-token
- Data Manager limits and conversion adjustments: https://developers.google.com/data-manager/api/devguides/limits
- Shopify integration via Data Manager: https://support.google.com/google-ads-data-manager/answer/15496063
- Upload click conversions (Data Manager banner, `yyyy-mm-dd HH:mm:ss+|-HH:mm`, `consent` field, gclid+gbraid guidance): https://developers.google.com/google-ads/api/docs/conversions/upload-clicks
- Data Manager API REST surface (`events:ingest`): https://developers.google.com/data-manager/api/reference/rest
- Enhanced conversions settings changes (April/June 2026): https://support.google.com/google-ads/answer/16884284
- Enhanced conversions normalization (Gmail dots/plus, `+E.164`): https://developers.google.com/google-ads/api/docs/conversions/enhanced-conversions/web
- iOS click IDs (gbraid web-to-app, wbraid app-to-web): https://support.google.com/google-ads/answer/10417364
- Consent mode (region precedence, `wait_for_update`): https://developers.google.com/tag-platform/security/guides/consent and basic vs advanced: https://developers.google.com/tag-platform/security/concepts/consent-mode
- EU user consent policy scope (EEA, UK, Switzerland): https://www.google.com/about/company/user-consent-policy/

No official Google agent skill for Ads measurement was found on GitHub on that date; nothing borrowed.
