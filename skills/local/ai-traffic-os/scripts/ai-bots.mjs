#!/usr/bin/env node
// AI-bot access check: what does THIS robots.txt do to each documented AI crawler, per purpose, before you deploy it?
// Reuses the robots.txt matcher of seo-website-builder (Google's rules + RFC 9309), so there is one matching engine.
//
//   node ai-bots.mjs robots.txt [--path /x ...] [--policy policy.json] [--json]
//   node ai-bots.mjs --url https://example.com [--path /x ...] [--policy policy.json] [--json]
//   node ai-bots.mjs --verify-ip 66.249.66.1 --bot Googlebot [--json]       (IP list and/or reverse+forward DNS, as the vendor documents)
//   node ai-bots.mjs --list-bots
//
// policy.json: {"search":"allow","training":"block","user":"allow","ads":"allow","agent":"allow"}  (purposes: see bots.mjs)
// The policy must hold at every --path (default "/"). Exit: 0 ok, 1 a FAIL finding, 2 usage/network error.
// A robots.txt verdict is only a request. "BLOCKED" for a bot whose vendor says it may ignore robots.txt (robots != honored) is reported
// as WARN "unenforceable": use the WAF or authentication, verified against the published IP lists.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BlockList, isIP } from 'node:net';
import dnsPromises from 'node:dns/promises';
import { BOTS, PURPOSES, REVIEWED, SIGNAL_TOKEN } from './bots.mjs';

let robots;
try { robots = await import('../../seo-website-builder/scripts/robots.mjs'); }
catch { console.error('ai-bots: needs ../../seo-website-builder/scripts/robots.mjs (the robots.txt matcher this skill reuses); keep both skills together.'); process.exit(2); }
const { parse, groupFor, matchRules } = robots;

const UA = 'ai-bots-check/1 (+local)';
const GOOGLE_MAX_BYTES = 500 * 1024;       // Google ignores content after 500 KiB
const MAX_LIST_BYTES = 10 * 1024 * 1024;   // sanity cap on a vendor IP list
const lc = (s) => String(s).toLowerCase();
const byToken = (token) => BOTS.find((b) => lc(b.token) === lc(token));

// ---------- evaluation ----------

/** One block per path: how each registry bot is treated. Honors the vendor-documented quirks recorded in bots.mjs. */
export function evaluate(parsed, paths = ['/']) {
  const star = parsed.groups.filter((g) => g.agents.includes('*')).flatMap((g) => g.rules);
  return paths.map((path) => ({
    path,
    bots: BOTS.map((bot) => {
      const g = groupFor(parsed, [bot.token, ...(bot.via ?? [])], { wildcard: bot.wildcard !== false });
      const r = g ? matchRules(g.rules, path) : { allowed: true, rule: null };
      const out = { token: bot.token, vendor: bot.vendor, purpose: bot.purpose, robots: bot.robots, allowed: r.allowed, matched: g ? g.token : null, rule: r.rule ? `${r.rule.type}: ${r.rule.path}` : null };
      if (bot.mergeWildcard && g && g.token === lc(bot.token) && star.length) {   // Apple applies "*" rules in addition to a named group (its own example); the standard does not
        const merged = matchRules([...g.rules, ...star], path);
        if (merged.allowed !== r.allowed) out.caveat = `Apple's documented example also applies "*" rules to Applebot: under that reading this is ${merged.allowed ? 'allowed' : 'blocked'}`;
      }
      return out;
    }),
  }));
}

/** The shared training signal (policy token). Wildcard groups never match it. Draft: a path that is allowed expresses a preference in favor. */
export function trainingSignal(parsed, paths = ['/']) {
  const g = groupFor(parsed, SIGNAL_TOKEN, { wildcard: false });
  if (!g) return { expressed: false, paths: [] };
  return { expressed: true, paths: paths.map((path) => { const r = matchRules(g.rules, path); return { path, preference: r.allowed ? 'in-favor' : 'against', rule: r.rule ? `${r.rule.type}: ${r.rule.path}` : null }; }) };
}

