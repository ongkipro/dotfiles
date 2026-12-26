# Better Auth hardening — configuration reference

Option names, defaults, and security behaviors below were verified against `better-auth@1.7.30` on 2026-12-07 (latest stable `1.7.32` checked 2026-12-26; no new advisories since 2026-11-03). Always confirm the installed package version first (`node -e "console.log(require('better-auth/package.json').version)"`) before applying changes. Each section cites its official Better Auth documentation or source path.

## Patch floor (1.7.x security baseline)

- **Minimum production floor on 1.7.x: `>= 1.7.16` (prefer `1.7.32` latest stable as of 2026-12-23).**
  - `1.7.7` patched OAuth state reuse as a magic link (`CVE-2026-114607` / `GHSA-965c-763c-88jm`), OAuth Proxy account takeover (`GHSA-r4xp-prcw-77qf`), and Drizzle PG rate-limit concurrency (`GHSA-44jh-23m7-hpcf`).
  - `1.7.12` enforced stored-key `alg` verification for JWT/cookie-cache tokens and added warnings when `issuer`/`audience` are omitted; `1.7.15` stopped echoing `BETTER_AUTH_SECRETS` on error and stopped following HTTP redirects on social token/JWKS fetches.
  - `1.7.16` patched a coordinated advisory wave covering revoked-session persistence with `secondaryStorage`/`cookieCache` (`GHSA-fvxx-76fc-893x`), OAuth string `"false"` `email_verified` handling (`GHSA-9hm7-xhfp-cx58`), whitespace-padded org role escalation (`GHSA-c85h-5mrr-mgx4`), stale email-change links (`GHSA-hwq2-v29r-p69r`), email OTP attempt races (`GHSA-2f9c-7xj7-gh55`), pre-verification phone claiming (`GHSA-q747-mqgr-4gh7`), admin phone update authorization (`GHSA-g95c-wqvr-8c3j`, requiring `user:set-phone`), and passkey origin / `userVerification: "required"` enforcement (`GHSA-gv75-j3v8-3crm`, refined in `1.7.21`). Upgrade companion packages (`@better-auth/passkey`, `@better-auth/expo`, `@better-auth/electron`, `@better-auth/stripe`, `@better-auth/kysely-adapter`) past the same `1.7.16` floor.
  - **Use `>= 1.7.29` / `1.7.30`** when relying on `secondaryStorage`, 2FA, anonymous sign-in, or the JWT plugin: `1.7.22` clears cookies on revocation/deletion, `1.7.27` enforces `Origin` validation on `/sign-in/anonymous`, `1.7.28` makes `secondaryStorage` revocation fail closed and forces server-store verification on backup-code generation, `1.7.29` strips sensitive payloads from secondary-storage error logs and preserves `session.freshAge` across 2FA toggles, and `1.7.30` rejects DPoP header JWKs carrying ML-DSA (`AKP`) private seeds.

## Secret management and rotation

Better Auth resolves its primary signing/encryption secret in precedence order: `options.secret`, then `BETTER_AUTH_SECRET`, then `AUTH_SECRET`.

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
});
```

Operational requirements:
- Generate high-entropy material (`openssl rand -base64 32`); production rejects placeholder secrets and warns under 32 characters or 120 bits of entropy.
- Keep secrets strictly in runtime secret stores, never in git or client bundles.
- Rotate keys without forcing sign-outs or batch re-encryption via versioned `secrets` (verified in `1.7.30`):

```ts
export const auth = betterAuth({
  secrets: [
    { version: 2, value: process.env.AUTH_SECRET_V2! }, // active key used for new writes
    { version: 1, value: process.env.AUTH_SECRET_V1! }, // retained for decrypting older payloads
  ],
});
```

Environment equivalent: `BETTER_AUTH_SECRETS=2:<base64>,1:<base64>` (since `1.7.15`, parsing failures never echo secret values). When `secrets` is configured, `secret`/`BETTER_AUTH_SECRET` acts only as a legacy decrypt fallback, and records migrate to the newest key version on write. Drop retired versions only after no active tokens or encrypted fields depend on them. Sources: [security reference](https://www.better-auth.com/docs/reference/security#secret-rotation), [`secrets` option](https://www.better-auth.com/docs/reference/options#secrets).

## Rate limiting

Rate limiting defaults to enabled in production across auth routes, with plugin overrides where applicable.

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  rateLimit: {
    enabled: true,
    window: 10, // global sliding window in seconds
    max: 100,   // global cap per window
    storage: "secondary-storage", // "memory" | "database" | "secondary-storage"
  },
});
```

