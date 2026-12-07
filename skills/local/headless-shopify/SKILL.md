---
name: headless-shopify
description: >-
  Shopify headless architecture, migration, or audit: suitability, domain split, Storefront API/tokens, CMS/policy parity, cart/checkout, Markets, caching. Not Hydrogen code, CLI, or Liquid.
---

# Shopify Headless Storefront Architecture

Use this skill when deciding whether a Shopify project should go headless, selecting between **Online Store 2.0 Liquid themes**, **Storefront Web Components**, **Hydrogen `2026.10+` / Classic Hydrogen**, or a **Bring-Your-Own-Stack Storefront API** architecture, or auditing cross-system boundaries (primary vs checkout domains, tokens, CMS/policy parity, Markets, Customer Accounts, custom data, Checkout UI Extensions, caching, and migration).

## Role & Specialist Boundaries

- **This skill (`headless-shopify`)**: Owns the headless suitability gate, Shopify authority matrix, primary domain (`<brand>`) vs checkout subdomain (`checkout.<brand>`) topology, Storefront API and Customer Account API token/client boundaries, live CMS/navigation/legal-policy Storefront API parity audits, Metaobject Section CMS and `$app:` custom data architecture, Checkout & Customer Account UI Extension (`2026-04+`) boundaries, and reversible Liquid-to-headless migration.
- **Not this skill**:
  - Store diagnostics (`shopify store info/list/auth/execute/bulk`), HTTP 402 frozen stores, Admin GraphQL catalog/CMS/policy population, or Liquid `shopify theme *` CLI -> `shopify-development`
  - Implementing Hydrogen routes, request handlers, `gql()` queries, observable stores, Oxygen caching, and GitHub CI/CD -> `hydrogen-development`
  - Online Store 2.0 Liquid themes (`sections/*.liquid`, `blocks/*.liquid`) or non-Shopify storefronts -> `storefront-development`
  - Buyer commerce journeys, filter/variant/cart UX contracts -> `storefront-ux`
  - Consent-aware Hydrogen analytics, Web Pixels, and ad signal engines -> `hydrogen-headless-tracking`
  - Technical SEO & canonical/indexation strategy -> `seo-website-builder`; security audits -> `application-security`; Core Web Vitals -> `web-perf`; browser verification -> `ui-validation`

---

## Core Architectural Rules (`2026-10`)

### 1. Suitability Gate & Surface Selection

1. **Challenge headless first**: Do not build a custom headless storefront when an Online Store 2.0 Liquid theme (`storefront-development`), Storefront Web Components (`<shopify-account>`, embedded buy widgets), or Checkout/Customer Account UI Extensions solve the business requirement with lower operational risk.
2. **Choose the right headless tier**:
   - **Hydrogen toolkit (`2026.10` line)**: Framework-agnostic storefront toolkit for React Router on Oxygen or another supported web framework. For an existing storefront, use its lockfile and the generation check in `hydrogen-development`; evaluating headless architecture does not require upgrading Classic Hydrogen.
   - **Bring Your Own Stack (Raw Storefront API `2026-10`)**: Reserve for native mobile apps, kiosks, or non-JS server runtimes.

### 2. Token, Client & Privacy Boundaries

1. **Private vs Public Storefront Clients**:
   - Use `type: 'private'` (`PRIVATE_STOREFRONT_API_TOKEN`) on the server with a real `buyerIp` (`oxygen-buyer-ip`, `cf-connecting-ip`, or `x-forwarded-for`) on `createShopifyRequestContext` so Shopify rate-limits per buyer rather than throttling your server IP.
   - Use `type: 'private_no_buyer_context'` only for module-scoped/build-time catalog reads with no buyer context.
   - Use `type: 'public'` with **no token** when testing against `mock.shop` (never pass `PUBLIC_STOREFRONT_API_TOKEN=""` as an empty string).
2. **Response Privacy Enforcement**:
   - Call `requestContext.applyResponseHeaders(response.headers, response.status)` on every framework response after committing session cookies. Any response setting cookies, touching Customer Account, or calling `cartHandlers.get()` (`2026.10.4+` unconditionally marks cart GET personalized) receives `Cache-Control: private, no-store` with `Oxygen-Cache-Control`/`*-Cache-Control` stripped; it also emits `Link: </.well-known/ucp>; rel="ucp"` and restores `429` `Retry-After` / `no-store` headers when `response.status` is passed.

### 3. `2026-10` Storefront & Customer Account Schema Invariants

1. **Storefront API (`2026-10`)**:
   - Query `Cart.discountApplications`, `CartDeliveryGroup.discountAllocations`, `CartDiscountAllocation.sourceDiscountApplication`, and `lineLevelOnly` (default `true`) on cart line `discountAllocations` instead of deprecated `Cart.discountAllocations`.
   - Keep cart metafield writes server-only (`metafieldsSet` / `cartMetafieldDelete`) on an app-owned POST route returning `{ userErrors }` followed by client `useCartActions().refresh()`.