export function parsePolicy(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new TypeError('policy must be a JSON object like {"search":"allow","training":"block"}');
  for (const [k, v] of Object.entries(obj)) {
    if (!PURPOSES.includes(k)) throw new RangeError(`unknown purpose "${k}" (use ${PURPOSES.join(', ')})`);
    if (v !== 'allow' && v !== 'block') throw new RangeError(`policy.${k} must be "allow" or "block", got ${JSON.stringify(v)}`);
  }
  return obj;
}

const finding = (level, id, msg) => ({ level, id, msg });

export function checkPolicy(results, policy) {
  const out = [];
  for (const { path, bots } of results) for (const b of bots) {
    const want = policy[b.purpose]; if (!want) continue;
    const got = b.allowed ? 'allow' : 'block', at = `${b.token} (${b.purpose}) at ${path}`;
    const why = b.rule ? `${b.rule}, group "${b.matched}"` : 'no group applies, so nothing restricts it';
    if (want === 'block' && b.robots !== 'honored') out.push(finding('WARN', 'unenforceable', `${at}: policy says block, but its vendor does not promise to honor robots.txt (${b.robots}); robots.txt says ${got} (${why}). A Disallow is only a request here: enforce at the WAF or with authentication, verified against the published IP list`));
    else if (got !== want && b.robots === 'honored') out.push(finding('FAIL', 'policy', `${at}: policy says ${want}, robots.txt says ${got} (${why})`));
    else if (got !== want && want === 'allow') out.push(finding('INFO', 'advisory', `${at}: robots.txt blocks it, but its vendor does not document honoring robots.txt (${b.robots}); behavior is not guaranteed either way`));
  }
  return out;
}

