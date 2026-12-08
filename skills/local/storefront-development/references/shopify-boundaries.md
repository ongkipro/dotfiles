# Shopify Implementation Boundaries

> Verified 2026-12-07. Re-check the linked official sources before using a
> plan entitlement, target, API field, limit, version, or migration date.

## Identify the architecture first

- **Hosted theme:** Liquid, Online Store routes, section rendering, locale-aware
  Ajax Cart API, theme editor, and Shopify-hosted checkout.
- **Headless:** Storefront API, framework/server runtime, application-owned
  cache and cart UI, and Shopify-provided checkout URL.
- **Checkout/customer-account extension:** target-specific API and Polaris web
  components inside a platform-owned surface.

Do not import Ajax Cart conventions into a headless storefront or assume a
theme can call Storefront API cart mutations without an explicit architecture.

## Hosted theme

- Render essential identity, price, availability, variant form, cart route, and
  navigation in server HTML where the platform permits.
- Use locale-aware Ajax API URLs. Respect the response type and section
  rendering contract; do not parse returned HTML with regex.
- Treat sections as merchant-configurable composition. Validate missing,
  reordered, duplicated, and partially configured blocks.
- Theme JavaScript must tolerate Shopify Theme Editor section load/unload and
  avoid duplicate listeners or module-global commerce state.
- Prefer Shopify's current theme tooling and check Theme Store requirements
  separately. New Theme Store themes currently use Skeleton as the starting
  point rather than deriving from Dawn or Horizon.

## Headless

- Pin an explicit Storefront API version supported by the project.
- Create and mutate carts through Storefront API and reconcile from returned
  cart data and `userErrors`.
- Cart IDs can contain a secret key protecting buyer data. Never expose that
  secret in public/shareable URLs, analytics, logs, or client-visible errors.
- Retrieve a current backend-provided checkout URL at handoff; do not construct
  or cache one indefinitely.
- Keep server authorization and pricing authority outside client state.

## Product and cart

- Variant resolution and selection-alignment rules: [Shopify storefront
  boundary](../../storefront-ux/references/shopify-boundary.md), "Product and variant specifics".
- Hosted-theme cart lines may require Shopify line keys because properties or
  selling plans can distinguish lines sharing a variant. Storefront API carts
  use their returned cart-line IDs.
- Treat shipping, tax, duties, currency conversion, discounts, inventory, and
  some totals as subject to checkout reconciliation.
- Report cart limits and partial failures at the affected line. Confirm current
  line-count and mutation-input limits before designing a bulk workflow.

## Checkout technologies and availability

The availability table (which plan can use which checkout technology), what
Checkout UI extensions do not grant, and market-override remounts live in
[Shopify storefront boundary](../../storefront-ux/references/shopify-boundary.md), "Checkout surfaces: who can customize
what". Persist required state across activations with the platform-supported
mechanism. The `owner_type` requirement on extension metafield declarations
(mandatory in API version `2027-01`) lives in
[Hydrogen storefront boundaries](../../hydrogen-development/references/storefront-boundaries.md),
section 5.

On Thank You (`purchase.thank-you`), order creation may not yet be complete,
although an order ID is available. On Order Status
(`customer-account.order-status`), the order is available. Do not assume the
same data lifecycle for both targets.

## Accelerated checkout

- Dynamic checkout / accelerated Buy now is a separate path that may bypass
  cart review.
- Use the platform integration and branding. Do not clone, recolor, relabel, or
  intercept branded payment controls as ordinary theme buttons.
- Do not promise accelerated checkout availability; it varies by store,
  market, device, browser, product, payment method, and buyer context.

## Tracking and migration boundaries

- Web Pixels and app/customer-event integrations are the supported tracking
  direction; never paste arbitrary scripts into checkout assumptions.
- Sunset dates (`checkout.liquid`, additional scripts, Thank You/Order Status
  script tags, Shopify Scripts, storefront-wide Script Tags) live in
  [Shopify storefront boundary](../../storefront-ux/references/shopify-boundary.md), "Deadlines and dead paths". Use Shopify
  Functions where the required API and plan support the use case; migrate
  storefront UI to Theme App Embed Blocks and tracking to Web Pixels.

## Customer accounts

- Terminology, the legacy deprecation date, and the Customer Account API model
  live in [Shopify storefront boundary](../../storefront-ux/references/shopify-boundary.md), "Customer accounts".
- Verify migration consequences before removing legacy theme files.
- Pin an explicit Customer Account API version and keep token handling outside
  presentation components.

## Never

- Reimplement Shopify checkout, payment collection, or order authority in
  storefront code.
- Expose checkout/cart secrets, access tokens, personal data, or payment data in
  URLs, logs, analytics, browser storage, or errors.
- Claim checkout customization from a store plan without verifying the exact
  target and technology.
- Treat a checkout redirect, client callback, or Thank You render as sufficient
  evidence of finalized order state.
