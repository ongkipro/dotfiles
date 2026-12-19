# AI Visibility Monitoring

Answer one question honestly: **is the site cited or shown in AI answers, and is that changing?** Three kinds of evidence exist. They measure different things and must not be added together.

| Evidence | What it counts | Who produces it | Trust |
| --- | --- | --- | --- |
| First-party engine reports | Impressions, clicks & CTR (Google), citations (Bing), mentions & website clicks (OpenAI Business Hub) | The engine, for your verified property | Highest; scope and gaps are documented |
| Observed visits | Clicks that arrived with a referrer or tag | Your analytics and logs ([AI referral tracking](AI_REFERRAL_TRACKING.md)) | Only what was seen; tags can disappear |
| Sampled answers | Whether a prompt's answer cited you, on the days you asked | You (this file) | A sample: it has a margin of error and drifts with the model |

On 2026-12-19 OpenAI had one (Business Hub insights, below, for claimed and verified businesses only); no first-party report from Anthropic, Perplexity or Meta turned up in the sources read, and Google's report covers AI Overviews and AI Mode (and, separately, Discover), not the Gemini app. Re-check before telling a client none exists. Do not call a third-party tool's numbers measurement of those engines: Google states that no third-party tool has access to its internal ranking or AI systems, and the same logic applies to the others.

## 1. First-party reports

