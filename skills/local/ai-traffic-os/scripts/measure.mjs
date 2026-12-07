// Measurement helpers for AI referral traffic and AI-visibility sampling. Pure functions, no DOM, no dependencies.
// Copy classifyReferral / cleanReferralEvent into the tracker and the endpoint verbatim (valid JS and TS); tests: ai-traffic.test.mjs.
//
// HOSTS and UTM_SOURCES are a LOCAL HEURISTIC, not vendor documentation, except one documented fact: OpenAI says ChatGPT adds
// utm_source=chatgpt.com to referral URLs (Publishers and Developers FAQ, archived 2026-10-04). Confirm hosts against your own referrer logs.
// A referrer header and a utm_source value are both client-controlled: label what you observed, never infer a source you did not see.

// ---- copy-begin ---- paste this region verbatim into src/lib/ai-referral.js; references/AI_REFERRAL_TRACKING.md embeds it and the test fails if they differ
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

// ---- copy-end ----

/** Wilson score interval for k successes in n trials (default 95%). For citation-rate sampling: small n gives wide intervals. */
export function wilson(k, n, z = 1.959964) {
  if (!Number.isInteger(k) || !Number.isInteger(n) || n <= 0 || k < 0 || k > n) throw new RangeError(`wilson needs 0 <= k <= n and n > 0, got ${k}/${n}`);
  const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return { rate: p, low: Math.max(0, c - h), high: Math.min(1, c + h) };
}
