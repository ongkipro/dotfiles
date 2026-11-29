// robots.txt: builder + a tester that implements GOOGLE's matching rules, so you can prove what a rule set does BEFORE deploying.
// Google rules (Crawling infrastructure, "How Google interprets robots.txt"):
//  - supported fields: user-agent, allow, disallow, sitemap. Others (crawl-delay, noindex, host) are ignored by Google.
//  - one group per crawler: the MOST SPECIFIC user-agent match; groups with the same agent are merged; specific groups are NOT merged with "*".
//  - a user-agent value must EQUAL the crawler token (case-insensitive); text after the token is ignored ("googlebot/1.2", "googlebot*" == "googlebot").
//    It is never a prefix match, and an empty value matches nothing. Some Google crawlers have two tokens (Googlebot-Image -> Googlebot): FALLBACK.
//  - per URL: the rule with the LONGEST path wins; on a tie (conflict) the LEAST restrictive rule (allow) wins.
//  - '*' = any chars, '$' = end of URL; matching is case-sensitive on the path; file max 500 KiB; UTF-8.
//  - robots.txt controls CRAWLING, not indexing: a disallowed URL can still be indexed without a snippet. Use noindex (crawlable!) to exclude.

const AGENT_FIELD = /^[a-z0-9_-]+/;
/** Normalise a user-agent value to the token a crawler would compare: '*' stays '*', otherwise the leading token characters ('' if none). */
const agentToken = (value) => { const v = value.trim().toLowerCase(); if (v === '*') return '*'; const m = v.match(AGENT_FIELD); return m ? m[0] : ''; };

export function parse(text) {
  const groups = []; let cur = null; let lastWasAgent = false; const sitemaps = []; const other = [];
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    const line = raw.replace(/#.*/, '').trim(); if (!line) continue;
    const i = line.indexOf(':'); if (i < 0) continue;
    const field = line.slice(0, i).trim().toLowerCase(), value = line.slice(i + 1).trim();
    if (field === 'user-agent') { if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(agentToken(value)); lastWasAgent = true; continue; }
    if (field === 'sitemap') { sitemaps.push(value); continue; }          // not tied to a group; does NOT end a user-agent run
    if (field !== 'allow' && field !== 'disallow') { other.push({ field, value }); continue; }   // ignored by Google's parser; kept so callers can report them (Content-Signal, Crawl-delay, ...)
    lastWasAgent = false;
    if (cur && value !== '') cur.rules.push({ type: field, path: value });
  }
  return { groups, sitemaps, other };
}

// Linear-time glob match. A regex built from the pattern backtracks exponentially on "/a*a*a*...b" (8 wildcards took 838 ms; 12 had not finished after 60 s), and
// robots.txt is untrusted input. '$' anchors the end only as the LAST character of the pattern; elsewhere it is a literal '$'.
function pathMatches(pattern, path) {
  const end = pattern.endsWith('$'); const body = end ? pattern.slice(0, -1) : pattern;
  const parts = body.split('*');
  if (parts.length === 1) return end ? path === body : path.startsWith(body);
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  for (let i = 1; i < parts.length - 1; i++) { const at = path.indexOf(parts[i], pos); if (at < 0) return false; pos = at + parts[i].length; }   // leftmost match leaves the most room
  const last = parts[parts.length - 1];
  return end ? path.length - last.length >= pos && path.endsWith(last) : path.indexOf(last, pos) >= 0;
}

// Google lists two robots.txt tokens for these crawlers (google-common-crawlers, retrieved 2026-11-21): the specific one, then the one it falls back to.
const FALLBACK = {
  'googlebot-image': ['googlebot'], 'googlebot-video': ['googlebot'], 'googlebot-news': ['googlebot'],
  'google-inspectiontool': ['googlebot'], 'google-cloudvertexbot': ['googlebot'],
  'googleother-image': ['googleother'], 'googleother-video': ['googleother'],
};

/**
 * The rule group that applies to a crawler, or null. tokenOrTokens: one token (Google fallbacks are added) or an ordered list, most specific first.
 * wildcard:false is for policy tokens such as __usage_ai-training, which must never inherit "*" (draft-kelley-aipref-training-preference-signal 4.2).
 */
export function groupFor(parsed, tokenOrTokens, { wildcard = true } = {}) {
  const given = [].concat(tokenOrTokens).map((t) => t.toLowerCase());
  const tokens = given.length === 1 ? [given[0], ...(FALLBACK[given[0]] ?? [])] : given;
  for (const token of wildcard ? [...tokens, '*'] : tokens) {
    const hit = parsed.groups.filter((g) => g.agents.includes(token));
    if (hit.length) return { token, rules: hit.flatMap((g) => g.rules) };
  }
  return null;
}

/** Longest path wins; on a tie the least restrictive (allow) wins. No matching rule means allowed. */
export function matchRules(rules, urlPath) {
  let win = null;
  for (const r of rules) {
    if (!pathMatches(r.path, urlPath)) continue;
    if (!win || r.path.length > win.path.length || (r.path.length === win.path.length && r.type === 'allow')) win = r;
  }
  return { allowed: !win || win.type === 'allow', rule: win };
}

export function isAllowed(parsed, tokenOrTokens, urlPath) {
  const g = groupFor(parsed, tokenOrTokens);
  return g ? { ...matchRules(g.rules, urlPath), matched: g.token } : { allowed: true, rule: null, matched: null };
}

/** groups: [{ userAgent: string|string[], allow?: string[], disallow?: string[] }], sitemaps: absolute URLs */
export function build({ groups, sitemaps = [] }) {
  const lines = [];
  for (const g of groups) { for (const ua of [].concat(g.userAgent)) lines.push(`User-agent: ${ua}`); for (const a of g.allow ?? []) lines.push(`Allow: ${a}`); for (const d of g.disallow ?? []) lines.push(`Disallow: ${d}`); lines.push(''); }
  for (const s of sitemaps) { if (!/^https?:\/\//.test(s)) throw new Error(`Sitemap must be an absolute URL: ${s}`); lines.push(`Sitemap: ${s}`); }
  const txt = lines.join('\n') + '\n';
  if (Buffer.byteLength(txt) > 500 * 1024) throw new Error('robots.txt exceeds Google 500 KiB limit');
  return txt;
}
