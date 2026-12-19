// Registry of AI-related crawlers, fetchers and agents. Every row traces to a vendor page read on REVIEWED (see `source`).
// Vendor identities change independently: re-read the vendor page before changing robots.txt, then bump REVIEWED.
// The human-readable matrix is references/CRAWLER_MATRIX_2026.md; ai-traffic.test.mjs fails when a row here is missing there.
//
// purpose : search | training | user | ads | agent
//             training = model development, or a dataset that feeds it; a row says so in `note` when the vendor itself does not use that word
// robots  : honored      vendor says robots.txt governs it
//           partial      vendor says it may or generally does ignore robots.txt
//           unspecified  vendor page says nothing either way
//           n/a          not a robots.txt token at all (identified by User-Agent token + IP list or signatures)
// wildcard: false when the vendor documents that "User-agent: *" does NOT apply to it
// via     : vendor-documented fallback tokens, tried in order after the token itself
// mergeWildcard: the vendor's own example applies "*" rules in addition to a named group (differs from Google and RFC 9309)

export const REVIEWED = '2026-12-19';
export const PURPOSES = ['search', 'training', 'user', 'ads', 'agent'];
export const SIGNAL_TOKEN = '__usage_ai-training'; // draft-kelley-aipref-training-preference-signal-01; a policy token, never a crawler

const GOOGLE_IPS = 'https://developers.google.com/static/crawling/ipranges/';
const GOOGLE_CRAWLERS = 'https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers';
const GOOGLE_FETCHERS = 'https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers';
const OPENAI = 'https://developers.openai.com/api/docs/bots';
const ANTHROPIC = 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler';
const ANTHROPIC_AGENT = 'https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf';
const PERPLEXITY = 'https://docs.perplexity.ai/guides/bots';
const APPLE = 'https://support.apple.com/en-us/119829';
const BING = 'https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0';
const META = 'https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/';
const AMAZON = 'https://developer.amazon.com/amazonbot';
const AMAZON_IPS = 'https://amzndevresources.com/amazonbot/'; // plain JSON since the page's 2026-12-14 revision; the old HTML pages lagged (2026-09-08 list on 2026-12-19)
const ips = (url, format = 'prefixes', service) => ({ url, format, ...(service && { service }) });

