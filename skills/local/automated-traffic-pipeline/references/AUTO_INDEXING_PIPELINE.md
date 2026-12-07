# Automated Indexing Pipeline (Instant Push Engine)

The IndexNow protocol, participant list and sitemap rules are owned by `seo-website-builder` (`INDEXNOW_PLAYBOOK.md`, `SITEMAP_SUBMISSION.md`); this file only wires them to a publish event and must not restate them. Waiting for search engine crawlers to discover new or updated pages naturally can take weeks. An Automated Indexing Pipeline pushes new URLs to search engines **within seconds of publication**.

---

## 1. Multi-Engine Indexing Workflow

```text
PAGE CREATED / UPDATED / DELETED
              │
              ▼
   WEBHOOK / SERVER ACTION
              │
      ┌───────┴────────────────────────┐
      ▼                                ▼
IndexNow API                  Update sitemap.xml
(participating engines)       (real lastmod only)
                                       │
                                       ▼
                             Google Search discovery via
                             sitemap/Search Console; Indexing API
                             only for eligible page types
```

Do not duplicate protocol rules here: read `seo-website-builder` (`references/INDEXNOW_PLAYBOOK.md` for the canonical IndexNow participant list, key constraints, and HTTP status-code semantics; `references/SITEMAP_SUBMISSION.md` for Google sitemap submission and the `JobPosting`/`BroadcastEvent`-only Indexing API boundary) before modifying the publish hook below.

---

## 2. Server Pipeline Helper (`indexingPipeline.ts`)

```typescript
interface PublishEventPayload {
  urls: string[]; // Absolute HTTPS URLs
  host: string;   // e.g. "example.com"
  indexNowKey: string;
}

export async function runAutomatedIndexingPipeline({ urls, host, indexNowKey }: PublishEventPayload) {
  if (!urls.length) return;

  console.log(`[INDEX-PIPELINE] Processing ${urls.length} URLs for ${host}`);

  // 1. Fire IndexNow (shared with every participating engine); max 10,000 URLs per POST
  if (urls.length > 10_000) throw new Error("IndexNow: split into batches of 10,000 URLs");
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: indexNowKey,
        keyLocation: `https://${host}/${indexNowKey}.txt`,
        urlList: urls
      })
    });
    if (res.status !== 200 && res.status !== 202) {
      console.error(`[INDEXNOW-PUSH-REJECTED] ${res.status}`, await res.text());
    }
  } catch (err) {
    console.error("[INDEXNOW-PUSH-FAILED]", err);
  }

  // 2. Log event for Sitemap & LLM text update triggers
  console.log(`[SITEMAP-REFRESH] Queued ${urls.length} URLs for sitemap regeneration.`);
}
```
