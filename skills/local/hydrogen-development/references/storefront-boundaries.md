# Hydrogen Storefront Boundaries: Domains, Tokens, Authority & Parity

Cross-system boundaries a Hydrogen storefront must settle before cutover. Merged from the retired Shopify headless architecture skill on 2026-12-09; sources last verified 2026-12-07 against `shopify.dev` and `@shopify/hydrogen@2026.10.4`. Request-context, cache-header, and schema rules live in [`hydrogen-2026-10-architecture.md`](hydrogen-2026-10-architecture.md) and [`commerce-platform-boundaries.md`](commerce-platform-boundaries.md); this file only adds what those do not carry.

## 1. Primary Storefront (`<brand>`) vs Checkout Subdomain (`checkout.<brand>`)

Never leave a production storefront handing shoppers off to `<shop>.myshopify.com/checkouts/...`, or put Hydrogen on `shop.<brand>` while marketing breaks cookies on another root domain.

| Hostname | Target / DNS | Shopify Admin Target | Responsibility |
| --- | --- | --- | --- |
| `brand.com` (+ `www.brand.com` 301) | Oxygen (`shops.myshopify.com` / Oxygen A+CNAME) | **Hydrogen Storefront** (primary custom domain) | All buyer-facing SSR routes (`/`, `/collections/*`, `/products/*`, `/pages/*`, `/blogs/*`, `/policies/*`, `/cart`, `/account/*`, `/sitemap.xml`). |
| `checkout.brand.com` | `CNAME -> shops.myshopify.com` | **Online Store / Checkout** (`PUBLIC_CHECKOUT_DOMAIN`) | Authoritative `cart.checkoutUrl` destination, Shop Pay / accelerated wallets, `/checkpoint` flash-sale bot protection, `gift_card.liquid`, and Customer Account OAuth endpoints. |

