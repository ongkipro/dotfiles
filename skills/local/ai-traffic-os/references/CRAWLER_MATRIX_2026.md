# Crawler Purpose Matrix

Re-verified against the vendor pages named below on **2026-12-19** (Google, OpenAI, Anthropic, Perplexity, Apple, Amazon, Meta re-read; the Bing pages are JavaScript-rendered and were read in a browser). The machine-readable copy is `scripts/bots.mjs`; `scripts/ai-traffic.test.mjs` fails if a bot is in one and not the other. Crawler identities and product uses change independently: re-read each page immediately before changing `robots.txt`, then bump `REVIEWED` in `bots.mjs` and this date.

Do not collapse AI user agents into two buckets. Five purposes, kept separate:

1. **search** - builds or refreshes an index that answers cite and link to.
2. **training** - model development, or a dataset that feeds it.
3. **user** - fetches one page because a person asked; vendors often say robots.txt does not bind it.
4. **agent** - acts in a browser on a user's behalf (clicks, forms, checkout).
5. **ads** - checks ad landing pages; blocking it can fail ad review.

Check a draft `robots.txt` before deploying: `node scripts/ai-bots.mjs robots.txt --policy policy.json` (see [Tooling](#tooling)).

## Matrix

"Vendor says" is the vendor's own wording about `robots.txt`. A table cell is a pointer, not a registry: the linked page is authoritative.

| Token | Purpose | Vendor says about robots.txt | Notes | Source |
| --- | --- | --- | --- | --- |
| `Googlebot` | search | honored | Controls Google Search including AI Overviews and AI Mode; the Search Console generative-AI setting and snippet controls are separate | [Google common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) |
| `Bingbot` | search | honored, incl. `Crawl-delay` | Feeds Bing, Copilot and grounding API results | [Bing crawlers](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0) |
| `OAI-SearchBot` | search | honored | ChatGPT search; opted-out sites can still show as navigational links. With `GPTBot` also allowed, one crawl may serve both purposes; robots.txt fetches may carry a `; robots.txt;` UA marker (added 2026-12-10); changes take ~24 h | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `Claude-SearchBot` | search | honored | | [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `PerplexityBot` | search | honored | Not used for foundation-model training (Perplexity) | [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| `Applebot` | search | honored; follows the `Googlebot` group if it is not named | Data may also train Apple models unless `Applebot-Extended` is disallowed. `nosnippet` (meta or `X-Robots-Tag: applebot: nosnippet`) keeps content out of AI world-knowledge answers in Siri/Search; `isAccessibleForFree: false` pages stay searchable but are not used as AI context (page level only) | [About Applebot](https://support.apple.com/en-us/119829) |
| `Amzn-SearchBot` | search | honored | Alexa; not used for training. Unnamed, it follows the rules for "other search bots"; robots.txt cached up to 30 days | [Amazonbot](https://developer.amazon.com/amazonbot) |
| `DuckDuckBot` | search | honored | | [DuckDuckBot](https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot/) |
| `Meta-WebIndexer` | search | honored | Meta AI search; allowing it helps Meta cite and link you | [Meta crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) |
| `GPTBot` | training | honored | | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `ClaudeBot` | training | honored, incl. `Crawl-delay` | A rule that names it beats the general training signal | [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `Google-Extended` | training | honored (control token, no UA string) | Does not affect Search; also governs Gemini Apps and Vertex grounding, see [trade-off](#trade-offs-to-state-before-blocking) | [Google common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) |
| `Applebot-Extended` | training | honored; does not crawl | Disallowing it keeps pages in Apple search | [About Applebot](https://support.apple.com/en-us/119829) |
| `Meta-ExternalAgent` | training | honored | Training foundation models or indexing for products | [Meta crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) |
| `Amazonbot` | training | honored; no `Crawl-delay` | May train Amazon models; its robots meta `noarchive` means "do not use the page for model training" (Amazon) | [Amazonbot](https://developer.amazon.com/amazonbot) |
| `CCBot` | training | honored | Common Crawl says "open repository", not "training"; others use it. Impersonated: verify by reverse DNS | [CCBot](https://commoncrawl.org/ccbot) |
| `Bytespider` | training | **unverified** | No ByteDance page was read; listed on Cloudflare's managed AI block list only | [Cloudflare managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) |
| `ChatGPT-User` | user | "robots.txt rules may not apply" | Not used to decide Search appearance | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `Claude-User` | user | honored | Disabling it may reduce visibility for user-directed search | [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| `Perplexity-User` | user | "generally ignores robots.txt rules" | | [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| `Amzn-User` | user | "may not follow all robots.txt directives" | Alexa live lookups; not used for training | [Amazonbot](https://developer.amazon.com/amazonbot) |
| `Meta-ExternalFetcher` | user | "may bypass robots.txt" | Includes agentic navigation tasks | [Meta crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) |
| `Google-GeminiNotebook` | user | user-triggered fetchers "generally ignore robots.txt" | Replaced `Google-NotebookLM` (until August 2026) | [Google fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) |
| `Google-Agent` | agent | user-triggered: generally ignored | A subset of requests is Web Bot Auth signed (`https://agent.bot.goog`, experimental) | [Google fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) |
| `Claude-Agent` | agent | not a robots.txt token | `Claude-Agent` is appended to a real browser User-Agent; IPs from `claude.com/.well-known/sail` | [Anthropic hosted browsers](https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf) |
| `OAI-AdsBot` | ads | not stated | Checks pages submitted as ChatGPT ads and may use their content for ad relevance; not used for training | [OpenAI crawlers](https://developers.openai.com/api/docs/bots) |
| `Meta-ExternalAds` | ads | honored | | [Meta crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) |
| `AdIdxBot` | ads | not stated | Bing Ads quality crawler | [Bing crawlers](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0) |
| `AdsBot-Google` | ads | special-case crawler: may or may not respect it | `User-agent: *` does not match it; name it explicitly | [Create robots.txt](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt) |

Other Google tokens (`Googlebot-Image`, `-Video`, `-News`, `Google-InspectionTool`, `Google-CloudVertexBot`, `GoogleOther`, `Storebot-Google`) are in Google's list. Each has its own page entry; the first five fall back to `Googlebot`, `GoogleOther-Image`/`-Video` to `GoogleOther` (the matcher in `seo-website-builder/scripts/robots.mjs` encodes this). `Brave Search` publishes no separate token: its crawler does not crawl what Googlebot may not.

## Policy workflow

1. Write the policy per purpose first (search, training, user, agent, ads), plus copyright, privacy and contract limits. The `policy.json` the checker takes is that sentence made executable.
2. Retrieve every relevant vendor page; confirm exact token and wording.
3. Translate to directives. Do not paste the example below without step 1.
4. Evaluate with the checker, at every path class that matters (`--path /`, `--path /members/`, ...).
5. Confirm CDN, WAF, authentication and meta directives do not contradict `robots.txt`.
6. Monitor verified traffic (below) and revisit when a vendor page changes.

Example for a policy that allows search, declines training, and leaves user and agent access to the WAF:

```text
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Amzn-SearchBot
Allow: /

User-agent: Meta-WebIndexer
Allow: /

User-agent: __usage_ai-training
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Applebot-Extended
Disallow: /

User-agent: Meta-ExternalAgent
Disallow: /

User-agent: Amazonbot
Disallow: /

User-agent: CCBot
Disallow: /
```

The old version of this example (eight groups, no Meta, Amazon or Common Crawl) left those three training crawlers allowed; `ai-bots.mjs` reports exactly that. Omitting a token, or adding `Allow`, does not make a vendor crawl or cite you. `Disallow` is a request, not authentication.

## Shared training signal and vendor-specific signals

- **`__usage_ai-training`** (`User-agent: __usage_ai-training`, then ordinary `Allow`/`Disallow`): [draft-kelley-aipref-training-preference-signal-01](https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/), an IETF Internet-Draft (expires 2027-05-20). It is a policy token, not a crawler: a `*` group never applies to it, no matching group means no preference, and it does not change any crawler's own rules. Announced 2026-10-30: Google (planned "early 2027", read as `Google-Extended` disallowed when that is not named), Microsoft (Bing, honored from 2027-02-01), OpenAI ("in the coming months"), Anthropic (recognizing it since 2026-10-30, "rolling this out across all of our services over time"; a rule naming `ClaudeBot` wins). **None of those pages says Google or OpenAI honors it today. The Apple, Meta and Amazon crawler pages read for this skill do not mention it.** Keep the named-bot rules; add the token on top.
- **Microsoft** replaces `NoArchive`/`NoCache` for training and grounding from 2027-02-01: training via `__usage_ai-training` in robots.txt or per page (`<meta name="Bingbot" content="ai-training:disallow">` or `X-Robots-Tag: Bingbot: ai-training:disallow`; a page-level value overrides robots.txt for that page), grounding per page only (`ai-grounding:disallow`, or `ai-grounding:disallowextended` = only Microsoft-operated experiences, not third-party grounding such as Web IQ or Foundry grounding APIs). Neither changes classic Bing results, and an `Allow` never overrides a crawl `Disallow`. Transition only for sites using `NoArchive`/`NoCache` as of 2026-12-15: publish the new page preferences before 2027-03-01 **and** record a temporary grounding preference in Bing Webmaster Tools (open since 2026-12-15); without the BWT record, those pages default to grounding **allowed** until recrawled, and temporary preferences expire 2027-09-30. There is no temporary training setting. Both default to allow. Sources: [Bing blog, 2026-10-30](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), [Bing FAQ: New AI Preferences](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d) (read 2026-12-19). Until then the legacy tags apply: `noarchive` = not linked in Chat and Copilot and not used for training; `nocache` = only URL, title and snippet shown ([Bing robots meta](https://www.bing.com/webmasters/help/robots-meta-tags-and-attributes-that-bing-supports-5198d240)).
- **Content-Signal** (`Content-Signal: search=yes, ai-input=no, ai-train=no`, contentsignals.org and Cloudflare): none of the vendor pages read here documents honoring it. The checker reports it and does not interpret it.
- **`Content-Usage`** (`draft-ietf-aipref-attach-05`, `train-ai=n`) and the AIPREF vocabulary (`draft-ietf-aipref-vocab-08`) are Internet-Drafts, i.e. work in progress; the vocabulary draft says its contents do not reflect Working Group consensus. Do not build policy on them.

## Google generative-AI controls by goal

From Google's [controls page](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) (read 2026-12-19):

| Goal | Control |
| --- | --- |
| Out of AI Overviews/AI Mode/Discover AI, still in Search and training | Search generative AI control in Search Console (not a ranking signal) |
| Out of training and non-Search grounding (Gemini app, Vertex), still in Search incl. AI features | `Disallow` for `Google-Extended` |
| Out of non-Search R&D crawls only | `Disallow` for `GoogleOther` |
| Limit or exclude a passage used as AI input | `nosnippet`, `max-snippet`, `data-nosnippet` |
| Paywalled content with a snippet in AI features | paywalled structured data plus `data-nosnippet` or `max-snippet` |
| Out of Search entirely | `noindex` (the page must stay crawlable) |

For a wrong or misattributed AI answer, Google's [attribution page](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality) says: send feedback under the answer; if the page itself is wrong, fix it and request a recrawl (the Removals tool hides the URL from all of Search for about 6 months, not only AI features); if a syndication partner is credited, ask it to block indexing of your copy. It also says not to change a page's date unless the content substantially changed.

## Verifying a requester

A User-Agent string proves nothing. Verify by address (`node scripts/ai-bots.mjs --verify-ip <ip> --bot <Token>`), using what each vendor documents:

| Vendor | Address list | Reverse DNS |
| --- | --- | --- |
| Google | `common-crawlers.json`, `user-triggered-agents.json`, `special-crawlers.json` (and the `user-triggered-fetchers*.json` pair) under `developers.google.com/static/crawling/ipranges/` | `crawl-*.googlebot.com`, `geo-crawl-*.geo.googlebot.com` for common crawlers |
| Microsoft | `www.bing.com/toolbox/bingbot.json` | name ending `search.msn.com`, forward-confirmed |
| OpenAI | `openai.com/{searchbot,gptbot,chatgpt-user,adsbot}.json` | none documented |
| Anthropic | `claude.com/crawling/bots.json`; agent traffic: `claude.com/.well-known/sail` | none documented |
| Perplexity | `www.perplexity.ai/{perplexitybot,perplexity-user}.json` | none documented |
| Apple | `search.developer.apple.com/applebot.json` | `*.applebot.apple.com` |
| Amazon | `amzndevresources.com/amazonbot/{amazonbot,searchbot,amznuser}-ip-addresses.json` (linked from the page revised 2026-12-14; the older `developer.amazon.com/amazonbot/*-ip-addresses/` HTML pages still served a 2026-09-08 list on 2026-12-19) | none documented |
| DuckDuckGo | `duckduckgo.com/duckduckbot.json` | none documented |
| Common Crawl | none | `*.crawl.commoncrawl.org` (not over IPv6) |
| Meta | none found on its page | none documented |

Lists carry a `creationTime`; the checker prints it. Perplexity and Anthropic (agent list) say to use the current list rather than hardcode ranges; Bing says to refresh its list daily. Bing's list still had `creationTime` 2024-01-03 on 2026-12-19: a stale-looking date is not by itself an error, but do not rely on the list alone for Bing.

## Traps that cost real traffic

- **Do not block by IP what you disallow by robots.txt.** Anthropic: blocking its IPs impedes reading `robots.txt`, so the opt-out "may not work correctly". Disallow in `robots.txt`; use the WAF for the crawlers that ignore it.
- **`robots.txt` that fails to load is not neutral.** 4xx (except 429) = no restrictions. 5xx or unreachable = RFC 9309 says assume complete disallow; Google stops crawling for 12 hours, then uses its last good copy for up to 30 days. A WAF challenge page served to the fetch is a 403 or 200-with-HTML: both read as "no rules" or garbage. `--url` reports each case.
- **Allow the search bots at the WAF too.** OpenAI and Perplexity both say to allow their published IP ranges as well as robots.txt. Cloudflare's Bot Fight Mode cannot be skipped by a custom rule (Perplexity's page).
- **robots.txt is per host, protocol and port.** Every subdomain needs its own file.
- **Blocking training through `Google-Extended` has a price**: see below.
- **Cloudflare managed `robots.txt` prepends its own directives** when Bot Preference Sync is on; the file you test must be the file that is served. Evaluate with `--url`.

## Trade-offs to state before blocking

| Block | You also lose |
| --- | --- |
| `Google-Extended` | Gemini Apps and Vertex AI grounding eligibility (Google: only sites that specifically allow it can appear and get clicks via Gemini Apps grounding). No effect on Search or AI Overviews. |
| `Claude-User` | Anthropic: may reduce visibility for user-directed web search. |
| `OAI-SearchBot` | Not shown in ChatGPT search answers (navigational link only). |
| Microsoft grounding `Disallow`/`DisallowExtended` | Microsoft: significantly reduced visibility in AI-generated experiences; no effect on classic Bing results. |

## Tooling

```bash
node scripts/ai-bots.mjs robots.txt --policy policy.json            # file; policy: {"search":"allow","training":"block"}
node scripts/ai-bots.mjs --url https://example.com --path /members/   # fetched with RFC 9309 status semantics
node scripts/ai-bots.mjs --verify-ip 66.249.66.1 --bot Googlebot      # address list and reverse+forward DNS
node scripts/ai-bots.mjs --list-bots
```

Exit 0 when no policy `FAIL`; 1 on a `FAIL` or an unverified address; 2 on usage or network error. A `block` policy for a vendor that does not promise to honor robots.txt is a `WARN unenforceable`, never a `FAIL`: a green run does not mean the bot is blocked.

## `llms.txt` boundary

An `llms.txt` file is a voluntary aid for tools that choose to read it. Google says it neither helps nor hurts Search (AI optimization guide). It does not replace `robots.txt`, authentication, sitemaps or internal links, and publishing it creates no eligibility.