/** File-level findings that do not depend on a policy. */
export function lint(text, parsed, results) {
  const out = [], bytes = Buffer.byteLength(text);
  if (bytes > GOOGLE_MAX_BYTES) out.push(finding('WARN', 'size', `${bytes} bytes; Google ignores everything after 500 KiB`));
  if (parsed.groups.some((g) => g.agents.includes(''))) out.push(finding('WARN', 'empty-agent', 'a User-agent line has an empty or non-token value; it matches no crawler (it is not the wildcard)'));
  for (const g of parsed.groups) for (const r of g.rules) if (!/^[/*]/.test(r.path)) out.push(finding('WARN', 'rule-path', `"${r.type}: ${r.path}" does not start with "/" or "*" and will never match`));
  for (const s of parsed.sitemaps) if (!/^https?:\/\//i.test(s)) out.push(finding('WARN', 'sitemap-absolute', `Sitemap must be an absolute URL: ${s}`));
  const other = new Set(parsed.other.map((o) => o.field));
  if (other.has('crawl-delay')) out.push(finding('INFO', 'crawl-delay', 'Crawl-delay: honored by Bingbot and ClaudeBot; ignored by Google, Applebot and the Amazon crawlers'));
  if (other.has('content-signal')) out.push(finding('INFO', 'content-signal', 'Content-Signal is the contentsignals.org / Cloudflare convention, not interpreted here; none of the vendor pages read for this skill documents honoring it'));
  if (other.has('content-usage')) out.push(finding('INFO', 'content-usage', 'Content-Usage is an IETF draft (draft-ietf-aipref-attach); not interpreted here'));
  for (const b of results[0].bots) { const meta = byToken(b.token); if (!b.allowed && meta?.blockedNote) out.push(finding('INFO', 'trade-off', `${b.token} is blocked at ${results[0].path}: ${meta.blockedNote}`)); }
  const known = new Set([...BOTS.map((b) => lc(b.token)), '*', '', lc(SIGNAL_TOKEN)]);
  const unknown = [...new Set(parsed.groups.flatMap((g) => g.agents))].filter((a) => !known.has(a));
  if (unknown.length) out.push(finding('INFO', 'unknown-tokens', `named but not in the registry, so not evaluated: ${unknown.slice(0, 12).join(', ')}${unknown.length > 12 ? ` (+${unknown.length - 12} more)` : ''}`));
  const sig = trainingSignal(parsed, results.map((r) => r.path));
  if (!sig.expressed) out.push(finding('INFO', 'no-signal', `no "User-agent: ${SIGNAL_TOKEN}" group: no training preference is expressed through the shared signal (vendor tokens still apply)`));
  else if (sig.paths.some((p) => p.preference === 'against')) {
    const first = results[0].bots.filter((b) => b.purpose === 'training' && b.robots === 'honored' && b.allowed && b.matched && b.matched !== '*').map((b) => b.token);
    if (first.length) out.push(finding('WARN', 'signal-conflict', `${SIGNAL_TOKEN} says against, but these named training bots are explicitly allowed: ${first.join(', ')}. A rule naming the bot is more specific (Anthropic documents that it wins); confirm each vendor`));
  }
  return out;
}

// ---------- robots.txt fetch (status semantics per RFC 9309 2.3.1 and Google's robots.txt spec) ----------

/**
 * kind: ok | unavailable (4xx except 429, or more than 5 redirects: no restrictions) | unreachable (5xx, 429, network: RFC says assume
 * complete disallow; Google stops crawling for 12 h, then uses the last good copy for up to 30 days).
 */
export async function fetchRobots(site, { fetchImpl = fetch } = {}) {
  const base = new URL(site);
  if (!/^https?:$/.test(base.protocol)) throw new RangeError(`only http(s) URLs: ${site}`);
  let url = new URL('/robots.txt', base);
  for (let hop = 0; hop <= 5; hop++) {
    let res;
    try { res = await fetchImpl(url, { redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { 'user-agent': UA, accept: 'text/plain,*/*;q=0.5' } }); }
    catch (e) { return { kind: 'unreachable', error: String(e.message ?? e), url: String(url) }; }
    const loc = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && loc) { url = new URL(loc, url); continue; }
    if (res.status >= 200 && res.status < 300) return { kind: 'ok', status: res.status, url: String(url), contentType: res.headers.get('content-type') ?? '', text: await res.text() };
    if (res.status >= 400 && res.status < 500 && res.status !== 429) return { kind: 'unavailable', status: res.status, url: String(url) };
    return { kind: 'unreachable', status: res.status, url: String(url) };
  }
  return { kind: 'unavailable', status: 'redirects', url: String(url) };   // > 5 hops: Google treats it as 404
}

// ---------- IP verification ----------

/** Vendor IP lists come in three shapes; entries may be bare addresses (treated as /32 or /128). */
export function parseIpList(format, text, service) {
  let created = null, entries = [];
  if (format === 'prefixes' || format === 'amazon') {
    let body = text;
    if (format === 'amazon') { const m = text.match(/<code class="container">([\s\S]*?)<\/code>/); if (!m) throw new Error('Amazon IP page has no <code class="container"> block (layout changed?)'); body = m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
    const d = JSON.parse(body);
    if (!Array.isArray(d.prefixes)) throw new Error('IP list has no "prefixes" array');
    created = d.creationTime ?? null;
    entries = d.prefixes.map((p) => (p ?? {}).ipv4Prefix ?? (p ?? {}).ipv6Prefix ?? (p ?? {}).ip_prefix);
  } else if (format === 'sail') {   // draft-kelley-webbotauth-sail-00: a TOML subset; services name prefix_sets
    created = (text.match(/^modified\s*=\s*(\S+)/m) ?? [])[1] ?? null;
    const blocks = (kind) => text.split(/^\[\[/m).filter((b) => b.startsWith(kind + ']]'));
    const svc = blocks('services').find((b) => (b.match(/^name\s*=\s*"([^"]+)"/m) ?? [])[1] === service);
    if (!svc) throw new Error(`sail file has no service "${service}"`);
    const wanted = (svc.match(/prefix_sets\s*=\s*\[([^\]]*)\]/) ?? [, ''])[1].match(/"([^"]+)"/g)?.map((s) => s.slice(1, -1)) ?? [];
    for (const b of blocks('prefix_sets')) {
      if (!wanted.includes((b.match(/^name\s*=\s*"([^"]+)"/m) ?? [])[1])) continue;
      for (const key of ['ipv4_prefixes', 'ipv6_prefixes']) { const a = b.match(new RegExp(key + '\\s*=\\s*\\[([^\\]]*)\\]')); if (a) entries.push(...(a[1].match(/"([^"]+)"/g) ?? []).map((s) => s.slice(1, -1))); }
    }
  } else throw new RangeError(`unknown IP list format "${format}"`);
  return { created, entries };
}

/** Build a membership test. Rejects malformed entries and prefixes broader than any crawler list plausibly uses (a /0 would verify every address). */
export function buildMatcher(entries) {
  const bl = new BlockList(), invalid = []; let valid = 0;
  for (const raw of entries) {
    try {
      const [addr, len, extra] = String(raw).trim().split('/'); const fam = isIP(addr);
      if (!fam || extra !== undefined) throw new Error('not an address');
      const type = fam === 4 ? 'ipv4' : 'ipv6';
      if (len === undefined) bl.addAddress(addr, type);
      else { if (!/^\d{1,3}$/.test(len)) throw new Error('bad prefix length'); const n = Number(len); if (n < (fam === 4 ? 8 : 16)) throw new Error('prefix too broad'); bl.addSubnet(addr, n, type); }   // lazy: sanity floor, not a vendor rule
      valid++;
    } catch { invalid.push(String(raw)); }
  }
  return { valid, invalid, check(ip) { const fam = isIP(ip); if (!fam) throw new RangeError(`not an IP address: ${ip}`); return bl.check(ip, fam === 4 ? 'ipv4' : 'ipv6'); } };
}

const sameIp = (a, b) => { const fa = isIP(a), fb = isIP(b); if (!fa || !fb) return false; const bl = new BlockList(); bl.addAddress(a, fa === 4 ? 'ipv4' : 'ipv6'); return bl.check(b, fb === 4 ? 'ipv4' : 'ipv6'); };
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} timed out after ${ms} ms`)), ms).unref())]);

/** Reverse DNS must end with a vendor suffix AT A LABEL BOUNDARY, and the forward lookup of that name must return the same IP. */
export async function rdnsCheck(ip, suffixes, resolver = dnsPromises) {
  let names; try { names = await withTimeout(resolver.reverse(ip), 8000, 'reverse DNS'); } catch (e) { return { ok: false, detail: `reverse lookup failed: ${e.code ?? e.message}` }; }
  for (const name of names.map((n) => lc(n).replace(/\.$/, ''))) {
    if (!suffixes.some((s) => name.endsWith('.' + s))) continue;
    for (const fn of ['resolve4', 'resolve6']) { try { if ((await withTimeout(resolver[fn](name), 8000, 'forward DNS')).some((a) => sameIp(a, ip))) return { ok: true, name }; } catch { /* try the other family */ } }
    return { ok: false, name, detail: `${name} does not resolve back to ${ip}` };
  }
  return { ok: false, detail: names.length ? `reverse names (${names.join(', ')}) are not under ${suffixes.join(' / ')}` : 'no reverse name' };
}

/** Verify one or more addresses against one bot: the vendor IP list (fetched ONCE) and/or reverse+forward DNS, whichever the vendor documents. */
export async function verifyIps(ips, token, { fetchImpl = fetch, resolver = dnsPromises } = {}) {
  const bot = byToken(token); if (!bot) throw new RangeError(`unknown bot "${token}"; see --list-bots`);
  for (const ip of ips) if (!isIP(ip)) throw new RangeError(`not an IP address: ${ip}`);
  let list = null;
  if (bot.ips) {
    const r = await fetchImpl(bot.ips.url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': UA } });
    if (!r.ok) throw new Error(`${bot.ips.url}: HTTP ${r.status}`);
    const text = await r.text(); if (text.length > MAX_LIST_BYTES) throw new Error(`${bot.ips.url}: list larger than ${MAX_LIST_BYTES} bytes`);
    const { created, entries } = parseIpList(bot.ips.format, text, bot.ips.service);
    list = { url: bot.ips.url, created, matcher: buildMatcher(entries) };
  }
  const out = [];
  for (const ip of ips) {   // lazy: sequential DNS lookups (8 s cap each); batch only if logs of thousands of distinct IPs ever need it
    const res = { bot: bot.token, ip, verified: false, methods: [] };
    if (list) res.methods.push({ method: 'ip-list', url: list.url, listCreated: list.created, prefixes: list.matcher.valid, invalid: list.matcher.invalid.length, ok: list.matcher.check(ip) });
    if (bot.rdns) res.methods.push({ method: 'rdns', suffixes: bot.rdns, ...(await rdnsCheck(ip, bot.rdns, resolver)) });
    res.verified = res.methods.some((m) => m.ok);
    if (!res.methods.length) res.note = `${bot.token} has no published IP list or reverse-DNS rule in the registry, so it cannot be verified by address${bot.purpose === 'training' ? ' (it may be a control token, not a requester)' : ''}`;
    out.push(res);
  }
  return out;
}
export const verifyIp = async (ip, token, deps) => (await verifyIps([ip], token, deps))[0];

// ---------- CLI ----------

const USAGE = 'usage: ai-bots.mjs <robots.txt> | --url <site> [--path /x]... [--policy file.json] [--json]\n       ai-bots.mjs --verify-ip <ip> [--verify-ip <ip>]... --bot <Token> [--json]\n       ai-bots.mjs --list-bots';

function parseArgs(argv) {
  const a = { paths: [], ips: [], json: false }; const need = (i, f) => { if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) throw new RangeError(`${f} needs a value`); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const f = argv[i];
    if (f === '--json') a.json = true; else if (f === '--list-bots') a.list = true;
    else if (f === '--url') a.url = need(i++, f); else if (f === '--policy') a.policy = need(i++, f); else if (f === '--verify-ip') a.ips.push(need(i++, f)); else if (f === '--bot') a.bot = need(i++, f);
    else if (f === '--path') { const p = need(i++, f); if (!p.startsWith('/')) throw new RangeError(`--path must start with "/": ${p}`); a.paths.push(p); }
    else if (f.startsWith('--')) throw new RangeError(`unknown option ${f}`); else if (a.file === undefined) a.file = f; else throw new RangeError(`unexpected argument ${f}`);
  }
  if (!a.paths.length) a.paths.push('/');
  return a;
}

const pad = (s, n) => String(s).padEnd(n);
function render(report) {
  const o = [];
  o.push(`source: ${report.source}${report.fetch ? `  (HTTP ${report.fetch.status}${report.fetch.url !== report.source ? `, via ${report.fetch.url}` : ''})` : ''}`);
  const days = Math.floor((Date.now() - Date.parse(REVIEWED)) / 864e5);
  o.push(`registry reviewed ${REVIEWED}${days > 45 ? `  WARN: ${days} days ago, re-read the vendor pages before changing robots.txt` : ''}`);
  for (const blk of report.results) {
    o.push('', `path ${blk.path}`, `${pad('PURPOSE', 9)}${pad('BOT', 24)}${pad('VERDICT', 9)}${pad('VENDOR HONORS', 14)}${pad('GROUP', 20)}RULE`);
    for (const b of blk.bots) o.push(`${pad(b.purpose, 9)}${pad(b.token, 24)}${pad(b.allowed ? 'allowed' : 'BLOCKED', 9)}${pad(b.robots, 14)}${pad(b.matched ?? '(none)', 20)}${b.rule ?? ''}${b.caveat ? `   [${b.caveat}]` : ''}`);
  }
  o.push('', report.signal.expressed ? `shared training signal (${SIGNAL_TOKEN}): ${report.signal.paths.map((p) => `${p.path} ${p.preference}${p.rule ? ` (${p.rule})` : ''}`).join('; ')}` : `shared training signal (${SIGNAL_TOKEN}): not expressed`);
  const rank = { FAIL: 0, WARN: 1, INFO: 2 };
  for (const f of [...report.findings].sort((x, y) => rank[x.level] - rank[y.level])) o.push(`${f.level.padEnd(4)} ${pad(f.id, 16)} ${f.msg}`);
  const n = (l) => report.findings.filter((f) => f.level === l).length;
  o.push('', `${n('FAIL')} fail, ${n('WARN')} warn, ${n('INFO')} info`);
  return o.join('\n');
}

export async function main(argv, io = { out: (s) => console.log(s), err: (s) => console.error(s) }, deps = {}) {
  let a; try { a = parseArgs(argv); } catch (e) { io.err(`${e.message}\n${USAGE}`); return 2; }
  try {
    if (a.list) { io.out(BOTS.map((b) => `${pad(b.purpose, 9)}${pad(b.token, 22)}${pad(b.robots, 13)}${pad(b.vendor, 13)}${b.verified === false ? 'UNVERIFIED ' : ''}${b.ips ? 'ip-list ' : ''}${b.rdns ? 'rdns' : ''}`).join('\n')); return 0; }
    if (a.ips.length || a.bot !== undefined) {
      if (!a.ips.length || a.bot === undefined) throw new RangeError('--verify-ip and --bot go together');
      const rs = await verifyIps(a.ips, a.bot, deps);
      io.out(a.json ? JSON.stringify(rs, null, 2) : rs.map((r) => [`${r.bot} <- ${r.ip}: ${r.verified ? 'VERIFIED' : 'NOT VERIFIED'}`, ...r.methods.map((m) => `  ${m.method}: ${m.ok ? 'match' : 'no match'}${m.listCreated ? ` (list ${m.listCreated}, ${m.prefixes} prefixes${m.invalid ? `, ${m.invalid} invalid` : ''})` : ''}${m.name ? ` ${m.name}` : ''}${m.detail ? ` - ${m.detail}` : ''}`), ...(r.note ? [`  ${r.note}`] : [])].join('\n')).join('\n') + '\nA User-Agent string proves nothing; only the address does.');
      return rs.every((r) => r.verified) ? 0 : 1;
    }
    if (a.file === undefined === (a.url === undefined)) throw new RangeError('give either a robots.txt file or --url');
    let text, fetched = null;
    if (a.url) {
      fetched = await fetchRobots(a.url, deps);
      if (fetched.kind === 'unreachable') { io.err(`robots.txt unreachable (${fetched.status ?? fetched.error}) at ${fetched.url}. RFC 9309: assume complete disallow. Google: stops crawling for 12 hours, then uses its last good copy for up to 30 days. Nothing to evaluate.`); return 2; }
      text = fetched.kind === 'ok' ? fetched.text : '';
    } else { if (/^https?:\/\//i.test(a.file)) throw new RangeError(`${a.file} is a URL: use --url`); text = readFileSync(a.file, 'utf8'); }
    const parsed = parse(text), results = evaluate(parsed, a.paths), findings = [];
    if (fetched?.kind === 'unavailable') findings.push(finding('WARN', 'no-robots', `robots.txt returned ${fetched.status}: crawlers treat that as "no restrictions", so every bot is allowed everywhere`));
    if (fetched?.kind === 'ok' && /html/i.test(fetched.contentType)) findings.push(finding('WARN', 'content-type', `served as ${fetched.contentType}; robots.txt must be text/plain (a soft-404 page parses as no rules)`));
    if (a.url) findings.push(finding('INFO', 'scope', 'robots.txt applies only to this host, protocol and port; each subdomain needs its own'));
    findings.push(...lint(text, parsed, results));
    if (a.policy) findings.push(...checkPolicy(results, parsePolicy(JSON.parse(readFileSync(a.policy, 'utf8')))));
    const report = { source: a.url ?? a.file, fetch: fetched && { status: fetched.status, url: fetched.url }, reviewed: REVIEWED, results, signal: trainingSignal(parsed, a.paths), findings };
    io.out(a.json ? JSON.stringify(report, null, 2) : render(report));
    return findings.some((f) => f.level === 'FAIL') ? 1 : 0;
  } catch (e) { io.err(`ai-bots: ${e.message}`); return 2; }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) process.exit(await main(process.argv.slice(2)));
