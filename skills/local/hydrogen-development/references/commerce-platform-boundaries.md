# Shopify Commerce Platform Boundaries in Hydrogen (2026-10 & Classic)

## Markets, Localization, and `@inContext` (`hydrogen-markets`)

- **Automatic `@inContext` injection in Hydrogen `2026.10+`**:
  - `createShopifyRequestContext({ request, i18n, buyerIp })` resolves the request's active `country` (`CountryCode`) and `language` (`LanguageCode`). Pass a `defineShopifyI18n` definition so the locale is matched from the URL; a fixed `{ country, language }` still works but is deprecated and skips URL matching.
  - `storefrontClient.graphql()` automatically injects `country` and `language` variables from `requestContext.locale` into any `gql()` query declaring `($country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language)` unless explicitly overridden in `variables`. Only those exact types are injected; a same-named variable of another type (`$country: String`) is left to the caller.
- **Three Market URL Strategies**:
  1. **Subfolders** (`/fr-ca/products/...` via `($locale).*` routes): Parse the first path segment against supported locales; declare the locales once with `defineShopifyI18n({ routing: { type: 'pathname', locales } })` rather than parsing the segment by hand (route templates stay prefix-free, and Hydrogen prepends `requestContext.locale.pathPrefix` itself); wrap the client tree in `<LocaleProvider>` (`useLocale`, `2026.10.4+`) so cart and predictive-search requests automatically target `/fr-ca/api/cart`, `/fr-ca/api/predictive-search`, and `/fr-ca/search`; use `getHtmlLang(locale.language)` for `<html lang>` (`PT_BR` -> `pt-BR`, `ZH_TW` -> `zh-Hant`); redirect invalid prefixes (`404`) and keep canonical/alternate `hreflang` tags aligned.
  2. **Domains / Subdomains** (`ca.example.com`, `example.fr`): use `defineShopifyI18n({ routing: { type: 'domain', locales: [{ language, country, hostname }] } })`; the match is exact on hostname, and unknown hosts (localhost, preview URLs) resolve to `defaultLocale`. Because `2026.10.4+` publishes configured locales in `GET /__shopify/hydrogen/manifest.json`, keep unreleased or staging hostnames out of domain-routed `defineShopifyI18n`.
  3. **Cookie / Session Selector & Automatic Cart Market Sync (`2026.10.4`, `e290fd0`)**: Read the chosen country/language from a cookie or `sessionManager`; when a buyer switches markets, redirect to the canonical URL for the chosen market with `getLocalizedHref(...)` instead of resolving the locale from a cookie on the server (the URL is the only input to locale resolution). As of `2026.10.4` (`e290fd0`), the cart GET handler **automatically runs `cartBuyerIdentityUpdate`** to align `buyerIdentity.countryCode` with `requestContext.locale.country` whenever they diverge (fixing checkout-address currency lock-in, echoing `email`/`phone`, preserving the customer access token, and skipping B2B carts); the default `CartFragment` and `CartData` now include `buyerIdentity { countryCode email phone purchasingCompany { location { id } } }`. (Prior to `2026.10.4`, cart handlers did not sync `countryCode` automatically.)
- **Geo-IP Country vs Market Language Pairing**:
  - Shopify Markets binds enabled languages per country. Passing `@inContext(country, language)` where `country` does not enable `language` causes the Storefront API to silently fall back to the default store language (e.g., `CF-IPCountry: ID` with `language: AR` returning English). Apply a geo-IP `country` header only when that country's market supports the active domain/subfolder `language`; otherwise map the route to a market country where that language is enabled.
- **Multi-Locale SEO Field Truthiness**:
  - Trust non-empty `.trim()` values from Shopify `seo.title` and `seo.description` across all locales; do not gate them behind English character-length floors (such as `120–158` chars), which reject valid concise Arabic (`85–115` chars) and Indonesian descriptions.
- **Currency & Price Invariants**:
  - Render every price from the Storefront API's localized `MoneyV2` response via `formatMoney(money, { locale })` (`2026.10+`) or `<Money>` (Classic). Never multiply prices by client-side exchange rates.

## Customer Account API, Session Storage & Cart Identity Sync (`hydrogen-customer-account`)