2. **Customer Account API (`2026-10`)**:
   - Use two-letter uppercase `countryCode: CountryCode` on `CustomerAddress` and `CustomerAddressInput` (`territoryCode` is deprecated/omitted).
   - Query `Order.shippingLine { title }` instead of removed `Order.shippingTitle`, and never query removed `Customer.lastIncompleteCheckout` or `Checkout` types.
   - Sync cart buyer identity on login/logout by wiring `createCustomerSession` into both `createCartServerHandlers` and `createCustomerAccountServerHandlers`.

### 4. Online Store 2.0 Parity, Custom Data (`$app:`), and UI Extensions

1. **Metaobjects as Headless Theme 2.0 Section CMS**:
   - Model `Route` -> `Sections` (`section_hero`, `section_featured_products`, `section_featured_collections`, `section_rich_text`) in Shopify Admin Metaobjects and resolve them via single-round-trip inline fragments (`references/hydrogen-ui-ux-architecture.md`).
2. **App-Reserved Custom Data (`$app:`)**:
   - When pairing a headless storefront with a custom Shopify app, declare `[product.metafields.app.<key>]` and `[metaobjects.app.<type>]` in `shopify.app.toml` (mapping to the `$app:` prefix in GraphQL/Liquid) so definitions deploy atomically, survive uninstall, and can be read in Checkout UI Extensions via `useAppMetafields()` with zero network latency.
3. **Checkout & Customer Account UI Extensions (`2026-04+`)**:
   - Build extensions with `@shopify/ui-extensions/preact` and Polaris `<s-*>` web components (`<s-banner>`, `<s-stack>`, `<s-button>`, `<s-text>`). Always check `shopify.instructions.value.attributes.canUpdateAttributes` before calling `shopify.applyAttributeChange()`.

### 5. Primary Domain (`<brand>`) vs Checkout Domain (`checkout.<brand>`) & Live CMS/Policy Parity

1. **Dual-Host Same-Root Domain Topology (`<brand>` + `checkout.<brand>`)**:
   - Point the primary storefront domain (`<brand>`, e.g. `brand.com` / `www.brand.com`) to Hydrogen/Oxygen (or your headless edge host), and assign `checkout.<brand>` (e.g. `checkout.brand.com`, matching `PUBLIC_CHECKOUT_DOMAIN`) to Shopify Online Store / Checkout with `Shopify/hydrogen-redirect-theme` active (`/checkpoint` bot protection, `gift_card.liquid`, and B2B location handoff).
   - Keeping both hosts under the same registrable root domain preserves first-party cookies (`_fbp`, `_fbc`, `_ga`, Shopify's consent and session cookies) across `cart.checkoutUrl` and eliminates `.myshopify.com` `301` hops.
2. **CMS, Navigation & Legal Policy Parity Gate**:
   - Before cutover, query the live Storefront API to verify `pages`, `blogs` (`articles`), `menu(handle: "main-menu")` / `menu(handle: "footer")`, and `shop { privacyPolicy { body } refundPolicy { body } shippingPolicy { body } termsOfService { body } }` are non-null and published in Shopify Admin.
   - **Never fake missing pages, menus, or legal policies with hardcoded frontend copy**: Shopify Checkout footer links read directly from Admin `shopPolicies`, so frontend-only policies create legal drift and broken checkout links. Hand off missing Admin content/publications to `shopify-development`.

---

## Reference Routing Table

| Topic | Reference File |
| --- | --- |
| Suitability gate, surface selection, `<brand>` vs `checkout.<brand>` domain architecture, `$app:` custom data, and reversible migration | [`references/architecture-decisions.md`](references/architecture-decisions.md) |
| Token/client boundaries, `buyerIp`, `applyResponseHeaders` privacy guard, live CMS/menu/policy Storefront API parity audit, `2026-10` schema rules, and UI extension contracts | [`references/delivery-contract.md`](references/delivery-contract.md) |
| Progressive HTML-first variant/collection/cart primitives and Online Store 2.0 Metaobject Section CMS architecture | [`references/hydrogen-ui-ux-architecture.md`](references/hydrogen-ui-ux-architecture.md) |
| Verified `2026-12-07` package & API rows, `shopify.dev` URLs, and `@shopify/dev-mcp` retrieval workflow | [`references/official-sources.md`](references/official-sources.md) |

---

## Verification & Release Gate

1. Validate all Storefront and Customer Account GraphQL operations against `2026-10` (or pinned project version) using `npx hydrogen gql check --fail-on-warn` / `shopify hydrogen codegen` and `@shopify/dev-mcp` `validate_graphql_codeblocks`.
2. Run the live Storefront API parity query (`references/delivery-contract.md` §4) to prove active catalog publications, `menu`, `pages`, `blogs`, and all four `shop` legal policies resolve non-null without frontend mock fallbacks.
3. Confirm `Cache-Control: private, no-store` and stripped CDN cache headers on `/api/cart`, `/cart`, `/account/*`, and any response with `Set-Cookie`.
4. Prove end-to-end browse -> variant switch -> cart -> `cart.checkoutUrl` (`checkout.<brand>`) handoff in a real browser (`ui-validation`) before cutover, and ask for explicit approval before live deployment or bulk Shopify mutations.
