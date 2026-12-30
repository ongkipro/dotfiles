# AEO/GEO Audit Playbook

Use for "audit our AI visibility" or "is this site ready for AI search". Work top to bottom: a failure in an early step explains symptoms in the later ones. Report each step as `pass`, `fail`, `unknown` or `n/a` with its evidence. There is no total score, because no engine publishes weights.

Sources read 2026-12-30 unless a line says otherwise.

| # | Question | Check | Owner of the fix |
| --- | --- | --- | --- |
| 1 | Can search bots fetch the page? | `node scripts/ai-bots.mjs --url <origin> --path <path> --policy policy.json`, then CDN/WAF logs for verified bots | [Crawler matrix](CRAWLER_MATRIX_2026.md) |
| 2 | Is it indexable and snippet-eligible? | `check-page.mjs`, `robots.mjs`, `sitemap.mjs` in `seo-website-builder`; no accidental `nosnippet` | `seo-website-builder` |
| 3 | Is the answer in the raw HTML? | [Raw HTML check](#raw-html-check) | framework skill |
| 4 | Does the page answer better than a generic page? | [Content check](#content-check) | [Answer content](ANSWER_BOX_GEO.md), `writer` |
| 5 | Do facts about the business agree everywhere? | [Off-site check](#off-site-check) | owner |
| 6 | Shop: are products in the feeds that apply? | [Product feeds](PRODUCT_FEEDS.md) | `shopify-development`, `storefront-development` |
| 7 | Can an agent use the page? | [Agent access](AGENT_ACCESS.md) section 3 | `storefront-ux` |
| 8 | Is there a baseline? | [Visibility monitoring](AI_VISIBILITY_MONITORING.md), [referral tracking](AI_REFERRAL_TRACKING.md) | this skill |

Take the baseline (step 8) before changing anything, or no later comparison is possible.

## Raw HTML check

Googlebot renders JavaScript. Do not assume the other AI crawlers do. The [Vercel and MERJ log study](https://vercel.com/blog/the-rise-of-the-ai-crawler) (2024-12-17, mostly Vercel-hosted traffic) saw no JavaScript execution by the OpenAI, Anthropic, Meta, ByteDance and Perplexity crawlers; Applebot and Google's did render. It is an old third-party study, and OpenAI's crawler page does not mention rendering, so treat it as a reason to test, not as current vendor behavior.

```bash
# Every fact the page must be cited for: name, price, answer sentence, author, date
curl -sSL --compressed "$URL" -o page.html
for fact in "Rp149.000" "Exact answer sentence"; do grep -qF -- "$fact" page.html && echo "in HTML: $fact" || echo "MISSING: $fact"; done
```

A match inside a hydration payload (`<script>`) is not visible text: open the page with JavaScript off to confirm. Fix a miss with server rendering or static output. Never fix it by serving bots a different page.

## Content check

Google's [guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) asks for non-commodity content: "unique, expert-led content that provides value beyond common knowledge". For each priority page, name what a competitor could not copy: own test, own photos or video, real price or stock, first-hand experience, a named expert. If nothing can be named, the page needs evidence, not formatting.

- **Query fan-out** is the engine issuing related searches. Cover real sub-questions on the page where they belong. A separate page for every variation, made primarily to manipulate rankings or AI answers, violates Google's scaled content abuse policy.
- **Comparison pages:** state the criteria, the date and your own interest in the result. Do not rank yourself first without evidence a reader can check.
- **Freshness:** change the visible date only with a substantial content change.

## Off-site check

Engines also read pages you do not own. The goal is that true facts agree, not that mentions multiply.

1. List the facts: legal and brand name, domain, address, phone, opening hours, founder, product names, prices, policies.
2. Compare them on the site, Google Business Profile, marketplaces, social profiles, and any directory or article that ranks for the brand name. Fix the ones the owner controls; request corrections elsewhere.
3. From the sampled answers in [Visibility monitoring](AI_VISIBILITY_MONITORING.md), list which third-party URLs were cited for your category. Those are the places to earn a real review, interview or correction.
4. Link official profiles with `sameAs` on the Organization entity (`seo-website-builder` owns the markup).

Never buy or fabricate mentions, reviews or forum posts. Google says seeking inauthentic mentions "isn't as helpful as it might seem". On Reddit, Wikipedia and similar, follow the community's own disclosure rules.

Business Profile applies only to businesses eligible for one. For local businesses use the local playbook in `seo-website-builder`.

## Report

```text
Site, date, market, language, engines sampled
Baseline: first-party reports / observed visits / sampled answers (k of n, interval)
Step 1-8: status + evidence (URL, command output, screenshot)
Fixes: ordered by (blocks retrieval) > (wrong facts) > (missing evidence) > (formatting)
Unknown: what could not be checked and why
Re-measure on: date, same prompts, same conditions
```

Do not promise citations or traffic from any item.