- **OAuth 2.0 + PKCE via `@shopify/hydrogen/customer-account` (`2026.10+`)**:
  - Create a cookie-backed `WritableCustomerSessionManager` (`getSessionOrigin`, `getSessionItem`, `setSessionItem`, `removeSessionItem`, plus `commit()` returning `Set-Cookie` with `HttpOnly; Secure; SameSite=Lax; Path=/`).
  - Wire `const customerSession = createCustomerSession({ sessionManager, customerAccountClient })` into both `createCartServerHandlers({ customerSession })` and `createCustomerAccountServerHandlers({ customerSession, cartServerHandlers: cartHandlers })`.
  - Register `customerAccountHandlers` in `handleShopifyRoutes({ handlers: [cartHandlers, customerAccountHandlers] })`. It owns `/account/login`, `/account/authorize`, `/account/refresh`, `/account/logout`, and (`2026.10.4+`) `GET /account/widget-data` (`CUSTOMER_ACCOUNT_WIDGET_DATA_PATH`).
  - Always use plain `<a href="/account/login">` (optional `marketing_consent` param or `prepareLoginUrl(..., { marketingConsent })`) and `<form method="post" action="/account/logout">` so requests hit the server handler instead of client-side router navigation.
  - Call `requestContext.applyResponseHeaders(response.headers, response.status)` on every response so authenticated, `Set-Cookie`, and cart-GET responses receive `Cache-Control: private, no-store` with CDN caching headers stripped (and `429` headers restored).
- **2026-10 Customer Account Schema Rules**:
  - Use `countryCode: CountryCode` (two-letter uppercase, e.g. `'ID'`, `'MY'`, `'US'`) on `CustomerAddress` and `CustomerAddressInput` (`territoryCode` is deprecated/omitted).
  - Read `Order.shippingLine { title }` instead of removed `Order.shippingTitle`.
  - Do not query removed `Customer.lastIncompleteCheckout` or `Checkout` types.
- **Web Component Option (`<shopify-account>` & `ShopifyAccount`)**:
  - When using Shopify's hosted account menu web component, render `<ShopifyAccount>` (`@shopify/hydrogen/react` or `/vue`, `2026.10.4+`) paired with `<ShopifyScripts account />` so `https://cdn.shopify.com/storefront/web-components/account.js` loads and hydrates from `GET /account/widget-data` (`CUSTOMER_ACCOUNT_WIDGET_DATA_PATH`), with optional sign-in `marketingConsent` support.

## Online Store 2.0 (Theme 2.0) & Liquid Coexistence Boundaries

- **What Hydrogen shares with Online Store 2.0**:
  - **Standard Storefront Events & Actions (`window.Shopify.actions`)**: Hydrogen `2026.10+` implements the same browser contract (`shopify:cart:lines-update`, `window.Shopify.actions.openCart()`, plus `2026.10.4+` `<ProductView>`/`<CollectionView>` `<shopify-view-event>` dispatching `shopify:product:view` and `shopify:collection:view`) that Liquid themes use, so compatible storefront apps and shopping agents work across both.
  - **URL, Filter & Variant Parity**: `handleShopifyRoutes` redirects Liquid `?variant=<numeric_id>` URLs (`302`) to canonical option query params, serves `/cart/{variantId}:{qty}`, `/buy/{variantId}:{qty}`, and `/cart.js` / `/cart/add.js`, and `parseCollectionParams` uses Liquid's `filter.v.*` and `sort_by` URL parameters.
  - **Cart Cookie Sharing**: During incremental migration between a Liquid theme and Hydrogen on the same root domain, carts are shared via cookie only for products published to **both** the Online Store and Hydrogen channels.
- **What Hydrogen replaces**:
  - `.liquid` templates, `sections/*.liquid`, `blocks/*.liquid`, and `settings_data.json` do not run in Hydrogen. Replace theme sections with **Metaobject-driven Dynamic Sections** (`references/dynamic-pages-architecture.md`) and app-owned `$app` custom data definitions (`shopify.app.toml`).
  - Admin-installed ScriptTag / Theme App Embeds that depend on Liquid DOM hooks must be replaced with Storefront API queries, Customer Privacy / Web Pixels, or Checkout & Customer Account UI Extensions (`@shopify/ui-extensions` `2026-04+` Polaris web components `<s-*>`).

## Advanced Merchandising: Bundles, Combined Listings, Subscriptions, and B2B

- **Combined Listings**: When an option value points to a different parent/child product (`value.handle && value.handle !== product.handle`), render a cross-product `<a href>` using `buildProductSelectionSearchParams({ searchParams, options: value.selectedOptions })` so option state and non-option query params survive the product transition.
- **Product Bundles**: Query `ProductVariant.requiresComponents` and `components(first: ...)`, and render `CartLine` component breakdowns (`line.lineComponents` when using custom `CartFragment` on `createCartServerHandlers({ fragment })`).
- **Subscriptions (`SellingPlanGroups`)**: Query `sellingPlanGroups` and `sellingPlanAllocations` on `Product` / `ProductVariant`, pass `sellingPlanId` on cart line additions/updates, and render recurring price summaries from `SellingPlanCheckoutCharge`.
- **B2B (`purchasingCompany`)**: Authenticate via Customer Account API, sync `buyerIdentity.purchasingCompany` on the cart, and read company-specific catalog prices, quantity rules (`quantityRule { minimum maximum increment }`), and volume pricing breaks (`quantityPriceBreaks`) from `@inContext` Storefront queries.