export const BOTS = [
  // ---- search / index ----
  { token: 'Googlebot', vendor: 'Google', purpose: 'search', robots: 'honored', ips: ips(`${GOOGLE_IPS}common-crawlers.json`), rdns: ['googlebot.com', 'geo.googlebot.com'], source: GOOGLE_CRAWLERS,
    note: 'Governs Google Search including AI Overviews and AI Mode (plus the Search Console generative-AI setting and snippet controls); also Images, Video, News, Discover.' },
  { token: 'Bingbot', vendor: 'Microsoft', purpose: 'search', robots: 'honored', ips: ips('https://www.bing.com/toolbox/bingbot.json'), rdns: ['search.msn.com'], source: BING,
    note: 'Feeds Bing, Copilot and grounding API results (Bing Webmaster Guidelines). Honors Crawl-delay.' },
  { token: 'OAI-SearchBot', vendor: 'OpenAI', purpose: 'search', robots: 'honored', ips: ips('https://openai.com/searchbot.json'), source: OPENAI,
    note: 'ChatGPT search. Opted-out sites are not shown in answers but can still appear as navigational links. Allow its published IPs at the WAF too. If GPTBot is also allowed, OpenAI may use one crawl for both purposes. robots.txt fetches may carry a "; robots.txt;" marker in the UA; changes take ~24 hours.' },
  { token: 'Claude-SearchBot', vendor: 'Anthropic', purpose: 'search', robots: 'honored', ips: ips('https://claude.com/crawling/bots.json'), source: ANTHROPIC,
    note: 'Anthropic: blocking its IP addresses impedes reading robots.txt, so an opt-out by IP "may not work correctly".' },
  { token: 'PerplexityBot', vendor: 'Perplexity', purpose: 'search', robots: 'honored', ips: ips('https://www.perplexity.ai/perplexitybot.json'), source: PERPLEXITY,
    note: 'Search surfacing; Perplexity says it is not used for foundation-model training.' },
  { token: 'Applebot', vendor: 'Apple', purpose: 'search', robots: 'honored', via: ['googlebot'], mergeWildcard: true, ips: ips('https://search.developer.apple.com/applebot.json'), rdns: ['applebot.apple.com'], source: APPLE,
    note: 'Powers Spotlight, Siri, Safari search; data may also train Apple models unless Applebot-Extended is disallowed. If Applebot is not named but Googlebot is, it follows the Googlebot group. Apple\'s own example applies "*" rules in addition to an Applebot group. nosnippet (meta or X-Robots-Tag: applebot: nosnippet) keeps content out of AI-generated world-knowledge answers; isAccessibleForFree:false pages stay searchable but are not used as AI context.' },
  { token: 'Amzn-SearchBot', vendor: 'Amazon', purpose: 'search', robots: 'honored', ips: ips(`${AMAZON_IPS}searchbot-ip-addresses.json`), source: AMAZON,
    note: 'Alexa search; not used for model training. If it is not named, Amazon says it follows the rules given to "other search bots" (unspecified): name it explicitly. Amazon caches robots.txt for up to 30 days.' },
  { token: 'DuckDuckBot', vendor: 'DuckDuckGo', purpose: 'search', robots: 'honored', ips: ips('https://duckduckgo.com/duckduckbot.json'), source: 'https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot/' },
  { token: 'Meta-WebIndexer', vendor: 'Meta', purpose: 'search', robots: 'honored', ips: null, source: META,
    note: 'Meta AI search; Meta says allowing it helps cite and link your content. Meta exempts only Meta-ExternalFetcher and FacebookExternalHit from robots.txt. No machine-readable IP list on Meta\'s page.' },

  // ---- model development / training controls ----
  { token: 'GPTBot', vendor: 'OpenAI', purpose: 'training', robots: 'honored', ips: ips('https://openai.com/gptbot.json'), source: OPENAI },
  { token: 'ClaudeBot', vendor: 'Anthropic', purpose: 'training', robots: 'honored', ips: ips('https://claude.com/crawling/bots.json'), source: ANTHROPIC,
    note: 'A rule that names ClaudeBot wins over the general training signal. Supports Crawl-delay.' },
  { token: 'Google-Extended', vendor: 'Google', purpose: 'training', robots: 'honored', ips: null, source: GOOGLE_CRAWLERS,
    note: 'Control token only (no UA string). Does not affect Search inclusion or ranking.',
    blockedNote: 'Google-Extended governs training of future Gemini models AND grounding in Gemini Apps and Grounding with Google Search on Vertex AI; Google says sites that specifically allow it are eligible to appear and get clicks via Gemini Apps grounding.' },
  { token: 'Applebot-Extended', vendor: 'Apple', purpose: 'training', robots: 'honored', ips: null, source: APPLE,
    note: 'Does not crawl. Disallowing it keeps pages in Apple search; it only withholds data from foundation-model training.' },
  { token: 'Meta-ExternalAgent', vendor: 'Meta', purpose: 'training', robots: 'honored', ips: null, source: META,
    note: 'Meta: training foundation AI models or improving products by indexing content directly.' },
  { token: 'Amazonbot', vendor: 'Amazon', purpose: 'training', robots: 'honored', ips: ips(`${AMAZON_IPS}amazonbot-ip-addresses.json`), source: AMAZON,
    note: 'Improves Amazon products; may train Amazon AI models. Honors the noarchive robots meta tag as "do not use for training". No Crawl-delay.' },
  { token: 'CCBot', vendor: 'Common Crawl', purpose: 'training', robots: 'honored', ips: null, rdns: ['crawl.commoncrawl.org'], source: 'https://commoncrawl.org/ccbot',
    note: 'Common Crawl does not say "training": it publishes an open web-crawl repository that others, AI developers included, use; Cloudflare lists it among AI crawlers. Impersonators exist: verify by reverse DNS (not available over IPv6), not User-Agent.' },
  { token: 'Bytespider', vendor: 'ByteDance', purpose: 'training', robots: 'unspecified', ips: null, verified: false, source: 'https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/',
    note: 'UNVERIFIED: no ByteDance page was read; it appears on Cloudflare\'s managed AI-crawler block list. Purpose and robots.txt behavior are not confirmed.' },

  // ---- user-triggered fetchers (a person asked for this page) ----
  { token: 'ChatGPT-User', vendor: 'OpenAI', purpose: 'user', robots: 'partial', ips: ips('https://openai.com/chatgpt-user.json'), source: OPENAI,
    note: 'OpenAI: robots.txt rules may not apply. Not used to decide Search appearance; use OAI-SearchBot for that.' },
  { token: 'Claude-User', vendor: 'Anthropic', purpose: 'user', robots: 'honored', ips: ips('https://claude.com/crawling/bots.json'), source: ANTHROPIC,
    blockedNote: 'Anthropic: disabling it may reduce visibility for user-directed web search.' },
  { token: 'Perplexity-User', vendor: 'Perplexity', purpose: 'user', robots: 'partial', ips: ips('https://www.perplexity.ai/perplexity-user.json'), source: PERPLEXITY,
    note: 'Perplexity: generally ignores robots.txt because a user requested the fetch.' },
  { token: 'Amzn-User', vendor: 'Amazon', purpose: 'user', robots: 'partial', ips: ips(`${AMAZON_IPS}amznuser-ip-addresses.json`), source: AMAZON,
    note: 'Amazon: may not follow all robots.txt directives. Not used for training.' },
  { token: 'Meta-ExternalFetcher', vendor: 'Meta', purpose: 'user', robots: 'partial', ips: null, source: META,
    note: 'Meta: fetches links at a user\'s request, including agentic tasks; may bypass robots.txt.' },
  { token: 'Google-GeminiNotebook', vendor: 'Google', purpose: 'user', robots: 'partial', ips: null, source: GOOGLE_FETCHERS,
    note: 'Google: user-triggered fetchers generally ignore robots.txt. The page does not name this fetcher\'s IP file; check user-triggered-fetchers*.json. Replaces Google-NotebookLM (supported until August 2026).' },

  // ---- agents (act on a user\'s behalf in a browser) ----
  { token: 'Google-Agent', vendor: 'Google', purpose: 'agent', robots: 'partial', ips: ips(`${GOOGLE_IPS}user-triggered-agents.json`), source: GOOGLE_FETCHERS,
    note: 'Google agents; a subset of requests is signed with Web Bot Auth (https://agent.bot.goog, experimental). Fall back to IP verification: not all requests are signed.' },
  { token: 'Claude-Agent', vendor: 'Anthropic', purpose: 'agent', robots: 'n/a', ips: ips('https://claude.com/.well-known/sail', 'sail', 'Claude-Agent'), source: ANTHROPIC_AGENT,
    note: 'Token appended to a real browser User-Agent. Controlled by allow/deny at the WAF, independent of Anthropic\'s robots. sail is an IETF draft, not a standard.' },

  // ---- ad-quality crawlers (blocking them can fail ad review) ----
  { token: 'OAI-AdsBot', vendor: 'OpenAI', purpose: 'ads', robots: 'unspecified', ips: ips('https://openai.com/adsbot.json'), source: OPENAI,
    note: 'Validates landing pages submitted as ChatGPT ads and may use their content to decide ad relevance; not used for training.' },
  { token: 'Meta-ExternalAds', vendor: 'Meta', purpose: 'ads', robots: 'honored', ips: null, source: META },
  { token: 'AdIdxBot', vendor: 'Microsoft', purpose: 'ads', robots: 'unspecified', ips: null, source: BING,
    note: 'Bing Ads quality crawler. No AdIdxBot-specific verification list found.' },
  { token: 'AdsBot-Google', vendor: 'Google', purpose: 'ads', robots: 'partial', wildcard: false, ips: ips(`${GOOGLE_IPS}special-crawlers.json`), source: 'https://developers.google.com/crawling/docs/robots-txt/create-robots-txt',
    note: '"User-agent: *" does not match any AdsBot crawler; it must be named explicitly. Special-case crawlers may or may not respect robots.txt.' },
];
