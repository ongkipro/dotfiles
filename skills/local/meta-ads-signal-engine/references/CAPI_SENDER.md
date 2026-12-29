# CAPI Sender & Outbox Pattern

Meta Conversions API (CAPI) allows server-side transmission of conversion events directly to Meta's servers (`https://graph.facebook.com/{version}/{pixel_id}/events`).

> Resolve `{version}` from the changelog before coding — see the version block in `SKILL.md`. The `v22.0` strings that used to be baked into this file were four releases stale by 2026-10-02 (latest then: v26.0).

---

## TypeScript CAPI Sender Implementation

```typescript
import { createHash } from 'crypto';

interface CapiEventPayload {
  event_name: string;
  event_time: number; // Unix seconds; >7 days old fails the WHOLE request
  event_id: string;
  event_source_url?: string;
  action_source:
    | 'website' | 'app' | 'email' | 'phone_call' | 'chat'
    | 'physical_store' | 'system_generated' | 'business_messaging' | 'other';
  user_data: {
    em?: string[]; // SHA-256 hashed
    ph?: string[]; // SHA-256 hashed
    fn?: string[]; // SHA-256 hashed
    ln?: string[]; // SHA-256 hashed
    external_id?: string[]; // SHA-256 hashed
    fbp?: string; // RAW — send only from stored _fbp cookie (never mint server-side; SDK setRequestContext omits it when absent)
    fbc?: string; // RAW
    client_ip_address?: string; // RAW
    client_user_agent?: string; // RAW
  };
  custom_data?: {
    currency?: string;
    value?: number;
    content_ids?: string[];
    contents?: Array<{ id: string; quantity: number; item_price?: number }>;
    num_items?: number; // InitiateCheckout only
    content_type?: 'product' | 'product_group';
    order_id?: string;
  };
}

interface SendCapiParams {
  pixelId: string;
  accessToken: string;
  testEventCode?: string;
  events: CapiEventPayload[];
}

export async function sendCapiEvents({
  pixelId,
  accessToken,
  testEventCode,
  events
}: SendCapiParams): Promise<{ success: boolean; data?: any; error?: any }> {
  // Meta documents `access_token` as a request parameter (query string or form
  // field; using-the-api, checked 2026-12-29), not an Authorization header. Send
  // it in the body: a URL lands in access logs, proxies, and error trackers.
  const url = `https://graph.facebook.com/${META_GRAPH_API_VERSION}/${pixelId}/events`;

  const body = new FormData();
  body.set('data', JSON.stringify(events));
  body.set('access_token', accessToken);
  if (testEventCode) body.set('test_event_code', testEventCode);

  try {
    const res = await fetch(url, {
      method: 'POST',
      body
    });

    const result = await res.json();
    if (!res.ok) {
      console.error('[META-CAPI-ERROR]', result);
      return { success: false, error: result };
    }
    return { success: true, data: result };
  } catch (err) {
    console.error('[META-CAPI-NETWORK-ERROR]', err);
    return { success: false, error: err };
  }
}
```

---

## Request rules that are easy to miss (checked 2026-12-29)

- **Website events require** `client_user_agent`, `action_source` and
  `event_source_url` ([parameters](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters)). `referrer_url` is optional:
  the HTTP referrer seen by the page ([server event](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/server-event)).
- **`test_event_code` is not a sandbox.** Meta: such events "are not dropped" and
  are used for targeting and ads measurement ([using the API](https://developers.facebook.com/documentation/ads-commerce/conversions-api/using-the-api)).
  Never test with a fake `Purchase` on a live dataset; use a low-value event, and
  remove the code from production payloads.
- **Limits:** up to 1,000 events in `data`; one `event_time` older than 7 days
  fails the whole request.
- **`num_items`** is for `InitiateCheckout` only ([custom data](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/custom-data)).
- **US Limited Data Use** is `data_processing_options` with its country and state
  fields. An empty array states that LDU is off
  ([data processing options](https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/data-processing-options)).
  Whether to send it is the owner's legal decision, not a match-quality fix.

---

## Transactional Event Outbox — Cloudflare Workers + D1 (house stack)

The Postgres variant below is the reference shape. On the Workers/D1 stack the differences matter, so build it this way instead:

```sql
CREATE TABLE capi_event_outbox (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id       TEXT NOT NULL UNIQUE,   -- also the replay guard
  event_name     TEXT NOT NULL,
  payload        TEXT NOT NULL,          -- JSON string; D1 has no JSONB
  status         TEXT NOT NULL DEFAULT 'pending',
  attempts       INTEGER NOT NULL DEFAULT 0,
  max_attempts   INTEGER NOT NULL DEFAULT 5,
  last_error     TEXT,
  next_retry_at  TEXT NOT NULL,          -- ISO 8601; SQLite has no timestamptz
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX capi_event_outbox_due_idx ON capi_event_outbox (status, next_retry_at);
```

Four rules for this stack (rule 0 applies to any stack):

0. **Expire, don't retry forever.** Meta rejects a request whose any `event_time` is more than 7 days old ([server event parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event), accessed 2026-10-02). Mark such rows `failed` instead of retrying, and send one event per request (as the worker below does) so a stale row cannot sink fresh ones.
1. **Enqueue with `INSERT OR IGNORE` on `event_id`.** A replayed browser request then costs one no-op write instead of a duplicate conversion — the same guarantee `event_id` gives inside Meta, enforced one layer earlier.
2. **Drain on traffic, not on cron.** If a framework adapter owns the Worker entrypoint (Astro's Cloudflare adapter does), adding a `scheduled` handler means a custom entry plus `triggers.crons` in every tenant environment. An ads storefront always has traffic, so draining a bounded batch after the response via `ctx.waitUntil` is simpler and needs no new binding. Reach for Queues or Cron Triggers only when traffic is genuinely bursty or the entrypoint is yours.
3. **Keep the backoff decision a pure function.** `decideRetry(outcome, attempts, maxAttempts)` is then testable without a database or a live Meta — which is the only way this logic ever gets tested at all.

If the ORM does not model indexes or triggers, declare them in the schema file anyway rather than only in a hand-written migration. An invariant the schema cannot see is one a rebuild silently drops.

## Transactional Event Outbox Schema (PostgreSQL reference)

To guarantee zero event loss during network glitches or Meta API rate limits (HTTP 429), use an Outbox queue:

```sql
CREATE TABLE capi_event_outbox (
    id BIGSERIAL PRIMARY KEY,
    event_id VARCHAR(128) NOT NULL UNIQUE,
    event_name VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, sent, failed
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 5,
    last_error TEXT,
    next_retry_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_capi_outbox_pending ON capi_event_outbox (status, next_retry_at) WHERE status = 'pending';
```

---

## Outbox Retry Worker (TypeScript)

```typescript
export async function processOutboxQueue(db: any, pixelId: string, accessToken: string) {
  // Pick up to 50 pending events due for retry
  const pendingEvents = await db.query(
    `SELECT * FROM capi_event_outbox 
     WHERE status = 'pending' AND next_retry_at <= NOW() AND attempts < max_attempts 
     ORDER BY id ASC LIMIT 50`
  );

  if (!pendingEvents.rows.length) return;

  const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;
  const nowSeconds = Math.floor(Date.now() / 1000);

  for (const row of pendingEvents.rows) {
    // Enforce Rule 0: Meta rejects events whose event_time is >7 days old.
    if (typeof row.payload?.event_time === 'number' && nowSeconds - row.payload.event_time > SEVEN_DAYS_SECONDS) {
      await db.query(
        `UPDATE capi_event_outbox
         SET status = 'failed', last_error = $1, updated_at = NOW()
         WHERE id = $2`,
        ['Expired: event_time is older than 7 days', row.id]
      );
      continue;
    }

    const res = await sendCapiEvents({ pixelId, accessToken, events: [row.payload] });

    if (res.success) {
      await db.query(`UPDATE capi_event_outbox SET status = 'sent', updated_at = NOW() WHERE id = $1`, [row.id]);
    } else {
      const isRateLimit = res.error?.error?.code === 4 || res.error?.error?.code === 17;
      const isInvalidToken = res.error?.error?.code === 190;
      
      // Exponential backoff: 2^attempts * 60 seconds (1m, 2m, 4m, 8m, 16m)
      const backoffMinutes = Math.pow(2, row.attempts + 1);
      const nextRetry = isRateLimit ? 'NOW() + INTERVAL '\''15 minutes'\''' : `NOW() + INTERVAL '${backoffMinutes} minutes'`;
      
      const finalStatus = (row.attempts + 1 >= row.max_attempts || isInvalidToken) ? 'failed' : 'pending';

      await db.query(
        `UPDATE capi_event_outbox 
         SET attempts = attempts + 1, status = $1, last_error = $2, next_retry_at = ${nextRetry}, updated_at = NOW() 
         WHERE id = $3`,
        [finalStatus, JSON.stringify(res.error), row.id]
      );
    }
  }
}
```

---

## CAPI Integration Strategy: Direct CAPI vs CAPI Gateway

| Dimension | Direct CAPI (Recommended) | CAPI Gateway (AWS/Cloudflare) |
| --- | --- | --- |
| **Control** | Full control over payloads, outbox retries, and COD event triggers | Zero-code, automatic proxying from browser pixel |
| **Custom Funnels** | Perfect for custom landing pages, Astro/Next.js, Scalev, D1 | Limited to standard web pixel traffic |
| **COD Confirmation** | Allows firing Purchase ONLY after backend admin confirmation | Fires on browser thank-you page load (High COD risk) |
| **Maintenance** | Handled in codebase via TypeScript SDK / Outbox Worker | Requires managing AWS/Cloudflare container instance |
