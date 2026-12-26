# Hydrogen 2026-10 Architecture & Packaged Skills Reference

Last verified 2026-12-26 against `@shopify/hydrogen@2026.10.5` (`latest` on npm; its published `.d.mts` types, bundled skills and `CHANGELOG.md`), `@shopify/mini-oxygen@4.5.0`, `https://shopify.dev/docs/storefronts/hydrogen`, and `https://shopify.dev/docs/storefronts/hydrogen/migrate`. Sections written against `2026.10.1`–`2026.10.4` were rechecked; breaking and notable changes through `2026.10.5` are listed in section 0.

Starting with `2026.10.0` (promoted to npm `latest` in October 2026; `2026.4.x` is now labeled **Legacy Hydrogen** on `shopify.dev`), `@shopify/hydrogen` is a **framework-agnostic storefront toolkit and server-handler library** rather than a framework wrapper that owns your server entry and build. Your framework (React Router 7 with `future.v8_middleware: true` on RR 7.x only, Next.js App Router, Astro, Nuxt, SvelteKit, or SolidStart) owns routing, rendering, and builds; Hydrogen provides per-request context, Storefront/Customer Account GraphQL clients, pre-router and post-404 request handlers, observable client stores, and Shopify Standard Actions.

---

## 0. What changed between `2026.10.1` and `2026.10.5` (verified 2026-12-26)

### `2026.10.5` & `@shopify/mini-oxygen@4.5.0` (verified 2026-12-26)
- **App Proxy handlers (`2026.10.5`)**: New `createAppProxyServerHandlers()` proxies Shopify app-proxy paths (`/apps/*`, `/a/*`, `/community/*`, `/tools/*`) on headless storefronts (opt-in; pass `personalized: true` for customer-specific pages).
- **Security fix (`@shopify/mini-oxygen@4.5.0`)**: MiniOxygen no longer opens the `workerd` inspector socket when `debug` is `false` (the default for dev and preview servers); prefer `@shopify/mini-oxygen >= 4.5.0`. `4.5.0` also exposes a validated `compatibilityDate` option directly on `oxygen({ compatibilityDate: 'YYYY-MM-DD' })`.

### `2026.10.4` (2026-12-01) — Breaking Cache, Cart, Proxy & New APIs
- **CRITICAL — `cartHandlers.get()` unconditionally marks responses personalized (`1d8f2e3`, `b846983`)**: Calling `cartHandlers.get()` now always marks the response personalized (`Cache-Control: private, no-store`, strips `Oxygen-Cache-Control`/`*-Cache-Control`). **Do NOT call `cartHandlers.get()` in the root loader** — it breaks full-page caching on every route! Read the cart **only** in the `/cart` route loader to seed `<CartProvider>` there; on all other routes let `<CartProvider>` fetch `/api/cart` in the browser (cart mutations submitted before or during initial load now queue and apply onto the loaded cart: `b846983`, `c7019f0`).
- **Automatic cart market/country sync (`e290fd0`)**: The cart GET handler now runs `cartBuyerIdentityUpdate` automatically to align `buyerIdentity.countryCode` with `requestContext.locale.country` whenever they diverge (fixing checkout-address currency lock-in, echoing `email`/`phone`, preserving the customer token, and skipping B2B carts). Default `CartFragment` and `CartData` now include `buyerIdentity { countryCode email phone purchasingCompany { location { id } } }`.
- **UCP `Link` header & Next.js `proxy.ts` trap (`af55496`)**: `applyResponseHeaders()` now emits `Link: </.well-known/ucp>; rel="ucp"` on every response (except `*.myshopify.dev` Oxygen previews). In Next.js, calling `applyResponseHeaders()` directly on `NextResponse.next()` in `proxy.ts` causes Next.js to drop route handler `Link` headers; use the save-and-restore `applyProxyResponseHeaders()` pattern from `examples/nextjs` (and mark page responses personalized if `AppShell` reads cart, `1d8f2e3`).
- **`@shopify/mini-oxygen@4.4.0` `compatibilityDate` shift (`6127d88`)**: The Oxygen Vite plugin now sets `compatibilityDate` from its bundled Workers runtime (`2026-07-30` in `4.4.0`) instead of Hydrogen's CalVer (`2026-10-01`). Configure `compatibilityDate` explicitly if your storefront relied on `2026-10-01`.
- **Multi-locale client routing (`ec8d17d`, `96a5529`)**: New `LocaleProvider` and `useLocale` (`@shopify/hydrogen/react`, `/vue`) fix subfolder-prefixed cart and predictive-search endpoints (`/fr-ca/api/cart`, `/fr-ca/api/predictive-search`, `/fr-ca/search`); `configureCartEndpoint` now works with React/Vue providers; new `getHtmlLang(locale.language)` converts Shopify codes (`PT_BR` -> `pt-BR`, `ZH_TW` -> `zh-Hant`).
- **Hosted `<shopify-account>` server integration (`284b960`, `dd37a4e`)**: `createCustomerAccountServerHandlers` now serves `GET /account/widget-data` (`CUSTOMER_ACCOUNT_WIDGET_DATA_PATH`); new `ShopifyAccount` React/Vue component pairs with `<ShopifyScripts account />`; optional sign-in marketing consent via `prepareLoginUrl(..., { marketingConsent })` and `/account/login?marketing_consent=...`.
- **Standard DOM view events (`870e4f6`, `611bc3a`)**: New `ProductView` and `CollectionView` (`@shopify/hydrogen/react`, `/vue`) + core `VIEW_EVENT_TAG_NAME`, `getProductViewAttributes()`, and `getCollectionViewAttributes()` render `<shopify-view-event>` for `shopify:product:view` and `shopify:collection:view`.
- **Rate-limit handling (`752bf4d`)**: New `withStorefrontRateLimit` loader/action wrapper, optional `rateLimitHandling: 'response'` on cart/predictive-search handlers and `handleShopifyRoutes`, `StorefrontApiError.retryAfter`, and `applyResponseHeaders(headers, response.status)` to restore `429` `Retry-After` and `Cache-Control: no-store` headers in React Router middleware.
- **Hydrogen manifest (`6bcd256`)**: `handleShopifyRoutes` automatically serves `GET`/`HEAD /__shopify/hydrogen/manifest.json` from `routeTemplates` + `defineShopifyI18n` — keep unreleased or staging hostnames out of domain-routed `defineShopifyI18n`.
- **Other `2026.10.4` fixes**: `getCartId()` reads **only** the `cart` cookie (`8aeb372`, drops `cartId` query param); `register('remove')` returns `formNoValidate: true` (`105c0ab`); `parseCollectionParams` supports `filter.p.category` (`5268726`) and rejects locale-formatted decimals like `12,50` (keep price inputs `type="number"`, `3e72ac9`); `handleOAuthCallback()` now throws `CustomerAccountOAuthError` (`07abf40`); `gql()` deduplicates shared fragments (`2b4d9a7`).

### `2026.10.1` -> `2026.10.3` (verified 2026-11-22)

- **Renames, old names still work**: `createShopifyRouteTemplates` is now `defineShopifyRouteTemplates` (deprecated alias, removed next major). `defineShopifyI18n` is new: a module-scope, serializable locale definition (`defaultLocale`, `routing: {type: 'pathname' | 'domain', locales}`) that `createShopifyRequestContext({request, i18n})` matches against the URL. The resolved locale is `requestContext.locale` and `storefrontClient.locale` (`{language, country, pathPrefix}`). `requestContext.i18n`, `storefrontClient.i18n` and the `I18nConfig` type are deprecated; passing a fixed `{language, country, pathPrefix}` as `i18n` still works but skips URL matching.
- **CSP is framework-independent**: `createContentSecurityPolicy({shop, directives, nonce?})` and `getShopifyCspDirectives(shop, {hashes?})` take directives under `directives`, return `{nonce, header, applyResponseHeaders()}`, and `nonce: false` gives a cacheable policy. Read the packaged `hydrogen-request-handlers` skill's `references/content-security-policy.md` before writing one; the classic `NonceProvider` shape no longer applies. `getShopifyScriptHashes()` authorizes Shopify's inline bootstraps without a per-request nonce.
- **Personalized responses are public API**: `requestContext.markResponseAsPersonalized(reason)` marks a response that holds customer data Hydrogen cannot see (for example a page that server-renders the buyer's cart); `applyResponseHeaders()` then makes it private and drops `Surrogate-Control` and vendor `*-Cache-Control` headers, `Oxygen-Cache-Control` included. The Storefront client no longer caches a response whose `Cache-Control` contains `private` or `no-store`, and no longer follows redirects (a `3xx` throws `StorefrontApiError`).
- **Proxy hardening**: the `/__shopify`, `.well-known` and UCP MCP proxies no longer forward client IP and forwarding headers (`X-Forwarded-For`, `X-Real-IP`, `Forwarded`, and others), and a bare `/__shopify` now returns `404`. `/checkout` and `/cart/<permalink>` redirects send `Cache-Control: private, no-store`.
- **Market injection is typed**: since `2026.10.2` the Storefront client injects the request's market only into variables declared exactly as `$country: CountryCode` and `$language: LanguageCode`; since `2026.10.3` the Customer Account client does the same for `$language`. A variable of another type (`$country: String`) is left to the caller and is omitted from the request when you pass nothing, so its GraphQL default or `null` applies.
- **Analytics destinations**: removing and re-adding a destination under the same name no longer replays retained events (see `hydrogen-headless-tracking`).
- **React Router**: `@react-router/dev@8` rejects `future.v8_middleware` because middleware is always on (checked on 8.5.2: the `Config` type has no such key, and the package's own validation names the flag as removed); stay on 7.x with the flag, or drop the flag on 8.
- **Packaged skills**: 21 now, up from 20 (`hydrogen-robots-txt` added; the `hydrogen-oxygen`, `hydrogen-request-handlers` and `migrate-to-hydrogen-2026-10` skills no longer hardcode `v8_middleware`).

---

## 1. Package Entry Points & Tooling Surface

| Entry Point | Exports & Responsibility |
| --- | --- |
| `@shopify/hydrogen` | Framework-agnostic core: `createShopifyRequestContext`, `createStorefrontClient`, `gql`, `Cache`, `withStorefrontRateLimit`, `handleShopifyRoutes`, `handleShopifyRedirects`, `defineShopifyRouteTemplates` (`createShopifyRouteTemplates` is a deprecated alias), `defineShopifyI18n`, `getHtmlLang`, `createShopifyRouteHandler`, `createContentSecurityPolicy`, `createCartServerHandlers`, `createCartStore`, `configureCartEndpoint`, `createCartFormRegister`, `createProductFormStore`, `createProductFormRegister`, `canAddToCart`, `buildProductSelectionSearchParams`, `createCollectionStore`, `parseCollectionParams`, `serializeCollectionParams`, `getFilterRemovalUrl`, `getSortByValue`, `createPredictiveSearchServerHandlers`, `createPredictiveSearchStore`, `formatMoney`, `flattenConnection`, `getSelectedProductOptions`, `getSelectedVariant`, `createShopPayButton`, `renderShopPayButton`, `defineShopPayButton`, `initializeShopifyScripts`, `getShopifyScriptTags`, `renderShopifyScriptTags`, `VIEW_EVENT_TAG_NAME`, `getProductViewAttributes`, `getCollectionViewAttributes`, `trackCartAnalytics`, `configureLogging`. |
| `@shopify/hydrogen/react` | React bindings (client components; add `'use client'` in Next.js): `LocaleProvider`, `useLocale`, `createCartComponents`, `createProductComponents`, `useProductForm`, `CollectionProvider`, `useCollection`, `useCollectionActions`, `useCollectionForm`, `PredictiveSearchProvider`, `usePredictiveSearch`, `usePredictiveSearchActions`, `usePredictiveSearchForm`, `ShopifyScripts`, `ShopifyAccount`, `ProductView`, `CollectionView`, `ShopPayButton`, `useCartAnalytics`. |
| `@shopify/hydrogen/vue` | Vue 3.5+ bindings with identical component/composable surface (`LocaleProvider`/`useLocale`, `ShopifyAccount`, `ProductView`/`CollectionView`; `useCart` returns a read-only ref). |
| `@shopify/hydrogen/customer-account` | `createCustomerAccountClient`, `createCustomerAccountServerHandlers`, `createCustomerSession`, `prepareLoginUrl`, Customer Account `gql`, `CUSTOMER_ACCOUNT_LOGIN_PATH` (`/account/login`), `CUSTOMER_ACCOUNT_AUTHORIZE_PATH` (`/account/authorize`), `CUSTOMER_ACCOUNT_REFRESH_PATH` (`/account/refresh`), `CUSTOMER_ACCOUNT_LOGOUT_PATH` (`/account/logout`), `CUSTOMER_ACCOUNT_WIDGET_DATA_PATH` (`/account/widget-data`), and error classes (`CustomerAccountApiError`, `CustomerAccountAuthenticationError`, `CustomerAccountOAuthError`, `CustomerAccountTimeoutError`). |
| `@shopify/hydrogen/vite` | `localHttps({ enabled })`, `provisionLocalHttps()`, `LOCAL_HTTPS_DEFAULTS` for trusted local HTTPS on `https://local.tryhydrogen.dev`. |
| `@shopify/hydrogen/ts-plugin` | TypeScript language service plugin (`{"name": "@shopify/hydrogen/ts-plugin"}`) validating `gql()` queries against bundled `./storefront.schema.json` and `./customer-account.schema.json`. |
| `@shopify/hydrogen/storefront-api-types` & `@shopify/hydrogen/customer-account-api-types` | Bundled TypeScript schema types for Storefront API (`2026-10`) and Customer Account API (`2026-10`). |

### Two Distinct CLIs (`npx hydrogen` vs `npx shopify hydrogen`)

Hydrogen `2026-10+` splits CLI responsibilities between the `@shopify/hydrogen` package binary and the Shopify CLI (`@shopify/cli >= 4.8.0` bundling `@shopify/cli-hydrogen >= 13.0.4`):

1. **`@shopify/hydrogen` Package CLI (`npx @shopify/hydrogen <cmd>` / `npx hydrogen <cmd>`)**:
   - `setup`: Installs `@shopify/hydrogen` (detecting the lockfile's package manager) and syncs version-matched agent instructions into `.claude` and `.agents` without modifying application code.
   - `skills sync` / `skills check --mode=warn|error`: Syncs or validates the 21 packaged skills in `@shopify/hydrogen/skills/*`.
   - `gql check [--fail-on-warn]`: Validates all Storefront and Customer Account `gql()` queries against bundled schemas (`tsc` alone does **not** catch invalid GraphQL fields inside `gql()`).
   - `certs install` / `certs uninstall`: Installs or removes the local mkcert CA and TLS certificates for `https://local.tryhydrogen.dev`.
2. **Shopify CLI Hydrogen Commands (`npx shopify hydrogen <cmd>` — `https://shopify.dev/docs/api/shopify-cli/hydrogen`)**:
   - **Supported in Hydrogen `2026-10` (10 commands)**:
     - `customer-account-push`: Pushes Customer Account API OAuth URLs to Shopify Admin (`--dev-origin <url>`, `--javascript-origin <url>` which **must not include a port** because Shopify rejects origins with ports, `--relative-redirect-uri` default `'/account/authorize'`, `--relative-logout-uri`, `--storefront-id gid://shopify/HydrogenStorefront/...`). Automatically invoked on `vite dev` startup by the `localHttps` Vite plugin (requires `@shopify/cli-hydrogen >= 13.0.4`, bundled in `@shopify/cli >= 4.8.0`).
     - `deploy`: Builds and deploys to Oxygen (`--assets-dir`, `--worker-dir`, `--entry`, `--build-command`, `--preview`, `--env`, `--env-branch`, `--auth-bypass-token`, `--auth-bypass-token-duration <hours>` up to `12` default `2`).
     - `env list`, `env pull` (pulls `.env` leaving secret values empty), `env push` (`--dry-run`, `--env`, `--env-file`, `--force`).
     - `link` (`--storefront`, `--create-storefront`, `--name`, `--shop`), `unlink`, `list`, `login`, `logout`.
   - **Blocked / Legacy-Only in `2026-10` (15 commands — `@shopify/cli-hydrogen >= 13.0.1` stops with an error when `@shopify/hydrogen` `2026-10+` is installed)**:
     - `shopify hydrogen init` (**TRAP**: creates a Legacy `2026-04` project! Never run `shopify hydrogen init` for `2026-10`—use the React Router Oxygen template, Vercel Shop, or `npx @shopify/hydrogen@latest setup` on a framework starter), `build`, `check`, `codegen`, `debug cpu`, `dev`, `generate route`, `generate routes`, `preview`, `setup`, `setup css`, `setup markets`, `setup vite`, `shortcut`, `upgrade`.

---

## 2. Per-Request Context & Storefront Client (`hydrogen-storefront-client`, `hydrogen-request-handlers`)

### Request Context Invariants

1. **Create once per request**: Call `createShopifyRequestContext({ request, i18n, buyerIp })` once per incoming request — passing an `i18n` definition created via `defineShopifyI18n(...)` (exposing resolved `requestContext.locale`; fixed `{ country, language }` is deprecated and skips URL matching). Share that exact `requestContext` across `createStorefrontClient`, `createCustomerAccountClient`, `handleShopifyRoutes`, and `/cart` `cartHandlers.get()`. Creating a second `requestContext` causes `handleShopifyRoutes()` to throw.
2. **Apply response headers on every normal response**: Always call `requestContext.applyResponseHeaders(response.headers, response.status)` before returning a framework response (after committing `sessionManager.commit?.()`). Whenever `Set-Cookie` is present, the Customer Account client ran, or `cartHandlers.get()` ran (`2026.10.4+` marks cart GET personalized unconditionally), `applyResponseHeaders` forces `Cache-Control: private, no-store` and strips CDN cache headers (`Oxygen-Cache-Control`, `CDN-Cache-Control`, `Cloudflare-CDN-Cache-Control`, `Surrogate-Control`, `s-maxage`). It also emits `Link: </.well-known/ucp>; rel="ucp"` (except `*.myshopify.dev` Oxygen previews; Next.js `proxy.ts` must use save-and-restore `applyProxyResponseHeaders()`) and restores `429` `Retry-After` / `no-store` headers when `response.status` is passed.

### Storefront Client Types

| `type` | Token & `buyerIp` | Use Case |
| --- | --- | --- |
| `'private'` | Requires `privateStorefrontToken` (`shpat_...`) and a real `buyerIp` on `requestContext` | **Production default** for SSR loaders/actions. Sends `Shopify-Storefront-Buyer-IP` so Shopify rate-limits per buyer rather than throttling your server IP, and forwards the request's cookie header. Do not rely on `_shopify_y` / `_shopify_s`: Shopify no longer sets them and the Storefront API proxy expires leftovers. |
| `'private_no_buyer_context'` | Requires `privateStorefrontToken`; `requestContext` optional (`buyerIp` must be omitted) | Background jobs, build-time SSG (`export const prerender = true`), sitemaps, or shared catalog reads at module scope with no buyer session. |
| `'public'` | Optional `publicStorefrontToken` (omit token for `mock.shop`) | Public token storefronts or `mock.shop` testing (`mock.shop` rejects private tokens and empty-string `PUBLIC_STOREFRONT_API_TOKEN=""`). |

### Typed GraphQL (`gql()`) & Structural Prop Typing Rules

- Wrap Storefront queries in `gql()` from `@shopify/hydrogen` and Customer Account queries in `gql()` from `@shopify/hydrogen/customer-account`.
- Pass child fragments in the second array argument: `gql(`query Product($handle: String!) { product(handle: $handle) { ...MoneyProduct } }`, [MoneyProductFragment])`. As of `2026.10.4` (`2b4d9a7`), `gql()` automatically deduplicates shared fragments.
- Execute queries via `await storefrontClient.graphql(QUERY, { variables, cache: Cache.long() })` (replaces Classic `context.storefront.query()` and `CacheLong()`).
- **Branded query string (`StorefrontQueryString`), not `gql.tada` `FragmentOf`**: `gql()` returns a branded query string, not a `gql.tada` document. `FragmentOf<typeof MyFragment>` does **not** work—always derive component prop types by indexing into the parent query result (`NonNullable<ProductQuery['product']>`) or narrowing union results (`search.nodes`, `metaobject.field.references.nodes`) with `Extract<Nodes[number], { __typename: 'Metaobject' }>`.
- **Structural `MoneyV2` typing**: Storefront API `MoneyV2.currencyCode` and Customer Account API `MoneyV2.currencyCode` are distinct TypeScript enums. Type shared price-display components structurally as `{ amount: string; currencyCode: string }` so they accept money values from both APIs without casts.

---

## 3. Pre-Router & Post-404 Request Handlers (`hydrogen-request-handlers`, `hydrogen-routing`)

Wire Hydrogen around your framework router in two gates:

1. **Pre-router gate (`handleShopifyRoutes`)**:
   - Call `const shopifyRoute = handleShopifyRoutes({ request, requestContext, sessionManager, storefrontClient, routeTemplates, handlers: [cartHandlers, customerAccountHandlers, predictiveSearchHandlers] })` **before** framework routing.
   - `handleShopifyRoutes` decides **synchronously** whether it owns the URL: it returns `null` when unmatched or `Promise<Response>` when matched. Check `if (shopifyRoute)` without `await`, and inside a `try/catch` use `if (shopifyRoute) return await shopifyRoute;` so rejections are caught.
   - **Routes owned by `handleShopifyRoutes`** (delete competing app route files for these paths!):
     - Storefront API proxy: `/api/{version}/graphql.json` (`POST`/`GET`, plus `/api/unstable/graphql.json`).
     - Shopify tracking, consent, manifest, and WebMCP proxies: `/__shopify/*`, `GET`/`HEAD /__shopify/hydrogen/manifest.json` (`2026.10.4+`, built from `routeTemplates` + `defineShopifyI18n` — omit unreleased/staging hostnames!), `/.well-known/ucp`, `/.well-known/shopify/fec/produce`, `/api/mcp`, `/api/ucp/mcp`.
     - Checkout & cart permalinks: `/checkout`, `/cart/c/*`, `/cart/{variantId}:{qty}`, `/buy/{variantId}:{qty}` (`303` redirect to checkout), `/discount/{code}`.
     - Legacy theme AJAX cart compatibility: `/cart.js`, `/cart/add.js`, `/cart/update.js`, `/cart/change.js`, `/cart/clear.js`.
     - Liquid `?variant=<numeric_id>` parity: `GET` requests on product routes matching `routeTemplates` with a numeric `?variant=` query parameter automatically query the variant's selected options and `302` redirect to canonical option query params (`?Color=Blue&Size=M`).
     - Dev GraphiQL: `/graphiql` (non-production only).
     - Registered handler groups: `/api/cart` (`GET`/`POST`), `/api/predictive-search` (`GET`), and `/account/login`, `/account/authorize`, `/account/refresh`, `/account/logout`, `/account/widget-data` (`GET`, `2026.10.4+`). Optional `rateLimitHandling: 'response'` on `handleShopifyRoutes` and cart/predictive-search handlers turns Storefront `429`s into HTTP `429` responses with `Retry-After`.
   - **React Router 7 catch-all requirement**: Keep a catch-all route (`app/routes/$.tsx`), because React Router middleware only executes for matched routes. On React Router 7.x set `future.v8_middleware: true` in `react-router.config.ts`; React Router 8 removed that flag because middleware is always on, and `@react-router/dev@8` rejects it (checked against 8.5.2: the `Config` type has no such key and the package's validation names the flag as removed). Shopify's `dist` template still pins React Router 7.15.1 with the flag. Verify with `GET /api/cart` returning JSON from the cart handler.

2. **Post-404 gate (`handleShopifyRedirects`)**:
   - Run **only when the framework router returns a `404`**:
     ```ts
     if (response.status === 404) {
       const redirect = await handleShopifyRedirects({ request, storefrontClient, routeTemplates });
       if (redirect) return redirect;
     }
     ```
   - Handles `/admin` redirects, route-template redirects, Storefront API `urlRedirects` lookups, and safe same-origin `return_to` / `redirect` query parameter normalization.

---

## 4. Observable Stores & Progressive Commerce UI

### Selector Stability Rule

Store hooks (`useCart`, `useProductForm`, `useCollection`, `usePredictiveSearch`) compare selector return values by reference (`Object.is`). Never return a newly allocated `{ ... }` or `.map()`/`.filter()` array inside a selector—select existing store references (`state.data.lines.nodes`, `state.errors`, `state.pending.lines`) and derive view models in the component body.

### Cart Store, Drawer & Metafields (`hydrogen-cart-ui`, `hydrogen-cart-drawer`, `hydrogen-cart-metafields`)

- **Setup**: Create `export const cartHandlers = createCartServerHandlers({ customerSession, fragment })` on the server and `export const { CartProvider, useCart, useCartActions, useCartForm } = createCartComponents<typeof cartHandlers>()` for React/Vue.
- **Cart hydration (`/cart` loader only — NEVER root loader in `2026.10.4+`)**: Because `cartHandlers.get()` unconditionally marks responses personalized (`Cache-Control: private, no-store`, stripping `Oxygen-Cache-Control`), **read the cart ONLY in the `/cart` route loader** and seed `<CartProvider>` from that route's data (`{ cart, errors? }` envelope, not `cart` alone). On all other routes, omit root-loader `cartHandlers.get()` so public pages stay cacheable and let `<CartProvider>` fetch `/api/cart` in the browser (cart mutations submitted before or during initial load queue and apply onto the loaded cart; wrap multi-locale apps in `<LocaleProvider>` so subfolder prefixes resolve `/fr-ca/api/cart`). Never pass a deferred root `cart` promise into `<Await>`—render all cart surfaces from `useCart`.
- **Single-concern `/api/cart` mutations**: `/api/cart` rejects combined JSON payloads. Each `POST` must send only one mutation kind: `lines` (`add`/`update`/`remove`), `discountCodes`, `attributes`, or `note`. (`register('remove')` returns `formNoValidate: true` in `2026.10.4+`.)
- **Optimistic lines & pending controls**: Only disable quantity/remove buttons when `line.id.startsWith('optimistic:')`. Disabling on `state.pending.lines.has(line.id)` locks controls on every click and breaks rapid quantity steppers.
- **Cart Drawer (`<dialog>`)**:
  - Use native `<dialog closedby="any">` opened via `.showModal()` (never the `open` HTML attribute, which skips top-layer backdrop and `Escape` handling) and lock background scroll in CSS (`html:has(dialog[open]) { overflow: hidden; }`).
  - `closedby` has no Safari support (`design-taste` motion-platform-support.md), so keep light dismiss working without it: `.showModal()` already closes on `Escape`; add a backdrop click handler on the `<dialog>` (`onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}`) with the drawer content in one inner wrapper that fills the dialog, so only backdrop clicks hit the `<dialog>` itself.
  - Render the header cart trigger as `<a href="/cart">` until hydration completes (`useHydrated()`), then swap to `<button type="button">`.
  - Auto-open the drawer when `useCart((s) => s.pending.lines.size > 0)` transitions from `false` to `true` (not when `totalQuantity` changes, and not from `useFetchers()`).
  - Register `window.Shopify.actions.openCart.configure({ handle: () => openDrawer() })` so third-party apps and agents can open the drawer.
- **Cart Attributes vs Cart Metafields (`createShopifyRouteHandler` pattern)**:
  - **Cart attributes** (`AttributeInput[]`) use `register('attributeValue', { key, value })` + `register('attributes-update')` and perform a **complete list replacement** (include hidden inputs for every existing attribute you want to preserve).
  - **Cart metafields** are server-only (`cartMetafieldsSet` / `cartMetafieldDelete`). Read them via a custom `CartFragment` on `createCartServerHandlers({ fragment })`. Write them by registering a custom `ShopifyRouteHandlerGroup` via `createShopifyRouteHandler('/api/cart/metafields', 'POST', handler)` inside `handleShopifyRoutes({ handlers: [cartHandlers, cartMetafieldHandlers, ...] })`.
  - **Empty-cart metafield race guard**: In the metafield POST handler, read `const cartId = getCartId(request)` (in `2026.10.4+`, `getCartId()` reads **only** the `cart` cookie and drops the `cartId` query param) and **never create a cart** if `cartId` is missing (return `{ type: 'error', error: { code: 'missing_cart', message: 'No cart exists.' } }`) so two concurrent metafield writes on an empty cart cannot race `cartCreate` and orphan a cart. After a successful mutation returning `{ type: 'json', data: { userErrors } }`, call `await useCartActions().refresh()` on the client.

### Variant Picker & Combined Listings (`hydrogen-variant-form`)

- **Required Product Query Fields**: Always query `options { id name optionValues { id name firstSelectableVariant { ... } swatch { color image { previewImage { url } } } } }`, `selectedOrFirstAvailableVariant`, `encodedVariantExistence`, and `encodedVariantAvailability`.
- **Symmetric Existence & Availability**:
  - Hide the entire option picker when `product.options.every((o) => o.values.length <= 1)` (default `"Title" / "Default Title"`).
  - `exists: false` -> render `<button type="button" disabled>` (unavailable combination).
  - `exists: true, available: false` -> **NEVER disable sold-out options**. Render as an interactive `<a href>` link with `"Sold out"` styling so buyers can still select it and inspect the variant or reach sister options.
  - **NEVER hide option values** based on the current selection.
- **Progressive GET Option Links & Combined Listings**:
  - For same-product options (`exists: true`), render `<a {...register('optionValue', { optionName, valueName })}>`. Plain left-clicks call `preventDefault()` + registered `onClick()` so `ProductProvider`'s `onSelect` performs a single replace-navigation (`navigate(href, { replace: true, preventScrollReset: true })`); modifier/middle clicks use native browser link behavior.
  - For **Combined Listings** (`value.handle && value.handle !== product.handle`), render a cross-product link to `/products/${value.handle}?${buildProductSelectionSearchParams({ searchParams, options: value.selectedOptions })}` while preserving focus across navigation.
  - Gate the submit button with `canAddToCart(product, options)` and bind `<input {...register('merchandiseId')} />`.

### Collection Filtering, Sorting & Predictive Search (`hydrogen-collection-browser`, `hydrogen-predictive-search`)

- **Liquid-Compatible URL Params**: `parseCollectionParams(request.url)` and `serializeCollectionParams()` use Shopify's standard Online Store 2.0 parameters (`filter.v.price.gte`, `filter.v.price.lte`, `filter.v.availability`, `filter.p.category`, `filter.p.m.<namespace>.<key>`, `sort_by`, `cursor`, `direction`). Keep price range inputs `type="number"`: `2026.10.4+` rejects locale-formatted decimals such as `12,50`.
- **Browse Form Rules**: Render `<form {...register('form')} method="get" action={pathname}>` with explicit literal `method="get"` and `action` attributes. Keep filter inputs mounted and enabled during loading (`isPending`), and debounce price range inputs (`register('priceMin')`, `register('priceMax')`) by `350ms` in `createCollectionStore({ priceDebounceMs: 350 })` while prefixing inputs with an `aria-hidden="true"` `formatMoney(..., { locale }).currencyNarrowSymbol`.
- **Predictive Search**: Register `createPredictiveSearchServerHandlers({ storefrontClient })` in `handleShopifyRoutes` (`/api/predictive-search`), wrap the search UI in `<PredictiveSearchProvider>`, and link results with `getPredictiveSearchItemUrl(item, { routes: routeTemplates })` / `getSearchResultUrl()`.

### Customer Accounts, Session Caching & Local HTTPS (`hydrogen-customer-account`, `hydrogen-local-https`)

- **Signed `__Host-session` Cookie & Module-Cached `createCustomerSession`**:
  - Use `createCookie('__Host-session', { httpOnly: true, secure: true, sameSite: 'Lax', path: '/', secrets: [secret] })` (`@remix-run/cookie`) + `createCookieSessionStorage()` (`@remix-run/session/cookie-storage`).
  - Cache `createCustomerSession({ shopId, customerAccountApiClientId })` and `createCustomerAccountServerHandlers({ customerSession, defaultPostLoginRedirectPathname: '/account' })` at **module scope** keyed by `${shopId}:${customerAccountApiClientId}` so concurrent token refreshes for the same customer share a single in-flight request to Shopify.
  - Wire `customerSession` into `createCartServerHandlers({ customerSession })` (or pass `cartServerHandlers` into `createCustomerAccountServerHandlers`) so cart `buyerIdentity` syncs automatically on login/logout.
- **Server Navigation, Hosted Account & OAuth Errors**: Link to `/account/login` with a plain `<a href="/account/login">` (optional `marketing_consent` query param or `prepareLoginUrl(..., { marketingConsent })`) and submit logout with a plain `<form method="post" action="/account/logout">` (never React Router `<Link>` or `<Form>`, which intercept client-side before `handleShopifyRoutes` can run). For hosted `<shopify-account>`, render `<ShopifyAccount>` alongside `<ShopifyScripts account />` backed by `GET /account/widget-data` (`CUSTOMER_ACCOUNT_WIDGET_DATA_PATH`). `handleOAuthCallback()` throws `CustomerAccountOAuthError` in `2026.10.4+`.
- **2026-10 Customer Account Schema Breaking Changes**:
  - `CustomerAddress.territoryCode` and `CustomerAddressInput.territoryCode` are deprecated/omitted in `2026-10` — use two-letter uppercase `countryCode` (`CountryCode` enum).
  - `Order.shippingTitle` was removed — use `Order.shippingLine { title }`.
  - `Customer.lastIncompleteCheckout` and `Checkout` types were removed.
- **Local HTTPS**: Customer Account OAuth requires HTTPS even in local dev. Run `npx hydrogen certs install`, enable `localHttps({ enabled })` from `@shopify/hydrogen/vite`, add `allowedHosts: ['.tryhydrogen.dev']`, and test at `https://local.tryhydrogen.dev:5173`.

### Shop Pay, Money & Images (`hydrogen-shop-pay`, `hydrogen-money`, `hydrogen-image`)

- **Shop Pay**: Render `<ShopPayButton variantIdsAndQuantities={[{ id: variant.id, quantity }]} storeDomain={storeDomain} />` (or `renderShopPayButton` / `createShopPayButton`). In `2026.10`, it renders a self-contained `<hydrogen-shop-pay-button>` custom element with a declarative shadow root that works before client JS loads.
- **Money**: `<Money>` is removed in `2026.10`. Use `formatMoney({ amount, currencyCode }, { locale })` and never perform client-side price math.
- **Images**: `<Image>` and `<MediaFile>` are removed in `2026.10`. Size `cdn.shopify.com` and `*.mock.shop` URLs via `URL.searchParams` (`width`, `height`, `crop`) and render responsive `<img>` tags with `srcset`, `sizes`, `width`, `height`, `loading="eager"` + `fetchPriority="high"` on the hero/PDP LCP image, and `loading="lazy"` below the fold.

---

## 5. Error Reporting & Logging Taxonomy (`configureLogging`)

Configure Hydrogen's structured logger once at server startup via `configureLogging({ logger, level: 'warn' })` from `@shopify/hydrogen` (default console sink formats `[hydrogen:<level>:<scope>] <message>` across `trace`, `debug`, `info`, `warn`, `error`, `fatal` with `LogContext`):

| Failure Category | Handling Rule |
| --- | --- |
| **Programming / configuration errors** (missing required config, reused `requestContext`) | Throw synchronously (`Error`, `TypeError`, `StorefrontCacheConfigError`) with an actionable fix message. |
| **Request-scoped operational failures** (Storefront/Customer Account network failure, non-2xx, GraphQL `errors`, invalid OAuth state) | Throw typed error classes (`StorefrontApiError`, `CustomerAccountApiError`, `CustomerAccountAuthenticationError`, `CustomerAccountOAuthError`, `CartNetworkError`) preserving `cause`, HTTP `status`, and `requestId`. |
| **Server route handlers** (`cartHandlers`, `predictiveSearchHandlers`, `customerAccountHandlers`) | Catch operational errors at the HTTP boundary, log with `scope` and `cause`, and return structured JSON error envelopes (`{ type: 'error', error: { code, message } }`). |
| **Expected buyer-facing `userErrors`** (sold-out quantity, invalid discount code) | **Never log**. Propagate into reactive store state (`state.errors`) so the UI renders inline validation feedback. |
| **Fire-and-forget side effects** (analytics beacons, non-critical background work) | Catch and log at `warn` or `debug`; never reject the buyer's primary request or navigation. |

# Core engineering rules (moved from SKILL.md 2026-10-30)

## 1. Request Context, Storefront Client & Privacy Headers

1. **Single `ShopifyRequestContext` per request**: Call `createShopifyRequestContext({ request, i18n, buyerIp })` once per request using a `defineShopifyI18n(...)` definition (`requestContext.locale`; fixed `{ country, language }` is deprecated) and reuse that instance across `createStorefrontClient`, `createCustomerAccountClient`, `handleShopifyRoutes`, and `/cart` `cartHandlers.get()`. Creating a second context causes `handleShopifyRoutes()` to throw.
2. **Always forward `buyerIp` on `'private'` clients**: Extract `oxygen-buyer-ip`, `cf-connecting-ip`, or `x-forwarded-for` (fallback `'127.0.0.1'` in non-production) so Shopify rate-limits per buyer rather than throttling the server IP. Use `type: 'private_no_buyer_context'` only for module-scoped/build-time catalog reads with no buyer context, and `type: 'public'` (with no token) when testing against `mock.shop`.
3. **Never skip `requestContext.applyResponseHeaders(response.headers, response.status)`**: Call it on every normal response after committing `sessionManager`. It marks any response that sets cookies, uses the Customer Account client, or calls `cartHandlers.get()` (`2026.10.4+`) as `Cache-Control: private, no-store` and strips CDN caching headers (`Oxygen-Cache-Control`, `CDN-Cache-Control`, `Cloudflare-CDN-Cache-Control`, `Surrogate-Control`, `s-maxage`), emits `Link: </.well-known/ucp>; rel="ucp"` (use save-and-restore `applyProxyResponseHeaders()` in Next.js `proxy.ts`), and restores `429` headers when `response.status` is passed.

## 2. Pre-Router (`handleShopifyRoutes`) & Post-404 (`handleShopifyRedirects`) Gates

1. **Run `handleShopifyRoutes` before framework routing**:
   - It decides synchronously whether it owns the URL (`null` when unmatched; `Promise<Response>` when matched). Do not `await` before checking truthiness, and inside a `try/catch` use `if (shopifyRoute) return await shopifyRoute;`.
   - Delete competing route files for paths Hydrogen owns (`/api/cart`, `/api/predictive-search`, `/checkout`, `/cart/c/*`, `/cart/{id}:{qty}`, `/buy/{id}:{qty}`, `/discount/{code}`, `/cart.js`, `/account/login`, `/account/authorize`, `/account/refresh`, `/account/logout`), but **keep a catch-all route (`app/routes/$.tsx`)** in React Router 7 so root middleware runs on unmatched URLs.
   - Always pass `routeTemplates` (`defineShopifyRouteTemplates`; the old `createShopifyRouteTemplates` name still works as a deprecated alias) so legacy Liquid `?variant=<numeric_id>` URLs on custom product routes `302`-redirect to canonical option query params.
2. **Run `handleShopifyRedirects` only on `404` responses**:
   - After `const response = await next()`, if `response.status === 404`, check `await handleShopifyRedirects({ request, storefrontClient, routeTemplates })`.

## 3. Observable Stores, Cart, Variant Picker & Collection Browser

1. **Stable store selectors**: `useCart`, `useProductForm`, `useCollection`, and `usePredictiveSearch` compare selector output by reference. Never allocate a new object/array inside a selector; select existing store slices (`state.data.lines.nodes`, `state.errors`, `state.pending.lines`) and derive view models in the component body.
2. **Cart hydration & single-concern mutations**:
   - **Never call `cartHandlers.get()` in the root loader (`2026.10.4+`)**: it unconditionally marks responses personalized (`Cache-Control: private, no-store`) and destroys full-page caching site-wide. Read `await cartHandlers.get(...)` **only** in the `/cart` route loader to seed `<CartProvider>` on `/cart`; on all other routes let `<CartProvider>` load `/api/cart` in the browser (early mutations queue automatically), and render all cart UI from `useCart((s) => s.data)`. Never pass a deferred root `cart` promise to `<Await>`.
   - `/api/cart` rejects combined JSON payloads: send only one mutation kind per POST (`lines`, `discountCodes`, `attributes`, or `note`).
   - Disable line item controls **only** when `line.id.startsWith('optimistic:')`, never for all `state.pending.lines`.
   - Build the Cart Drawer with native `<dialog closedby="any">` + `.showModal()` plus a backdrop-click close fallback (no Safari `closedby`), CSS `html:has(dialog[open]) { overflow: hidden }`, pre-hydration `<a href="/cart">` trigger, auto-open on `state.pending.lines.size > 0`, and `window.Shopify.actions.openCart.configure()`.
   - Read cart metafields via `createCartServerHandlers({ fragment })`; write them through an app-owned `createShopifyRouteHandler('/api/cart/metafields', 'POST', ...)` route that checks `getCartId(request)` without creating a cart, runs `cartMetafieldsSet` / `cartMetafieldDelete`, and calls `await useCartActions().refresh()`.
3. **Symmetric Variant Picker (`encodedVariantExistence` / `encodedVariantAvailability`)**:
   - Hide the entire option picker when `product.options.every((o) => o.values.length <= 1)`.
   - Render `exists: false` as `<button type="button" disabled>`, keep sold-out (`exists: true, available: false`) as an interactive `<a href>` link with `"Sold out"` styling, and never hide option values based on the current selection.
   - Support **Combined Listings** (`value.handle !== product.handle`) with cross-product links preserving non-option search params via `buildProductSelectionSearchParams()`.
4. **Collection & Search Browser**:
   - Use Liquid-compatible URL params via `parseCollectionParams(request.url)` (`filter.v.*`, `sort_by`, `cursor`, `direction`), explicit `<form method="get" action={pathname}>`, and 350ms debounced price inputs prefixed with `formatMoney(..., { locale }).currencyNarrowSymbol`.

## 4. Online Store 2.0 (Theme 2.0) Dynamic Sections in Hydrogen

- Hydrogen replaces Liquid `templates/*.json` + `sections/*.liquid` with **Metaobject-driven Dynamic Content Sections** (`Route` metaobject -> `sections` reference list -> inline-fragment GraphQL query -> `<Sections>` React switch dispatcher + dev/preview `<EditRoute>` deep link to Shopify Admin).
- Follow [`dynamic-pages-architecture.md`](dynamic-pages-architecture.md) for the complete `ROUTE_CONTENT_QUERY`, `SECTIONS_FRAGMENT`, Rich Text AST rendering, and caching patterns across both Hydrogen `2026.10+` and Classic Hydrogen.

---