### Storage backends and fail-closed semantics

- `"memory"` resets on every cold start or restart — do not use it in multi-instance or serverless deployments.
- `"database"` persists counters in the primary SQL store; `"secondary-storage"` (default whenever `secondaryStorage` is configured) uses Redis/KV.
- **Required adapter method for `"secondary-storage"`:** `secondaryStorage` **must** implement `increment(key, ttl)` (verified in `packages/better-auth/src/api/rate-limiter/index.ts`); otherwise Better Auth throws `BetterAuthError` at runtime.
- **Fail-closed IP fallback (`no-trusted-ip`):** when no client IP can be resolved and `advanced.ipAddress.disableIpTracking` is `false`, Better Auth routes requests into a shared per-path bucket keyed `no-trusted-ip` rather than bypassing rate limits. Configure `ipAddressHeaders` or `trustedProxies` so legitimate users are not collapsed into one shared bucket.

### Custom atomic rate-limit storage

On `better-auth@1.7.x`, `customStorage` accepts only a single atomic `consume(key, rule)` operation (the separate `get`/`set` contract from `1.6.x` was removed to eliminate concurrent read-modify-write races):

```ts
rateLimit: {
  customStorage: {
    consume: async (key, rule) => {
      // Execute one atomic increment-and-check (e.g., Redis Lua or SQL UPSERT ... RETURNING)
      // bounded by rule.window seconds; return { allowed: false, retryAfter } once rule.max is exceeded.
      return { allowed: true, retryAfter: null };
    },
  },
}
```

Source: [rate limit docs](https://www.better-auth.com/docs/concepts/rate-limit).

### Per-endpoint rules and password-reset coverage

`customRules` keys match the route path **without** the mounted auth base prefix (`"/sign-in/email"`, not `"/api/auth/sign-in/email"`); prefixed keys silently fail to match. Wildcards (`*`) are supported.

Built-in special rules in `1.7.30` throttle `/sign-in`, `/sign-up`, `/change-password`, and `/change-email` at 3 requests per 10 seconds, and throttle reset/verification triggers — `/request-password-reset`, `/send-verification-email`, `/forget-password*` (legacy alias), `/email-otp/send-verification-otp`, and `/email-otp/request-password-reset` — at 3 requests per 60 seconds. They still **do not** tighten `POST /reset-password` beyond the global cap. **House rule:** configure `/reset-password` explicitly, and declare `/request-password-reset` explicitly (plus `/forget-password` only if legacy callers still hit it) so deployments do not depend implicitly on built-in defaults. Sources: [rate-limiter rules](https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/api/rate-limiter/index.ts), [password routes](https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/api/routes/password.ts).

```ts
rateLimit: {
  customRules: {
    "/sign-in/email": { window: 60, max: 5 },
    "/request-password-reset": { window: 60, max: 3 },
    "/reset-password": { window: 60, max: 3 }, // explicit house rule
    "/health-check-route": false,             // opt out only for non-sensitive paths
  },
}
```

## CSRF and origin checks

Better Auth pairs `Origin` checks, Fetch Metadata checks, first-login protection, and redirect/callback URL validation. Keep **both** `disableCSRFCheck` and `disableOriginCheck` set to `false` in production:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  advanced: {
    disableCSRFCheck: false,   // preserves CSRF, Origin, and Fetch Metadata defenses
    disableOriginCheck: false, // distinct flag: enforces trustedOrigins on callback/redirect URLs
  },
});
```

`disableOriginCheck` is separate from `disableCSRFCheck`: turning it on disables validation of `callbackURL`, `redirectTo`, `errorCallbackURL`, and `newUserCallbackURL` against `trustedOrigins`, exposing open-redirect and callback-hijacking paths. Never disable either flag outside isolated test harnesses (or when a verified equivalent defense replaces CSRF). Source: `packages/core/src/types/init-options.ts`.

## Trusted origins and multi-domain hosts

The origin derived from `baseURL` is trusted automatically. Enumerate every additional frontend, admin, or mobile origin explicitly via `trustedOrigins` or `BETTER_AUTH_TRUSTED_ORIGINS`:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  baseURL: "https://api.example.com",
  trustedOrigins: [
    "https://app.example.com",
    "https://admin.example.com",
  ],
});
```

### Multi-domain allowlists (`baseURL.allowedHosts`)

When serving multiple production domains or preview deployments, declare an explicit allowlist so unrecognized hosts fail closed:

```ts
export const auth = betterAuth({
  baseURL: {
    allowedHosts: [
      "app.example.com",
      "admin.example.com",
      "*.preview.example.com",
    ],
    protocol: "https",
  },
});
```

Entries in `allowedHosts` are trusted automatically, and unknown hosts are rejected unless a `fallback` host is deliberately configured. In `1.7.x`, forwarded host/protocol headers are ignored by default here; enable `advanced.trustedProxyHeaders` only when a trusted reverse proxy owns and strips/overwrites those headers. For custom tenant domains, validate against the authoritative active-domain table rather than trusting raw request headers.

### Wildcards and dynamic origin resolution

Wildcard patterns (such as `"https://*.example.com"` or mobile schemes like `"exp://192.168.*.*:*/*"`) were tightened in `1.7.16`/`1.7.17`; also note `1.7.27` enforces `Origin` validation on `/sign-in/anonymous`. For multi-tenant origins, compute allowed origins strictly from stored, verified tenant records:

```ts
trustedOrigins: async (request) => {
  const requestedHost = resolveCanonicalRequestHost(request); // proxy-normalized host helper
  const domain = await lookupActiveTenantDomain(requestedHost); // authoritative DB/registry lookup
  return domain ? [domain.canonicalOrigin] : [];
}
```

Invalid callback, redirect, or `Origin` values receive HTTP 403. Never interpolate unvalidated host headers or tenant slugs into returned origins.

## Session security and cookie cache

Configure session lifetime, rolling refresh cadence, and freshness thresholds to match the application's risk profile:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  session: {
    expiresIn: 60 * 60 * 24 * 7, // total session lifetime (seconds)
    updateAge: 60 * 60 * 24,     // rolling refresh interval (seconds)
    freshAge: 60 * 60,           // recency threshold for step-up / sensitive mutations
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,            // cache TTL in seconds
      strategy: "jwe",           // "compact" (HMAC) | "jwt" (HS256/JWKS) | "jwe" (encrypted)
      version: "1",              // string or async () => string; bump to invalidate all cached cookies
      refreshCache: false,       // keep false unless sliding stateless cache refresh is required
    },
  },
});
```

- Strategy trade-offs: `"compact"` (Base64url + HMAC, smallest payload), `"jwt"` (signed JWT; pairs with the JWT plugin's `sessionCookieCache: true` for managed JWKS signing), `"jwe"` (encrypted payload — preferred whenever session claims carry sensitive attributes).
- **Revocation semantics:** any cached cookie can remain accepted on other devices until `maxAge` elapses unless invalidated. Use `cookieCache.version` (static bump or async lookup) for emergency global cache busting, keep `maxAge` short, and force an authoritative lookup on privileged actions (role/membership mutations, billing, security settings):

```ts
const session = await auth.api.getSession({
  headers,
  query: { disableCookieCache: true },
});
```

Since `1.7.16` (extended in `1.7.28`), Better Auth itself bypasses cached session state and checks the authoritative session store for sensitive built-in endpoints (passkey registration, device auth, 2FA changes, backup-code generation, social linking, and phone changes).

## JWT and JWKS hardening

When issuing JWTs via the JWT plugin (`better-auth/plugins/jwt`):

- **Set explicit `jwt.issuer` and `jwt.audience`:** omitting either triggers a warning since `1.7.12` and weakens cross-service token scoping.
- **Pinned algorithm verification:** since `1.7.12`, JWT plugin verification and JWT session cookie caches verify tokens strictly against the stored key's algorithm rather than trusting the untrusted token header `alg`.
- **Managed rotation and cookie-cache signing:** configure `jwks.rotationInterval` and `jwks.gracePeriod` so keys rotate with a clean verification overlap, and set `sessionCookieCache: true` if cookie-cache JWTs should be signed through managed JWKS.
- **Supported algorithms (`1.7.30` stable vs upcoming `1.8.0`):**
  - On `1.7.30` stable, `jwks.keyPairConfig.alg` supports `EdDSA` (Ed25519 default), `ES256`, `ES512`, `PS256`, and `RS256`. `1.7.30` also rejects DPoP header JWKs carrying ML-DSA (`AKP`) private seeds.
  - On `main` / upcoming `1.8.0` (not in `1.7.x`): adds `ES384` and post-quantum `ML-DSA-44` / `ML-DSA-65` / `ML-DSA-87` (FIPS 204 `AKP` keys). Verify the installed release before configuring `ES384` or `ML-DSA-*`.

Source: `packages/better-auth/src/plugins/jwt/types.ts` and [JWT plugin docs](https://www.better-auth.com/docs/plugins/jwt).

## Cookie security

Over HTTPS/production, cookies default to `httpOnly: true`, `secure: true`, `sameSite: "lax"`, `path: "/"`, and the `__Secure-` prefix (`1.7.8` aligned plugin cookie attributes with RFC 6265bis). Customize attributes only when the deployment boundary requires it:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  advanced: {
    useSecureCookies: true,
    cookiePrefix: "myapp",
    defaultCookieAttributes: {
      sameSite: "strict", // tighten when cross-site top-level navigation flows allow it
      path: "/",          // narrow path only if every auth consumer sits beneath that prefix
    },
    crossSubDomainCookies: {
      enabled: false, // enable only when sibling subdomains share one trust boundary
      // domain: ".example.com",
      // additionalCookies: ["session_token", "session_data"],
    },
  },
});
```

