---
name: automated-traffic-pipeline
description: >-
  pSEO generation, auto-indexing, RSS/visual flywheels, freshness crons, attribution. Not pSEO template/indexation strategy (seo-website-builder) or AEO/GEO (ai-traffic-os). Triggers: traffic engine.
---

# Automated Traffic Pipeline Engine

An architecture for building self-sustaining, scalable, and automated traffic systems that continuously generate organic search, AI search recommendation, visual discovery, and referral traffic.

---

## 5 Pillars of Automated Traffic Systems

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    5 PILLARS OF AUTOMATED TRAFFIC SYSTEMS                       │
├──────────────────────────┬──────────────────────────────────────────────────────┤
│ 1. Programmatic SEO      │ Data-driven page generation (500–10,000+ pages)     │
│    (pSEO Engine)         │ with high Information Gain & unique data points.      │
├──────────────────────────┼──────────────────────────────────────────────────────┤
│ 2. Automated Indexing    │ IndexNow push + accurate sitemaps (Search Console    │
│    (Push Pipeline)       │ sitemap submit for Google) on publish/update events. │
├──────────────────────────┼──────────────────────────────────────────────────────┤
│ 3. Freshness Engine      │ Cron-based scheduled updates for <lastmod>, data     │
│    (Content Maintenance) │ points, and pricing on an evidence-based cadence.     │
├──────────────────────────┼──────────────────────────────────────────────────────┤
│ 4. Multi-Channel         │ Automated RSS syndication & Pinterest 2:3 Pin asset  │
│    Distribution Flywheel │ generation for cross-channel visual discovery.       │
├──────────────────────────┼──────────────────────────────────────────────────────┤
│ 5. Closed-Loop Revenue   │ Real-time Meta CAPI + Google Ads Consent Mode      │
│    Attribution           │ v2 + Dual-Path AI Referral tracking integration.     │
└──────────────────────────┴──────────────────────────────────────────────────────┘
```

---

## Pair with

- `seo-website-builder` owns IndexNow, sitemap and robots rules, `scripts/sitemap.mjs` and `scripts/check-page.mjs`; load its `IMPLEMENTATION_SPEC.md` before generating pages or sitemaps.
- `ai-traffic-os` owns answer-engine crawler policy; `copywriting`/`writer` own page copy.
- Google's spam policies (scaled content abuse, doorway abuse, spam updates in March, June, August, September and December 2026; the January 2027 core update is pre-announced around freshness for longer, complex questions) are the limit on this pipeline; a pipeline that cannot show information gain per page should not run.
- Google's AI optimization guide names one pSEO trap directly: creating separate content for every possible variation of how people might search, fan-out queries included, primarily to manipulate rankings or generative AI responses violates the scaled content abuse policy. Generate a page only when it answers a distinct need with its own data.

## Reference Manifest

| Task | Read |
| --- | --- |
| Programmatic SEO (pSEO) data modeling, Astro/Next.js dynamic routes, and anti-thin-content rules | [Programmatic SEO Engine](references/PSEO_ENGINE.md) |
| Automated Indexing Pipeline (publish-event hook, IndexNow API, accurate sitemap; protocol owned by `seo-website-builder`) | [Auto Indexing Pipeline](references/AUTO_INDEXING_PIPELINE.md) |
| Cron-based content freshness maintenance & scheduled sitemap regeneration (`llms.txt` is optional and has no documented effect on Google) | [Freshness & Maintenance Engine](references/FRESHNESS_ENGINE.md) |
| Automated Pin asset generation & RSS syndication flywheel | [Multi-Channel Distribution](references/MULTI_CHANNEL_DISTRIBUTION.md) |

---

## Core Operational Rules

1. **Information Gain Rule**: Every programmatically generated page MUST contain unique data points, custom comparisons, calculations, or localized facts. NEVER generate copy-paste templated pages with only city/keyword replacement. Google's spam policies name both **scaled content abuse** ("many pages are generated for the primary purpose of manipulating search rankings and not helping users", explicitly including generative AI) and **doorway abuse**.
2. **Instant Push on Publish**: Whenever a new page is generated, materially updated, or removed, trigger the IndexNow call (`api.indexnow.org`) and regenerate the sitemap. Google is not an IndexNow participant and its Indexing API is limited to `JobPosting`/`BroadcastEvent`. Regenerating `llms.txt` is optional; Google says no AI text files are needed for its AI features.
3. **Configurable Freshness Review**: Review material facts on a cadence chosen for their volatility. A 90-day interval is a local starting heuristic, not a search-engine rule; make it configurable, and update `<lastmod>`, the visible page date, or push indexing notifications only after meaningful content changes. Google counts main content, structured data or links as significant, not a copyright year, and says not to change a page's date unless the content substantially changed.
4. **Visual & Social Auto-Syndication**: Auto-generate a 2:3 vertical Pin graphic (1000 × 1500 px) for every new high-value page and publish to Pinterest boards.
5. **Durable Attribution Context**: Store `gclid`, `gbraid`, `wbraid`, `_fbp`, `_fbc`, and `utm_source` across the entire funnel so automated traffic converts into verifiable revenue.

## Sources (accessed 2026-10-02; Google AI guide URL updated 2026-12-07; spam/core updates and date rule rechecked 2026-12-19)

- Google spam policies (scaled content abuse, doorway abuse): https://developers.google.com/search/docs/essentials/spam-policies
- IndexNow participants: https://www.indexnow.org/searchengines.json; protocol limits and response codes: https://www.indexnow.org/documentation
- Google AI optimization guide (replaced retired `ai-features` on 2026-12-02; no AI text files or special schema needed): https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Search Status Dashboard (spam/core update dates): https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history; date rule: https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality#best-practices; `<lastmod>` significance: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google crawl budget guide scope (1M+ pages weekly change, or 10k+ pages daily change): https://developers.google.com/crawling/docs/crawl-budget
- Syndication vs `rel=canonical`: https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting
