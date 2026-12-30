---
name: ai-traffic-os
description: >-
  AEO/GEO: AI-bot/agent access (robots.txt, IP verification), answer content, AI visibility/referral tracking. Not classic SEO (seo-website-builder) or pSEO pipeline. Triggers: AEO, GEO, ai traffic, AI overviews, agent traffic.
---

# AI Traffic OS

Design discoverable, source-backed web content without inventing a special ranking formula for generative answers. Google states that AI Overviews and AI Mode use the same foundational SEO requirements as Google Search and have no additional technical requirements. Other vendors publish their own bot controls and may change them independently.

## Evidence policy

Before recommending crawler rules, participation settings, reporting features,
or vendor-specific markup:

1. Retrieve the vendor's current official crawler documentation.
2. Record the retrieval date and the exact user-agent token.
3. Separate documented behavior from local editorial or analytics heuristics.
4. Never promise citation, ranking, traffic lift, or attribution recovery. Vendor eligibility is not a guarantee of selection.
5. Treat `llms.txt`, custom `data-*` attributes, passage length, and answer-box styling as optional publishing conventions unless a target vendor's current official documentation says otherwise. Google says `llms.txt`, "chunking" and inauthentic mentions are not needed and neither help nor hurt (guide 2026-05-15, note 2026-06-15); Semrush found no correlation with AI visibility and Ahrefs found 97% of files across 137 000 domains never requested (both industry studies, not vendor documentation).
6. Third-party "AEO/GEO" tools have no access to Google's ranking data and cannot guarantee results (Google, 2026-06-05); cite their numbers as studies, never as Google facts.

Primary starting points:

- [Google: generative-AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: generative-AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports)
- [Google: control how content is used for generative AI](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) and [attribution and factuality](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality) (both 2026-11-24)
- [OpenAI: Businesses in ChatGPT / Business Hub](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt)
- [Google: content-sharing controls](https://developers.google.com/search/docs/crawling-indexing/control-what-you-share)
- [Google common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers)
- [OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [Anthropic crawler controls](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
- [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- [Applebot](https://support.apple.com/en-us/119829)
- [Google user-triggered fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers)
- [OpenAI publishers FAQ](https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq) (archived 2026-10-04: the live URL now serves an unrelated article)
- [Bing: training and grounding preferences](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/)
- [Google: shared AI training control](https://developers.google.com/search/blog/2026/10/ai-training-control)

## Start here

- Audit or "is this site ready for AI search": follow the [audit playbook](references/AUDIT_PLAYBOOK.md); it orders the checks and names the owner of each fix.
- Store or catalog: read [product feeds](references/PRODUCT_FEEDS.md) first; most AI shopping routes are limited by country.
- One narrow question: open only the layer below that owns it.

## Five-layer architecture

1. **Discovery**
   - Crawlability, canonical URLs, sitemaps, internal links, CDN/WAF behavior, and purpose-specific robots controls.
   - See [Crawler Purpose Matrix](references/CRAWLER_MATRIX_2026.md). Test a robots.txt per purpose with `scripts/ai-bots.mjs` before deploying; check a requester's address with `--verify-ip`.
2. **Knowledge**
   - Clear information architecture, descriptive headings, self-contained explanations, and source links.
   - See [AnswerBox Editorial Pattern](references/ANSWER_BOX_GEO.md).
3. **Authority**
   - First-party evidence, named authorship where relevant, visible publication/update context, and structured data that matches visible content.
   - See [Multi-Modal and Authority Schemas](references/SCHEMA_MULTI_MODAL.md).
4. **Conversion and measurement**
   - Useful post-click paths plus conservative first-party analytics. Preserve observed referrers and campaign parameters without inferring a source that was not observed.
   - See [AI Referral Tracking](references/AI_REFERRAL_TRACKING.md) for visits and [AI Visibility Monitoring](references/AI_VISIBILITY_MONITORING.md) for engine reports and sampled answers (a sample has a margin of error: `wilson()` in `scripts/measure.mjs`).
5. **Agent access**
   - Agents that act for a user are mostly outside robots.txt. Identify, allow by verified identity, keep step-up checks on irreversible actions, and make the page usable by the accessibility tree.
   - See [Agent Access](references/AGENT_ACCESS.md).

For international AEO/GEO, sample native-language questions per target market (not just translations of English prompts). Record language, country, engine, date and sample size; compare like with like. Unavailable features or missing regional data are unknown, not zero visibility.

## Operating sequence

```text
1. Audit crawlability, indexing eligibility, and preview controls
2. Retrieve current crawler identities and classify each by documented purpose
3. Apply the site's copyright, privacy, and business policy per purpose; run `scripts/ai-bots.mjs` against the file or live URL
4. Improve visible, people-first content and internal discovery
5. Add only structured data supported by the page's actual content
6. Validate structured data and crawler access with vendor-supported tools
7. Measure observed visits and conversions; label unknown attribution as unknown
```

## Google-specific boundary

Google review: **2026-12-19**. Keep Googlebot Search crawling, Google-Extended
controls for certain Gemini/Vertex uses, snippet controls, and Search Console's
property-scoped generative-AI participation setting (with parent/child inheritance
and URL-prefix overrides) distinct. Pick the control by goal, and handle a wrong or misattributed AI answer, with
[Google controls and misattribution](references/CRAWLER_MATRIX_2026.md#google-generative-ai-controls-by-goal). Do not block Googlebot
while claiming crawl eligibility. Check the current
[participation-setting documentation](https://support.google.com/webmasters/answer/16908024)
before advising; changing an account setting requires explicit live authorization.
No mandatory `llms.txt`, special schema, or content-chunk size is required by Google (re-checked 2026-12-07; the old `ai-features` page was retired and redirected into `ai-optimization-guide` on 2026-12-02).
Google's **Favorites** badge (unified and renamed from "preferred sources" on 2026-12-01/2026-12-04; `google-favorites-btn`, `data-label`; Top Stories, AI Mode, AI Overviews) works for domain or subdomain sites only and in AI features requires inclusion in the Search generative AI setting. Its 2026 guide names AI agents (agentic experiences) as an area to watch, with no markup requirement yet. Click-through studies (Ahrefs: 58% lower position-1 CTR with AI Overviews, December 2025; Seer: recovery to 2.4% by February 2026) are directional third-party samples.

As of the [December 1 Search Console update](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights), Search Console's Generative AI performance reports expose
**Clicks, Impressions, and Average CTR** globally (plus **AI Query Groups** and
impression share in Search Console Insights, platform properties, and property
groups), while data remains included in overall reporting (do not add these to
overall reporting: the populations overlap). Use the property's actual available
report and [metric definitions](https://support.google.com/webmasters/answer/16984139).
Do not infer individual prompts, AI-only conversions, or Search Console API
breakdowns where a property does not expose them; report absence can reflect insufficient
impressions or participation state, not measured zero. Globally, a plain
`google.*` referrer still cannot separate Search from AI visits; since
**2026-12-01** Google appends **`googsrc=ai-uk`** to clicks from UK generative
AI features in Search and Discover (UK-only, aggregates AI Overviews + AI Mode +
Discover AI; organic links only; redirects that drop the query string lose it; copy-shared URLs carrying it are a local inference, not Google's statement). No property access,
activation, ranking, or conversion result is implied by reading the
documentation. Other vendors retain their own evidence dates.

## Other vendors' boundary

Reviewed **2026-12-19**; the dated detail lives in the [crawler matrix](references/CRAWLER_MATRIX_2026.md).

- **OpenAI Business Hub** (beta since 2026-11-10): a claimed, verified business edits its profile, adds a product feed, may publish a Business Agent, and reads first-party mentions, website clicks and discovery topics ([monitoring](references/AI_VISIBILITY_MONITORING.md)). Claiming guarantees no visibility and is an account action needing the owner's authorization.
- **Apple**: `nosnippet` keeps content out of AI-generated world-knowledge answers in Siri and Search while the page stays searchable; `isAccessibleForFree: false` pages are not used as AI context.

- **Shared training signal.** `User-agent: __usage_ai-training` is an IETF Internet-Draft, announced 2026-10-30 by Google (planned early 2027), Microsoft (honored from 2027-02-01), OpenAI ("in the coming months") and Anthropic (recognizing it, rolling out across services). It is a policy token, not a crawler, and `*` never applies to it. The Apple, Meta and Amazon crawler pages do not mention it. Add it on top of the named-bot rules, never instead of them.
- **Microsoft** replaces `NoArchive`/`NoCache` for training and grounding from 2027-02-01 with `ai-training` (robots.txt or per page) and per-page `ai-grounding`; sites using the old tags have until 2027-03-01 and must also record a temporary grounding preference in Bing Webmaster Tools, or grounding defaults to allow until recrawl. Both default to allow, and neither changes classic Bing eligibility.
- **Google-Extended** is not only a training switch: it also governs grounding in Gemini Apps and on Vertex AI, so blocking it withholds your content there (Google: sites that specifically allow it are eligible to appear and get clicks via Gemini Apps grounding). State that cost before recommending it.
- **User-triggered fetchers** (ChatGPT-User, Perplexity-User, Amzn-User, Meta-ExternalFetcher, Google's) are partly or wholly outside robots.txt: a block there is a WAF decision, verified against the vendor's address list.

## Pair with

- `seo-website-builder` owns classic SEO, robots.txt, sitemap and the executable checks (`scripts/check-page.mjs`, `scripts/robots.mjs`); this skill adds answer-engine crawler policy and measurement. `scripts/ai-bots.mjs` imports `parse`, `groupFor` and `matchRules` from that `robots.mjs`: keep the two skills together, and change the matcher only there.
- `automated-traffic-pipeline` for publish-time automation; `copywriting`/`writer` for page copy; `cloudflare` for WAF and bot-management rules; `storefront-ux` and `application-security` for what an agent may do at checkout.
- Run `node scripts/ai-traffic.test.mjs` after changing anything under `scripts/`: it proves the checker can fail, and fails when the crawler matrix or the tracking doc drifts from the code.
