# Starting a New Hydrogen Storefront or Migrating to Hydrogen 2026-10

Use this reference when scaffolding a Hydrogen toolkit storefront, adding it to an existing framework, or explicitly migrating a Classic Hydrogen storefront to the `2026.10` line.

---

## 1. Starting a New Storefront (`2026.10+`)

### Official Templates, Setup CLI & Caret Version Trap

1. **CRITICAL SemVer Caret Trap (`^2026.4.0` vs `~2026.4.0`)**:
   - Both generations use `@shopify/hydrogen`. For a new project, inspect the selected template's manifest and lockfile; for an existing one, run the generation check in `SKILL.md` §2 (lockfile and installed exports must agree) rather than reading npm `latest`.
   - Both release lines share the `2026` major. Without a frozen lockfile, `"^2026.4.0"` can resolve outside the Classic line.
   - If maintaining a Classic Hydrogen (`2026.4.x`) storefront without migrating yet, pin with a tilde range (`"~2026.4.0"`) or the exact version already in its lockfile. Check the `2026-04` dist-tag (`npm view @shopify/hydrogen dist-tags`; `2026.4.9` on 2026-12-06) only when an upgrade is being evaluated.
2. **Choose your starting path (`2026.10+`)**:
   - **React Router 7 on Oxygen (`Shopify/hydrogen/templates/react-router`)**: Start from Shopify's canonical React Router 7 template (its `dist` branch as of 2026-12-07 still pins `react-router@7.15.1` with `@react-router/dev@7.15.1`, `vite@^8.0.3`, `react@^19.2.7`, `@shopify/hydrogen@2026.10.3`, `@shopify/mini-oxygen@4.3.0`, `@shopify/cli@4.8.1`, `@remix-run/cookie`, `@remix-run/session`, `isbot`, Node `^22.12 || ^24`; `main` has moved to `react-router@8.5.1` and Node `^22.22 || ^24`, while latest published npm packages are `@shopify/hydrogen@2026.10.5` and `@shopify/mini-oxygen@4.5.0` as of 2026-12-26). The `dist` template stays on React Router 7 because it sets `future.v8_middleware: true`; React Router 8 rejects that flag, so do not bump the template to 8 without removing it.
   - **Next.js 16+ App Router on Vercel (`vercel/shop`)**: Start from [Vercel Shop](https://github.com/vercel/shop) (`https://vercel.shop`, Next.js 16+ App Router + `@shopify/hydrogen`).
   - **Existing Framework Project without `@shopify/hydrogen` (Astro, Nuxt, SvelteKit, SolidStart, React Router, Next.js)**: a project already locked to Classic Hydrogen is a migration (section below), never this path. Run:
     ```bash
     npm install @shopify/hydrogen
     npx @shopify/hydrogen@latest setup
     ```
3. **Sync Packaged Agent Skills & TypeScript Plugin**:
   - Ensure `tsconfig.json` includes `"plugins": [{"name": "@shopify/hydrogen/ts-plugin"}]`.
   - Keep `hydrogen skills check --mode=warn` in the `dev` script and `hydrogen gql check --fail-on-warn` in `typecheck`:
     ```json
     {
       "scripts": {
         "dev": "hydrogen skills check --mode=warn && vite dev",
         "dev:https": "hydrogen skills check --mode=warn && vite dev",
         "build": "react-router build",
         "preview": "react-router build && vite preview",
         "deploy": "shopify hydrogen deploy --assets-dir dist/client --worker-dir dist/server",
         "typecheck": "react-router typegen && tsc && hydrogen gql check --fail-on-warn"
       }
     }
     ```
4. **Environment, `resolveShopIdentity` & `mock.shop` Bootstrap (`Shopify/mock-shop-starter`)**:
   - Pull linked store credentials via `npx shopify hydrogen env pull`.
   - `mock.shop` provides 100+ themed demo stores across subdomains (`pets.mock.shop`, `snowboards.mock.shop`, `furniture.mock.shop`, etc.; full catalog at `https://mock.shop/llms.txt`).
   - Follow `templates/react-router/app/lib/shop.ts` (`resolveShopIdentity`): auto-detect `mock.shop` when `env.MOCK_SHOP === '1' || !env.PRIVATE_STOREFRONT_API_TOKEN || isMockShopDomain(env.PUBLIC_STORE_DOMAIN)`.
   - On `mock.shop` (or whenever `PUBLIC_STOREFRONT_ID` is unset), use `type: 'public'` with no token, set `shopifyAnalytics: false`, `scriptShop.storefrontId: ''`, and `analytics.channel: 'headless'` so `<ShopifyScripts>` does not fire bogus analytics/PerfKit requests. On a live store with `PUBLIC_STOREFRONT_ID` set, use `type: 'private'`, `shopifyAnalytics: true`, and `analytics.channel: 'hydrogen'`.

---

## 2. Canonical Oxygen React Router 7 File Checklist (`templates/react-router` & `create-oxygen-template`)

1. **`react-router.config.ts`**:
   - Set `buildDirectory: 'dist'` (required so `shopify hydrogen deploy --assets-dir dist/client --worker-dir dist/server` finds the built worker and client assets), `ssr: true`, and `future: { v8_middleware: true }` (React Router 7.x only; omit it on 8).
2. **Required `app/entry.server.tsx` & `app/entry.client.tsx` (Workers Web Streams)**:
   - Because `@react-router/node` is removed on Oxygen (`workerd` has no Node stream runtime), `react-router typegen` and `react-router build` fail with `"Could not determine server runtime"` unless custom entry files exist!
   - `app/entry.server.tsx` must import `renderToReadableStream` from `react-dom/server`, render `<ServerRouter context={routerContext} url={request.url} />`, and `await body.allReady` when `isbot(request.headers.get('user-agent'))` is true.
   - `app/entry.client.tsx` must hydrate with `startTransition(() => { hydrateRoot(document, <StrictMode><HydratedRouter /></StrictMode>); })`.
3. **`vite.config.ts` (Oxygen CJS React Interop & Asset Inlining)**:
   - Remove the legacy `hydrogen()` Vite plugin. Use `plugins: [localHttps({ enabled }), ...oxygen({ entry: './server.ts' }), reactRouter(), tsconfigPaths()]` (`oxygen()` from `@shopify/mini-oxygen/vite` returns an array and must be spread).
   - **`@shopify/mini-oxygen >= 4.5.0` security & `compatibilityDate` note**: Prefer `>= 4.5.0` (security fix: no longer opens the `workerd` inspector socket when `debug` is `false`). Since `4.4.0` shifted the default `compatibilityDate` to the bundled Workers runtime instead of Hydrogen's CalVer (`2026-10-01`), pass `oxygen({ entry: './server.ts', compatibilityDate: 'YYYY-MM-DD' })` explicitly (validated in `4.5.0+`) when pinning a runtime date.
   - **Mandatory `ssr.optimizeDeps.include` & `assetsInlineLimit: 0`**: Without `hydrogen()` in Vite, `react` and `react-dom` are CJS packages that fail inside `workerd` with `ReferenceError: module is not defined at .../react/jsx-dev-runtime.js`, and inline data-URI assets break in Oxygen workers. Always set:
     ```ts
     build: { assetsInlineLimit: 0 },
     ssr: {
       optimizeDeps: {
         include: [
           'react',
           'react/jsx-runtime',
           'react/jsx-dev-runtime',
           'react-dom',
           'react-dom/server',
           'react-router > set-cookie-parser',
           'react-router > cookie',
           'react-router',
         ],
       },
     },
     ```
4. **`server.ts` & Oxygen Sub-Request Cache**:
   - Pass `import.meta.env.MODE` (not `process.env.NODE_ENV`) to `createRequestHandler(serverBuild, import.meta.env.MODE)`.
   - Open `const cache = await caches.open('hydrogen-v1')`, bind `const waitUntil = executionContext.waitUntil.bind(executionContext)`, and pass both into `createStorefrontClient({ config: { cache, waitUntil, ... } })`.
   - **Never** use `lru-cache` or `createFetchWithCache` on Oxygen; furthermore, passing per-query `{ cache: Cache.long() }` to `storefrontClient.graphql()` when `config.cache` was omitted throws `StorefrontCacheConfigError`.
5. **Three-Place `routeTemplates` Wiring (`app/lib/routes.ts`)**:
   - Export `export const routeTemplates = defineShopifyRouteTemplates({})` (the old `createShopifyRouteTemplates` still works as a deprecated alias) from `app/lib/routes.ts` and pass `routeTemplates` to all three consumers:
     1. `handleShopifyRoutes({ ..., routeTemplates })` and `handleShopifyRedirects({ ..., routeTemplates })` in `app/root.tsx`
     2. `<ShopifyScripts routes={routeTemplates} navigate={navigate} ... />` in `app/root.tsx`
     3. `getPredictiveSearchItemUrl(item, { routes: routeTemplates })` in predictive search result components

---

## 3. Framework Wiring Map Across Stacks (`2026.10+`)

| Framework | Where `handleShopifyRoutes` / `handleShopifyRedirects` Live | Critical Runtime Nuances |
| --- | --- | --- |
| **React Router 7** (`templates/react-router`) | `export const middleware` in `app/root.tsx` + catch-all `app/routes/$.tsx` | Requires custom Web-streams `entry.server.tsx` + `entry.client.tsx` and Vite `ssr.optimizeDeps.include` for React on Oxygen. |
| **Next.js 16+ App Router** (`vercel/shop`) | **Split across two files**: `proxy.ts` (`export async function proxy(request: NextRequest)`) runs `handleShopifyRoutes` before routing and forwards `requestContext.getForwardedRequestHeaders()` (which sets `x-storefront-url`); `app/not-found.tsx` awaits `connection()` inside `<Suspense>`, reads `x-storefront-url` from `headers()`, and runs `handleShopifyRedirects`. | **UCP `Link` header trap (`2026.10.4`, `af55496`)**: `applyResponseHeaders()` emits `Link: </.well-known/ucp>; rel="ucp"`, and calling `applyResponseHeaders()` directly on `NextResponse.next()` in `proxy.ts` causes Next.js to drop route handler `Link` headers—use the save-and-restore `applyProxyResponseHeaders()` pattern from `examples/nextjs` (and mark page responses personalized if `AppShell` reads cart, `1d8f2e3`). Because Next.js Server Components cannot commit `Set-Cookie` after `proxy.ts` finishes, RSC Customer Account reads use `ReadonlyCustomerSessionManager` (`isLoggedIn()` + `getAccessToken()`) and `redirect('/account/refresh?return_to=...')` once if the token is expired. |
| **Astro 6** (`examples/astro`) | `src/middleware.ts` (`defineMiddleware`) runs `handleShopifyRoutes`, populates `Astro.locals.storefront`, checks `response.status === 404` for `handleShopifyRedirects`, and calls `applyResponseHeaders`. | On static `export const prerender = true` pages, `Astro.clientAddress` throws because there is no live client connection—use a module-scoped `type: 'private_no_buyer_context'` client instead of `Astro.locals.storefront`. |
| **SvelteKit** (`examples/sveltekit`) | `src/hooks.server.ts` (`handle` hook) | `src/routes/+layout.svelte` (`createCartStore` + `renderShopifyScriptTags`). |
| **Nuxt 3/4** (`examples/nuxt`) | `server/middleware/shopify.ts` | `app.vue` (`@shopify/hydrogen/vue` `<CartProvider>` + `<ShopifyScripts>`). |

---

## 4. Classic Hydrogen (`<= 2026.4.x`) -> `2026.10` Migration Traps (`migrate-to-hydrogen-2026-10`)

When upgrading an existing Classic Hydrogen project (any `2026.4.x` or earlier, per the generation check), watch for these high-frequency silent failure traps:

1. **Deferred root `cart` vs root-loader cache destruction (`2026.10.4+`)**: Delete the deferred `cart` promise and `<Await resolve={cart}>` from `app/root.tsx`, and **do NOT call `cartHandlers.get(...)` in the root loader** — in `2026.10.4` (`1d8f2e3`), `cartHandlers.get()` unconditionally marks responses personalized (`Cache-Control: private, no-store`, stripping `Oxygen-Cache-Control`), breaking full-page caching site-wide! Instead, read `cartHandlers.get(...)` **only** in the `/cart` route loader to seed `<CartProvider>` on `/cart`; on all other routes let `<CartProvider>` load `/api/cart` in the browser (early cart mutations queue and apply automatically), and read `useCart((s) => s.data)` in all cart surfaces.
2. **Cart drawer stops opening on add-to-cart**: `useCartForm()` submits through `CartStore`, not React Router fetchers, so `useFetchers()` never sees the mutation. Open the drawer when `useCart((s) => s.pending.lines.size > 0)` transitions to `true`.
3. **Quantity buttons lock after one click**: Only disable line item controls when `line.id.startsWith('optimistic:')`, not for every `state.pending.lines.has(line.id)`.
4. **Competing route files shadow `handleShopifyRoutes`**: Delete old route files for `/api/cart`, `/cart` action-only endpoints, `/checkout`, `/discount/$code`, `/account/login`, `/account/authorize`, and `/account/logout`, but **keep** `app/routes/$.tsx` so root middleware executes on unmatched URLs.
5. **Removed UI & SEO exports**: Replace `<Image>` / `<MediaFile>` with `<img>` + Shopify CDN search params (`width`, `height`, `crop`), `<Money>` with `formatMoney()`, `<Pagination>` with `CollectionProvider` + `useCollection`, and `getSitemap()` / `getSeoMeta()` with `storefrontClient.graphql()` sitemap queries and native React Router `meta` exports.
6. **Migrate Markets -> Customer Accounts -> Analytics in order**: Markets sets `i18n` currency/language; Customer Accounts shares `sessionManager` with Cart; Analytics (`<ShopifyScripts>` + `window.Shopify.analytics` + `useCartAnalytics()`) depends on both.