- Keep `Shopify/hydrogen-redirect-theme` active on `checkout.brand.com` with `settings.storefront_hostname = "https://brand.com"` so accidental visits to `checkout.brand.com/` redirect to `brand.com` without breaking `/checkouts/*`, `/checkpoint`, or `/gift_cards/*` (theme behavior: [`seo-environments-launch.md`](seo-environments-launch.md)).
- Both hosts share the same eTLD+1 (`brand.com`), so first-party cookies (`_fbp`, `_fbc`, `_ga`, Shopify's consent and session cookies) survive the `cart.checkoutUrl` handoff with no cross-domain linker and no `.myshopify.com` `301` hop. Attribution details -> `hydrogen-headless-tracking`.

## 2. Token & Client Exposure

Client types, `buyerIp`, and `applyResponseHeaders` mechanics are in [`hydrogen-2026-10-architecture.md`](hydrogen-2026-10-architecture.md). The exposure boundary per credential:

| Client / Token | Exposure | Guardrail |
| --- | --- | --- |
| **Private Storefront Token** (`PRIVATE_STOREFRONT_API_TOKEN`, `type: 'private'`) | Server-only (`server.ts`, framework middleware, loaders/actions). Never bundled into browser code. | Pass a real `buyerIp`. |
| **Private No-Buyer-Context Client** (`type: 'private_no_buyer_context'`) | Server-only / build-time SSG / cron jobs / sitemaps. | Omit `buyerIp`; never use for buyer-specific cart, personalized pricing, or authenticated queries. |
| **Public Storefront Token** (`PUBLIC_STOREFRONT_API_TOKEN`, `type: 'public'`) | Safe for client or server; omit the token completely when pointing at `mock.shop`. | Never set `PUBLIC_STOREFRONT_API_TOKEN=""` (the `2026.10` client rejects empty strings). |
| **Customer Account API Client** (`PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID`, `@shopify/hydrogen/customer-account`) | OAuth 2.0 + PKCE (`2026-10`). | Tokens live only in the signed `HttpOnly; Secure; SameSite=Lax` session cookie (`WritableCustomerSessionManager`). |

Keep Storefront field selection bounded (`first: <= 50`, explicit fragments, no unbounded nested connections).

## 3. Commerce Authority & Mirrors

- Shopify is the sole authority for catalog, localized money, inventory, cart (`Cart`), discounts (`discountApplications`), checkout (`checkoutUrl`), and orders. No client store or external CMS may become a second authority for price, inventory, discounts, or order state.
- If an external search or CMS indexes Shopify products, state the webhook sync trigger (`products/update`, `inventory_levels/update`), the stale-data ceiling, and the request-time Shopify verification before checkout.
- App-reserved custom data (`$app:` definitions in `shopify.app.toml`) vs merchant-owned namespaces -> `shopify-development`.

## 4. CMS, Navigation & Legal Policy Parity Audit

Before launch or sign-off, run this against the live Storefront API (`/api/2026-04/graphql.json` or `/api/2026-10/graphql.json`) to prove catalog publications, menus, pages, blogs, and legal policies exist in Shopify Admin instead of being faked in frontend JSX/JSON:

```graphql
query HeadlessStorefrontParityAudit($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
  shop {
    name
    primaryDomain { host url }
    privacyPolicy { handle title body }
    refundPolicy { handle title body }
    shippingPolicy { handle title body }
    termsOfService { handle title body }
  }
  mainMenu: menu(handle: "main-menu") { id items { title url } }
  footerMenu: menu(handle: "footer") { id items { title url } }
  products(first: 10) { nodes { id handle title availableForSale } }
  collections(first: 20) { nodes { id handle title } }
  pages(first: 50) { nodes { id handle title } }
  blogs(first: 10) { nodes { id handle title } }
}
```

- **Hard gate**: if any required legal policy (`privacyPolicy`, `refundPolicy`, `shippingPolicy`, `termsOfService`), `mainMenu`, or institutional `pages` node returns `null` while the frontend renders hardcoded placeholder text, fail the audit and route to `shopify-development` (`shopify store execute`) to populate and publish the authoritative records in Shopify Admin.
- **Why**: Shopify Checkout footer links read directly from Admin `shopPolicies`, so frontend-only policies create legal drift and broken checkout links.

## 5. Checkout & Customer Account UI Extensions (`2026-04+`)

Checkout is Shopify-hosted; customize it with extensions, never with storefront code.

- Target `2026-04` or later using `@shopify/ui-extensions/preact` and Polaris `<s-*>` web components (`<s-banner>`, `<s-stack>`, `<s-button>`, `<s-text>`).
- Before calling `shopify.applyAttributeChange()`, `applyNoteChange()`, `applyDiscountCodeChange()`, or `applyCartLinesChange()`, check `shopify.instructions.value.attributes.canUpdateAttributes` (or the corresponding instruction flag), which can be `false` on accelerated wallets (Shop Pay, Apple Pay) or B2B checkouts.
- Declare `network_access = true` under `[extensions.capabilities]` in `shopify.extension.toml` before external `fetch()` calls, and prefer `useAppMetafields()` (`$app:` reserved metafields) to read data in checkout with zero network latency.
- **`2027-01` breaking change**: `owner_type` is optional in `2026-10` and mandatory (deploy-blocking) in `2027-01` on every `[[extensions.metafields]]` / `[[extensions.targeting.metafields]]` declaration (`https://shopify.dev/changelog/posts/metafield-owner-types-required-for-checkout-and-customer-account-ui-extensions`).

## 6. Liquid-to-Hydrogen Cutover & Rollback

- Inventory existing Liquid URLs, `?variant=<id>` deep links, `filter.v.*` collection URLs, `/cart/{id}:{qty}` permalinks, `/cart.js` AJAX consumers, redirects, feeds, pixels, and theme app embeds before cutover (what Hydrogen preserves natively: [`commerce-platform-boundaries.md`](commerce-platform-boundaries.md)).
- Rollback means restoring the previous route and measurement path without invalidating active carts, breaking `checkoutUrl` handoffs, or serving duplicate canonical URLs.

## Sources

- Headless overview: `https://shopify.dev/docs/storefronts/headless/overview`
- Storefront GraphQL API reference: `https://shopify.dev/docs/api/storefront/latest`
- Customer Account GraphQL API reference: `https://shopify.dev/docs/api/customer/latest`
- Custom data (metafields & metaobjects): `https://shopify.dev/docs/apps/build/custom-data`
- Redirect theme: `https://github.com/Shopify/hydrogen-redirect-theme`