**Google.** [Generative AI performance report](https://support.google.com/webmasters/answer/16984139) (Search Console; all sites worldwide since 2026-08-31): as of the [December 1 update](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights), both Search and Discover AI reports include **Clicks, Impressions, and Average CTR** globally (plus generative AI reporting for platform properties and property groups) by page, country, device and date; in Insights, the gradually rolling out **AI Query Groups** card groups related queries, not individual prompts, and impression share is a 20-point band for groups with more than 100 impressions (do not convert a band to an exact percentage); text and multimodal search types; dates in Pacific Time; the newest data is preliminary; the usual 1,000-row limit applies; the report is absent when impressions are too few. Clicks and impressions from these features remain included inside the normal Performance report under search type "Web" ([AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), which replaced retired `ai-features` on 2026-12-02). Do not invent AI-only conversions or Search Console API breakdowns where a property does not expose them. The Search generative AI control (Settings > Search generative AI) decides whether you appear at all, with parent/child inheritance; see its [help page](https://support.google.com/webmasters/answer/16908024) before reading a zero.

**Bing.** [AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) in Bing Webmaster Tools: total citations, average cited pages per day, grounding queries (**a sample**, Bing says), page-level citation counts, trend over time, across Copilot, AI summaries in Bing and select partners. The 2026-06 preview adds Intents, Topics, Citation Share (your share of citations for one grounding query, "an observational metric, not a ranking") and Compare. Bing states that citation counts do not show placement, ranking, authority or the role of a page in an answer.

**OpenAI.** [Business Hub insights](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt) (Businesses in ChatGPT, beta since 2026-11-10), for a claimed and verified business profile: **mentions** (ChatGPT linked to or cited the website, or showed an offer from the store in shopping results; the brand name alone does not count; for a local business, its listing or a link identifying that location), **website clicks**, and **discovery topics** (themes of answers that cited the business; no prompts). 7- or 28-day ranges; counts may be incomplete; a blank metric can mean below threshold, still collecting, or unavailable, not zero. One profile per brand or regional site: record which profile. Claiming the business is an account action that needs the owner's authorization.

**What to record each month** (a table in the repo, one row per month, no screenshots):

```text
month | engine | metric (as named by the engine) | value | property | report access date | caveat
2026-12 | Google | AI clicks / impressions / CTR | c / n / r | sc-domain:example.com | 2026-12-07 | preliminary last 2 days; Clicks & CTR added 2026-12-01
2026-12 | Bing   | total citations               | n         | example.com           | 2026-12-07 | grounding queries are a sample
2026-12 | OpenAI | mentions / website clicks (28 d) | m / c  | Business Hub profile  | 2026-12-19 | beta; thresholded; blank is not zero
```

Compare a month with the prior month only when the engine's own "compare" or date-range feature produced both numbers. Annotate known measurement events (for example 2026-10-08 to 2026-10-15, when ChatGPT links lost their tag) beside the row.

## 2. Observed visits

Use [AI referral tracking](AI_REFERRAL_TRACKING.md) for the classifier and the stored fields. Two rules matter here:

- **Report "observed" and "unknown" as separate lines.** GA4's AI Assistant channel (ChatGPT, Gemini, Deepseek, Copilot, Grok; excludes AI Overviews and AI Mode) and your own `referral_events` will disagree. Print both; do not average them.
- **Read Direct next to AI.** A tag or referrer lost in transit lands in Direct. When AI drops and Direct rises on the same landing pages in the same days, suspect attribution before suspecting demand.

## 3. Sampled answers (the only way to see Claude and Perplexity, and ChatGPT for unclaimed businesses)

A prompt set is an instrument. Build it before reading it. The counts below (30 to 60 prompts, 5 runs) are local heuristics, not vendor guidance.

1. **Write the prompt set from real demand**, not from the pages you already rank for: queries from Search Console and Bing, support tickets, sales questions. 30 to 60 prompts per topic cluster. Freeze it; changing a prompt breaks the series. Add prompts, never edit.
2. **Cover the funnel**: informational ("how does X work"), comparison ("X vs Y"), commercial ("best X for Y"), brand ("is Brand legit"). Bing's Intents (Informational, Commercial, Navigational, Research, Local ...) is a usable taxonomy.
3. **Record the conditions with every run**: engine, model or mode as shown in the product, date and time, location, signed in or out, whether web search was on, and the full answer text and cited URLs. Without these a run is not comparable.
4. **One run is noise.** Answers differ run to run. Run each prompt at least 5 times per engine per session; the unit you analyze is "cited in k of n runs", not a yes or no.
5. **Score only what was observed**: `cited` (your domain appears among the cited URLs), `mentioned` (the brand is named without a link), `absent`. Do not infer sentiment, prominence or "share of voice" from this; there is no denominator you control.
6. **Publish the interval, not just the rate.** With `scripts/measure.mjs`:

```js
import { wilson } from "./scripts/measure.mjs";
wilson(6, 10);   // { rate: 0.6, low: 0.313, high: 0.832 }  -- 6 of 10 runs: the true rate could be anywhere in that range
wilson(60, 100); // { rate: 0.6, low: 0.502, high: 0.691 }  -- same rate, ten times the runs
```

   Ten runs cannot tell 31% from 83%. Compare two periods only when their intervals do not overlap, and say "no detectable change" otherwise. A change in model version inside the window is a confound; log the model name each time.
7. **Do not run this at scale against products you do not have access to by terms.** Respect each product's terms of service and rate limits; automated querying of a consumer chat product can violate them. Use the official API only where the vendor documents that it returns web-grounded answers with citations, and say in the report that API answers can differ from the app's.
8. **Never write to the engines.** No fake accounts, no repeated prompting to bias a feedback loop, no incentivized "mentions". Google says seeking inauthentic mentions "isn't as helpful as it might seem" and that its generative AI features depend on the systems that block spam; elsewhere the same behavior only adds noise to your own series.

## 4. What to conclude and what not to

Allowed: "Google's Search Console Generative AI report recorded C clicks, N impressions, and R% average CTR in AI Overviews / AI Mode in the period". "Bing cited n pages, m% more than the prior period (Compare)". "In 40 prompt runs ChatGPT cited the domain in 9 (22%, interval 12% to 37%)". "AI-attributed sessions were n; Direct on the same pages was m".

Not allowed without more evidence: "AI traffic grew X%" from one source; "we rank in ChatGPT" (no ranking list exists); any causal claim from a content change to a citation change without a control; "AI-only conversions" or unsupported API breakdowns for Google (use Search Console's first-party Generative AI report for Clicks, Impressions, and Average CTR, live 2026-12-01); third-party scores presented as vendor data.

## Pair with

[Crawler matrix](CRAWLER_MATRIX_2026.md) (a block in robots.txt explains a zero), [AI referral tracking](AI_REFERRAL_TRACKING.md), [Answer content](ANSWER_BOX_GEO.md).
