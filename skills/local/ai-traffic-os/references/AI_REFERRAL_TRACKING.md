# AI Referral Tracking

Measure what was observed, label the rest `unknown`. Three signals exist and none is complete: the HTTP referrer, an explicit campaign parameter, and the vendor's own first-party report. Never assign an AI source to a visit that carried none of them, and never present a classifier output as a vendor-reported number.

## What is documented, what is not

| Fact | Evidence | Retrieved |
| --- | --- | --- |
| ChatGPT adds `utm_source=chatgpt.com` to referral URLs from ChatGPT search | OpenAI [Publishers and Developers FAQ](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq): the live URL now serves an unrelated article, the text was read from an [archived copy of 2026-10-04](https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq). OpenAI's current [search help page](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) says only to allow `OAI-SearchBot` and its IPs | 2026-11-21 |
| GA4's default **AI Assistant** channel exists | Google: users from sources like ChatGPT, Gemini, Deepseek, Copilot or Grok; it **excludes AI Overviews and AI Mode**; it is set when the referrer matches a list of AI assistants, and `medium = ai-assistant` | [Analytics Help](https://support.google.com/analytics/answer/9756891), 2026-11-21 |
| Google reports generative-AI **Clicks, Impressions, and Average CTR** (since 2026-12-01) | [Generative AI performance report](https://support.google.com/webmasters/answer/16984139), [December 1 update](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights) & [Search updates](https://developers.google.com/search/updates): Clicks, Impressions, and Average CTR globally (plus AI Query Groups in Search Console Insights) by page, country, device, date; AI Overviews and AI Mode; absent when impressions are too few | 2026-12-07 |
| Google appends `googsrc=ai-uk` to UK generative-AI clicks (since 2026-12-01) | [Identify Google Search traffic](https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic#ai-features): UK users only; organic links in AI Overviews, AI Mode and Discover AI (not Google Ads); appended to any existing query string; no effect on crawling or ranking. Google warns that redirects which drop the query string, and client-side (JS or `meta refresh`) redirects, lose `googsrc` and the `Referer`: keep the parameter through redirects and consent flows. Google Search sends an `origin`-only `Referer` (no path, no query). Copy-shared URLs carrying the parameter are a local inference, not in Google's page | 2026-12-19 |
| Bing reports **citations** | [AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/): total citations, average cited pages, grounding queries (a sample), page-level activity; Copilot, AI summaries in Bing, select partners | 2026-11-21 |
| A tag can vanish | October 2026: inline answer links lost `utm_source` (links in the Sources panel kept it) and, per Adobe's Cedric Huesler, the referrer, for about a week; Huesler reported OpenAI confirmed a bug and a fix from Oct 15 ([Search Engine Journal, 2026-10-15](https://www.searchenginejournal.com/chatgpt-traffic-drop-appears-to-be-a-tracking-problem/593157/); a trade-press report of a vendor statement made to one person, not an OpenAI page) | 2026-11-21 |
| Gemini began tagging links with UTM parameters, **undocumented** | [Search Engine Journal](https://www.searchenginejournal.com/google-gemini-adds-utm-parameters-for-referral-attribution/591754/); Google's John Mueller confirmed he saw it; no Google page describes when it applies | 2026-11-21 |

What this means for the classifier:

- Treat `utm_source=chatgpt.com` as the one documented tag, **not as permanent**. Annotate 2026-10-08 to 2026-10-15 in any trend line before reading a drop as lost interest, and compare "ChatGPT" and "Direct" per landing page side by side.
- A plain `google.*` referrer stays `unknown`/`google_search`, never a global AI source or session-level AI attribution: AI Overviews and AI Mode are not separable from Search by referrer globally. Use Search Console's Generative AI performance report for first-party Clicks, Impressions, and Average CTR (live 2026-12-01; do not invent conversions or unsupported API breakdowns; missing report data means "not enough impressions or not enabled", not zero). For UK traffic only, `googsrc=ai-uk` (live 2026-12-01) marks clicks from UK Search/Discover generative AI features, but because it is UK-only, aggregates Search + Discover AI, and bleeds when users copy-share URLs, `classifyReferral` intentionally keeps it out of the global AI-assistant classifier — log it separately if tracking UK Search/Discover AI.
- The hostnames and `utm_source` values below are a **local heuristic**. Confirm them against your own referrer logs before trusting `high`.

## Classifier and endpoint validation

Copy the region verbatim (valid JavaScript and TypeScript). It is pure: no DOM, no network, so a unit test can exercise it. `scripts/ai-traffic.test.mjs` fails if this block differs from `scripts/measure.mjs`.

<!-- measure.mjs:begin -->
```js
export const AI_SOURCES = ['chatgpt', 'perplexity', 'claude', 'gemini', 'copilot'];

const HOSTS = {
  chatgpt: ['chatgpt.com', 'chat.openai.com'],
  perplexity: ['perplexity.ai'],
  claude: ['claude.ai'],
  gemini: ['gemini.google.com'],
  copilot: ['copilot.microsoft.com'],
};
// Exact (lower-cased) utm_source values only. Substring matching would turn "?utm_source=notclaude-fan" into a claude visit.
const UTM_SOURCES = {
  'chatgpt.com': 'chatgpt', chatgpt: 'chatgpt', perplexity: 'perplexity', 'perplexity.ai': 'perplexity',
  claude: 'claude', 'claude.ai': 'claude', gemini: 'gemini', 'gemini.google.com': 'gemini',
  copilot: 'copilot', 'copilot.microsoft.com': 'copilot',
};

const hostOf = (value) => { try { return new URL(value).hostname.toLowerCase(); } catch { return ''; } };
const onHost = (host, domain) => host === domain || host.endsWith('.' + domain);

/**
 * { referrer, search } -> { source, confidence, via }. via: 'referrer' | 'utm' | 'none'.
 * A plain google.* referrer stays unclassified on purpose: AI Overviews and AI Mode are not separable from Search by referrer
 * globally (use Search Console's Generative AI report for first-party Clicks/Impressions/CTR, live 2026-12-01). Google's
 * googsrc=ai-uk param (2026-12-01) is UK-only, combines Search + Discover AI, and bleeds on shared URLs — track it separately.
 */
export function classifyReferral({ referrer = '', search = '' } = {}) {
  const host = hostOf(referrer);
  for (const [source, domains] of Object.entries(HOSTS)) if (domains.some((d) => onHost(host, d))) return { source, confidence: 'high', via: 'referrer' };
  const utm = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  if (utm && UTM_SOURCES[utm]) return { source: UTM_SOURCES[utm], confidence: 'medium', via: 'utm' };
  return { source: 'unknown', confidence: 'low', via: 'none' };
}

/**
 * Trust boundary for POST /api/referral. Returns a minimal event or null. Stores the referrer HOST only (a full referrer URL can carry
 * query strings and search terms) and a landing PATH only; user agent and IP are deliberately not part of the event.
 */
export function cleanReferralEvent(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (!AI_SOURCES.includes(data.source)) return null;
  if (typeof data.page !== 'string' || data.page.length === 0 || data.page.length > 2048 || !data.page.startsWith('/') || data.page.startsWith('//') || /[\u0000-\u001f\u007f]/.test(data.page)) return null;   // control chars: PostgreSQL text cannot store NUL
  const confidence = ['high', 'medium', 'low'].includes(data.confidence) ? data.confidence : 'low';
  const referrerHost = typeof data.referrer === 'string' ? hostOf(data.referrer).slice(0, 253) || null : null;
  return { source: data.source, confidence, landingPath: data.page.split(/[?#]/)[0], referrerHost };
}
```
<!-- measure.mjs:end -->

Why it is shaped this way (each point is an executed test):

- **Hostname match, not `includes`.** `"https://evil-chatgpt.com.attacker.test/".includes("chatgpt.com")` is true; a hostname comparison is not fooled, and neither is the vendor name in a path or query.
- **`utm_source` is compared exactly.** A substring test turns `?utm_source=notclaude-fan` into a claude visit. `utm_medium` is not a source. A free-form `ref_ai` value is not trusted.
- **The endpoint stores a host and a path, not the referrer URL or the user agent.** A full referrer URL can carry a search query, and user agent plus IP is a fingerprint; neither is needed to count visits. The endpoint is a trust boundary: the page must be a same-site path, with no control characters (PostgreSQL text cannot store NUL).
- **Referrer outranks the query string**, because it is set by the browser; the query string is whatever was in the link.

## Wiring

Browser (Astro or any framework):

```ts
import { classifyReferral } from "./ai-referral.js";

const { source, confidence } = classifyReferral({ referrer: document.referrer, search: location.search });
if (source !== "unknown") {
  // sessionStorage may remember a source already observed in this session; it cannot recover one that was never seen.
  sessionStorage.setItem("ai_traffic_source", source);
  const body = JSON.stringify({ source, confidence, page: location.pathname + location.search, referrer: document.referrer });
  if (!navigator.sendBeacon?.("/api/referral", body)) {
    fetch("/api/referral", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
  }
}
```

The endpoint reads the body as text, so it does not depend on the request's `Content-Type`. Apply consent, retention, minimization and access-control rules for your jurisdiction before collecting even this; a referrer host is still behavioral data.

Endpoint (Astro shown; the same body works in any runtime):

```ts
import type { APIRoute } from "astro";
import { cleanReferralEvent } from "../../lib/ai-referral.js";

export const POST: APIRoute = async ({ request }) => {
  // lazy: a chunked body without Content-Length is still read in full; set a body-size limit at the CDN or WAF
  if (Number(request.headers.get("content-length") ?? 0) > 4096) return new Response(null, { status: 413 });
  const raw = await request.text();
  if (raw.length > 4096) return new Response(null, { status: 413 });
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const event = cleanReferralEvent(data);
  if (!event) return new Response(null, { status: 400 });
  // insert with a parameterized query; never build SQL from event fields
  await db.insert(referralEvents).values(event); // db, referralEvents: your Drizzle client and table
  return new Response(null, { status: 204 });
};
```

Rate-limit this route and apply your CSRF stance: it is unauthenticated by design, so anyone can post to it, and the counts are indicative, not evidence. Do not log the raw body.

## Schema and query

```sql
CREATE TABLE referral_events (
  id            bigserial PRIMARY KEY,
  source        text NOT NULL CHECK (source IN ('chatgpt','perplexity','claude','gemini','copilot')),
  confidence    text NOT NULL CHECK (confidence IN ('high','medium','low')),
  landing_path  text NOT NULL CHECK (length(landing_path) <= 2048),
  referrer_host text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX referral_events_created_idx ON referral_events (created_at);

-- observed AI visits per source and landing path, last 30 days
SELECT source, landing_path, count(*) AS visits
FROM referral_events
WHERE created_at >= now() - interval '30 days'
GROUP BY source, landing_path
ORDER BY visits DESC;
```

Add a retention job (delete rows older than your stated retention). Compare these counts with the analytics tool's own AI channel and with the engine reports in [AI visibility monitoring](AI_VISIBILITY_MONITORING.md); where they disagree, say so rather than averaging.