Never enable `crossSubDomainCookies` if untrusted user content, third-party apps, or isolated tenants run on sibling subdomains.

## OAuth and social provider security

PKCE is enabled automatically for OAuth flows, and state tokens are 32-character random values expiring after 10 minutes. Since `1.7.15`, social providers also refuse HTTP redirects during token and JWKS exchanges.

### State storage (`storeStateStrategy`)

In `better-auth@1.7.30` (`packages/core/src/types/init-options.ts`), `account.storeStateStrategy` defaults to **`"database"` whenever a database or `secondaryStorage` is configured**, and falls back to `"cookie"` only in stateless setups without either store. Keep server-side state storage enabled:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  account: {
    storeStateStrategy: "database", // default with DB or secondaryStorage; "cookie" only when stateless
    encryptOAuthTokens: true,       // AES-256-GCM encryption for persisted provider tokens
  },
});
```

Enable `encryptOAuthTokens: true` whenever provider access/refresh tokens are stored for downstream API calls. Reserve `skipStateCookieCheck: true` strictly for native mobile flows incapable of maintaining state cookies.

## IP address boundary

Do not trust arbitrary `X-Forwarded-For` values appended by untrusted hops. Configure **either** a single edge-overwritten header **or** an explicit proxy allowlist (`trustedProxies`), and ensure the origin is unreachable except through that proxy/edge layer:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  advanced: {
    ipAddress: {
      // Option A: single header overwritten by a trusted CDN/edge (e.g., Cloudflare)
      ipAddressHeaders: ["cf-connecting-ip"],
      // Option B: CIDR/IP allowlist for reverse proxies; Better Auth walks forwarded chains right-to-left
      // trustedProxies: ["10.0.0.0/8", "172.16.0.0/12"],
      ipv6Subnet: 64, // 128 | 64 | 48 | 32 (default 64)
      disableIpTracking: false,
    },
  },
});
```

When `trustedProxies` is unset, Better Auth skips multi-value `x-forwarded-for` headers and accepts only single-value headers (`packages/core/src/types/init-options.ts`). If no IP resolves while `disableIpTracking` is `false`, rate limiting falls back to the shared fail-closed `no-trusted-ip` bucket.

## Credential lifecycle (email/password, 2FA, session storage)

Confirmed against `better-auth@1.7.30`; import plugins via their dedicated subpaths rather than the root barrel:

```ts
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins/two-factor";

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,       // blocks unverified sign-in (default false)
    resetPasswordTokenExpiresIn: 60 * 30, // 30 minutes (default 1 hour)
    revokeSessionsOnPasswordReset: true,  // default false; set true so reset kills active sessions
  },
  plugins: [
    twoFactor({
      otpOptions: {
        storeOTP: "hashed", // default "plain"; also supports "encrypted" or custom handlers
        allowedAttempts: 5,
      },
      trustDeviceMaxAge: 60 * 60 * 24 * 7, // 7 days (default 30 days)
    }),
  ],
});
```

- When `secondaryStorage` is configured, sessions are stored only in secondary storage unless `session.storeSessionInDatabase: true` is set for SQL auditability/querying.
- **Upcoming `1.8.0-beta` additions (not in `1.7.x`):** `revokeGrantsOnPasswordReset` (OAuth/OIDC grant revocation on reset) and refusing `enableSessionForAPIKeys` on sensitive account operations. Do not rely on these flags on `1.7.x`.
- Sources: [email & password](https://www.better-auth.com/docs/authentication/email-password), [two-factor](https://www.better-auth.com/docs/plugins/2fa), [session management](https://www.better-auth.com/docs/concepts/session-management).

## Database hooks for security auditing

Emit structured audit records from `databaseHooks` without logging raw tokens, passwords, or secrets. Always read the IP address Better Auth already resolved via `advanced.ipAddress` (`data.ipAddress`) rather than parsing raw request headers:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  databaseHooks: {
    session: {
      create: {
        after: async ({ data }) => {
          await auditLog("session.created", {
            userId: data.userId,
            ip: data.ipAddress,
            userAgent: data.userAgent,
          });
        },
      },
      delete: {
        before: async ({ data }) => {
          await auditLog("session.revoked", { sessionId: data.id });
        },
      },
    },
    user: {
      update: {
        after: async ({ data, oldData }) => {
          if (oldData?.email !== data.email) {
            await auditLog("user.email_changed", {
              userId: data.id,
              oldEmail: oldData?.email,
              newEmail: data.email,
            });
          }
        },
      },
    },
    account: {
      create: {
        after: async ({ data }) => {
          await auditLog("account.linked", {
            userId: data.userId,
            provider: data.providerId,
          });
        },
      },
    },
  },
});
```

Returning `false` from a `before` hook aborts the underlying mutation.

## Background tasks and enumeration resistance

Dispatch transactional emails (verification, password reset, magic link) out-of-band through the platform's background task hook so outbound mail latency cannot leak whether an account exists:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  advanced: {
    backgroundTasks: {
      handler: (promise) => {
        // Wire to the runtime's waitUntil primitive (e.g., Vercel waitUntil or Cloudflare ctx.waitUntil)
        waitUntil(promise);
      },
    },
  },
});
```

Pair background dispatch with uniform, generic responses (for example, `"Invalid credentials"` instead of `"User not found"`) across sign-in, sign-up, verification resend, and password-reset endpoints; see [auth-flows.md](auth-flows.md) for the UX contracts.

## Complete security configuration example (`better-auth@1.7.30`)

```ts
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins/two-factor";

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: "https://api.example.com",
  trustedOrigins: [
    "https://app.example.com",
    "https://*.preview.example.com",
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    revokeSessionsOnPasswordReset: true,
  },

  // Requires secondaryStorage.increment(key, ttl) when storage is "secondary-storage"
  rateLimit: {
    enabled: true,
    storage: "secondary-storage",
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 3 },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    freshAge: 60 * 60,
    cookieCache: {
      enabled: true,
      maxAge: 300,
      strategy: "jwe",
      version: "1",
    },
  },

  account: {
    encryptOAuthTokens: true,
    storeStateStrategy: "database",
  },

  plugins: [
    twoFactor({
      otpOptions: {
        storeOTP: "hashed",
        allowedAttempts: 5,
      },
      trustDeviceMaxAge: 60 * 60 * 24 * 7,
    }),
  ],

  advanced: {
    disableCSRFCheck: false,
    disableOriginCheck: false,
    useSecureCookies: true,
    cookiePrefix: "myapp",
    defaultCookieAttributes: {
      sameSite: "lax",
    },
    ipAddress: {
      ipAddressHeaders: ["cf-connecting-ip"], // or set trustedProxies: ["10.0.0.0/8"] behind reverse proxies
      ipv6Subnet: 64,
      disableIpTracking: false,
    },
    backgroundTasks: {
      handler: (promise) => waitUntil(promise),
    },
  },

  // Add databaseHooks from "Database hooks for security auditing" above.
});
```
