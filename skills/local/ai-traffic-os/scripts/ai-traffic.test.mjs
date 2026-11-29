// Offline tests for ai-bots.mjs, bots.mjs and measure.mjs. Zero dependencies: node ai-traffic.test.mjs
// Every assertion states a behavior derived from a vendor page or a reproduced defect. Mutation-checked 2026-11-21: 33 deliberate breakages of
// ai-bots.mjs, measure.mjs and bots.mjs (substring host match, wildcard inheritance, rdns without label boundary, a /0 accepted ...) each fail this suite.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parse } from '../../seo-website-builder/scripts/robots.mjs';
import { BOTS, PURPOSES, SIGNAL_TOKEN, REVIEWED } from './bots.mjs';
import { evaluate, trainingSignal, parsePolicy, checkPolicy, lint, fetchRobots, parseIpList, buildMatcher, rdnsCheck, verifyIps, main } from './ai-bots.mjs';
import { classifyReferral, cleanReferralEvent, wilson, AI_SOURCES } from './measure.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = join(HERE, '..');
const ev = (txt, paths) => evaluate(parse(txt), paths);
const bot = (txt, token, path = '/') => ev(txt, [path])[0].bots.find((b) => b.token === token);

// ---------- registry integrity ----------
assert.match(REVIEWED, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(new Set(BOTS.map((b) => b.token.toLowerCase())).size, BOTS.length, 'tokens are unique');
for (const b of BOTS) {
  assert.ok(PURPOSES.includes(b.purpose), `${b.token}: purpose`);
  assert.ok(['honored', 'partial', 'unspecified', 'n/a'].includes(b.robots), `${b.token}: robots`);
  assert.match(b.source, /^https:\/\//, `${b.token}: every row names the vendor page it came from`);
  assert.match(b.token, /^[A-Za-z0-9_-]+$/, `${b.token}: RFC 9309 product-token characters only`);
}
// vendor-documented facts the registry must keep (each from the page named in `source`)
const row = (t) => BOTS.find((b) => b.token === t);
assert.equal(row('ChatGPT-User').robots, 'partial'); assert.equal(row('Perplexity-User').robots, 'partial'); assert.equal(row('Meta-ExternalFetcher').robots, 'partial');
assert.equal(row('OAI-SearchBot').purpose, 'search'); assert.equal(row('GPTBot').purpose, 'training'); assert.equal(row('Applebot-Extended').ips, null, 'Applebot-Extended does not crawl');
assert.equal(row('AdsBot-Google').wildcard, false, 'Google: "*" does not match AdsBot'); assert.equal(row('Claude-Agent').robots, 'n/a');
assert.equal(row('Bytespider').verified, false, 'no ByteDance page was read: stays flagged');
assert.equal(SIGNAL_TOKEN, '__usage_ai-training');

// ---------- the sample in the old CRAWLER_MATRIX, evaluated per purpose ----------
const OLD = 'User-agent: Googlebot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Applebot\nAllow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Applebot-Extended\nDisallow: /\n';
const oldRes = ev(OLD);
const blocked = (res) => res[0].bots.filter((b) => !b.allowed).map((b) => b.token).sort();
assert.deepEqual(blocked(oldRes), ['Applebot-Extended', 'ClaudeBot', 'GPTBot', 'Google-Extended']);
const oldFind = checkPolicy(oldRes, parsePolicy({ search: 'allow', training: 'block' }));
const failed = oldFind.filter((f) => f.level === 'FAIL').map((f) => f.msg.split(' ')[0]).sort();
assert.deepEqual(failed, ['Amazonbot', 'CCBot', 'Meta-ExternalAgent'], 'the old sample did not cover Meta, Amazon or Common Crawl training crawlers');
assert.ok(oldFind.some((f) => f.level === 'WARN' && f.id === 'unenforceable' && f.msg.startsWith('Bytespider')), 'an unverified bot cannot be promised a block');

// ---------- matching semantics that the vendors document ----------
assert.equal(bot('User-agent: GPTBot\nDisallow: /', 'OAI-SearchBot').allowed, true, 'GPTBot rules do not touch OAI-SearchBot');
assert.equal(bot('User-agent: *\nDisallow: /', 'Googlebot').allowed, false, '"*" covers crawlers that name no group');
assert.equal(bot('User-agent: *\nDisallow: /', 'AdsBot-Google').allowed, true, 'Google: "*" does not match AdsBot');
assert.equal(bot('User-agent: Googlebot\nDisallow: /x', 'Applebot', '/x').allowed, false, 'Apple: if Applebot is not mentioned but Googlebot is, Applebot follows Googlebot');
assert.equal(bot('User-agent: Googlebot\nDisallow: /x\nUser-agent: Applebot\nAllow: /', 'Applebot', '/x').allowed, true, 'an Applebot group beats the Googlebot fallback');
const apple = bot('User-agent: *\nDisallow: /priv/\nUser-agent: Applebot\nAllow: /', 'Applebot', '/priv/a');
assert.equal(apple.allowed, true); assert.match(apple.caveat, /also applies "\*"/, 'Apple example merges "*": flag the divergence instead of picking silently');
assert.equal(bot('User-agent: Googlebot\nDisallow: /x\nUser-agent: Applebot\nAllow: /', 'Applebot', '/x').caveat, undefined, 'no caveat when the fallback group applied');
const viaG = bot('User-agent: *\nDisallow: /priv/\nUser-agent: Googlebot\nAllow: /', 'Applebot', '/priv/a');
assert.equal(viaG.matched, 'googlebot'); assert.equal(viaG.caveat, undefined, 'Apple\'s "*" merge is documented for an Applebot group only, not for the Googlebot fallback');
assert.equal(bot('User-agent: ClaudeBot\nDisallow: /', 'Claude-User').allowed, true, 'ClaudeBot (training) and Claude-User are separate');
assert.equal(bot('USER-AGENT: gptbot\nDISALLOW: /', 'GPTBot').allowed, false, 'case-insensitive');
assert.equal(bot('User-agent: Amzn-SearchBot\nAllow: /\nUser-agent: *\nDisallow: /', 'Amzn-SearchBot').allowed, true);
// Shared training signal: wildcard groups never match the policy token
assert.equal(trainingSignal(parse('User-agent: *\nDisallow: /')).expressed, false);
assert.deepEqual(trainingSignal(parse('User-agent: __usage_ai-training\nDisallow: /\nAllow: /press/'), ['/a', '/press/kit']).paths.map((p) => p.preference), ['against', 'in-favor']);
assert.equal(bot('User-agent: __usage_ai-training\nDisallow: /', 'GPTBot').allowed, true, 'the signal is not a crawl directive: it never blocks a crawler by itself');

// ---------- lint ----------
const L = (txt, paths = ['/']) => lint(txt, parse(txt), ev(txt, paths));
const ids = (fs) => fs.map((f) => f.id);
assert.ok(ids(L('User-agent:\nDisallow: /')).includes('empty-agent'));
assert.ok(ids(L('User-agent: *\nDisallow: private')).includes('rule-path'));
assert.ok(ids(L('User-agent: *\nDisallow: /\nSitemap: /sitemap.xml')).includes('sitemap-absolute'));
assert.ok(ids(L('User-agent: GPTBot\nCrawl-delay: 5\nDisallow: /')).includes('crawl-delay'));
assert.ok(ids(L('User-agent: *\nContent-Signal: ai-train=no, search=yes')).includes('content-signal'), 'reported, never interpreted');
assert.ok(ids(L('User-agent: *\nDisallow: /')).includes('no-signal'));
assert.ok(ids(L('User-agent: __usage_ai-training\nDisallow: /')).every((i) => i !== 'no-signal'));
assert.ok(ids(L('User-agent: FooBot\nDisallow: /')).includes('unknown-tokens'));
assert.ok(ids(L('User-agent: __usage_ai-training\nDisallow: /\nUser-agent: ClaudeBot\nAllow: /')).includes('signal-conflict'), 'a named allow overrides the general signal (Anthropic): warn');
assert.ok(!ids(L('User-agent: __usage_ai-training\nDisallow: /\nUser-agent: GPTBot\nDisallow: /')).includes('signal-conflict'));
assert.ok(ids(L('User-agent: Google-Extended\nDisallow: /')).includes('trade-off'), 'blocking Google-Extended costs Gemini grounding: say so');
assert.ok(ids(L('x'.repeat(520 * 1024))).includes('size'), '500 KiB limit');

// ---------- policy parsing ----------
assert.throws(() => parsePolicy({ trainin: 'block' }), /unknown purpose/);
assert.throws(() => parsePolicy({ training: 'deny' }), /allow" or "block/);
assert.throws(() => parsePolicy([]), /JSON object/);
// "user" + block: an honored one fails, a partial one only warns (robots.txt cannot enforce it)
const userBlock = checkPolicy(ev('User-agent: ChatGPT-User\nDisallow: /\nUser-agent: Claude-User\nAllow: /'), { user: 'block' });
assert.ok(userBlock.some((f) => f.level === 'FAIL' && f.msg.startsWith('Claude-User')), 'Claude-User honors robots.txt: a missing block is a FAIL');
assert.ok(userBlock.some((f) => f.level === 'WARN' && f.id === 'unenforceable' && f.msg.startsWith('ChatGPT-User')), 'ChatGPT-User: block is unenforceable via robots.txt');
assert.ok(!userBlock.some((f) => f.level === 'FAIL' && f.msg.startsWith('ChatGPT-User')));
// policy "allow" for a vendor that may ignore robots.txt: a Disallow is advice, so it is INFO, never FAIL
const allowUser = checkPolicy(ev('User-agent: ChatGPT-User\nDisallow: /\nUser-agent: Claude-User\nAllow: /'), { user: 'allow' });
assert.deepEqual(allowUser.map((f) => `${f.level} ${f.id}`), ['INFO advisory'], 'only ChatGPT-User differs from the policy, and only as advice');
assert.ok(allowUser[0].msg.startsWith('ChatGPT-User'));
// ...while an honored bot that differs from an allow policy is a FAIL
assert.deepEqual(checkPolicy(ev('User-agent: Claude-User\nDisallow: /'), { user: 'allow' }).filter((f) => f.level === 'FAIL').map((f) => f.msg.split(' ')[0]), ['Claude-User']);

// ---------- robots.txt fetch semantics (RFC 9309 2.3.1; Google robots-txt-spec) ----------
const res = (status, body = '', headers = {}) => new Response(body, { status, headers });
const stub = (map) => async (url) => { const k = String(url); const r = map[k]; if (r instanceof Error) throw r; if (!r) throw new Error('no stub for ' + k); return typeof r === 'function' ? r() : r; };
assert.equal((await fetchRobots('https://a.test/anything', { fetchImpl: stub({ 'https://a.test/robots.txt': res(200, 'User-agent: *\nDisallow: /', { 'content-type': 'text/plain' }) }) })).kind, 'ok');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': res(404) }) })).kind, 'unavailable', '4xx: no restrictions');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': res(403) }) })).kind, 'unavailable');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': res(429) }) })).kind, 'unreachable', '429 is a server-side condition, not "no file"');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': res(503) }) })).kind, 'unreachable', '5xx: RFC says assume complete disallow');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': new Error('ECONNRESET') }) })).kind, 'unreachable');
assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub({ 'https://a.test/robots.txt': res(301, '', { location: 'https://b.test/robots.txt' }), 'https://b.test/robots.txt': res(200, 'User-agent: *\nDisallow: /') }) })).kind, 'ok', 'redirects are followed, even across hosts');
{ const hops = {}; for (let i = 0; i < 8; i++) hops[i === 0 ? 'https://a.test/robots.txt' : `https://a.test/${i}`] = res(302, '', { location: `https://a.test/${i + 1}` });
  assert.equal((await fetchRobots('https://a.test', { fetchImpl: stub(hops) })).kind, 'unavailable', 'more than 5 redirects: treated as 404'); }
await assert.rejects(() => fetchRobots('ftp://a.test'), /http\(s\)/);

// ---------- IP lists: three shapes, one matcher ----------
const g = parseIpList('prefixes', JSON.stringify({ creationTime: 't1', prefixes: [{ ipv4Prefix: '203.0.113.0/24' }, { ipv6Prefix: '2001:db8::/32' }] }));
assert.equal(g.created, 't1'); assert.equal(buildMatcher(g.entries).check('203.0.113.9'), true); assert.equal(buildMatcher(g.entries).check('2001:db8:1::1'), true);
const am = '<html><code class="container">{\n "creationTime": "t2",\n "prefixes": [ {"ip_prefix": "198.51.100.7/32"}, {"ipv4Prefix": "192.0.2.5"} ]\n}</code></html>';
const a1 = buildMatcher(parseIpList('amazon', am).entries); assert.equal(a1.check('198.51.100.7'), true); assert.equal(a1.check('192.0.2.5'), true, 'bare address = host route'); assert.equal(a1.check('192.0.2.6'), false, 'a bare address must not widen to its neighbours');
const amq = '<code class="container">{&quot;prefixes&quot;:[{&quot;ip_prefix&quot;:&quot;198.51.100.7/32&quot;}]}</code>';
assert.equal(buildMatcher(parseIpList('amazon', amq).entries).check('198.51.100.7'), true, 'entity-encoded JSON');
assert.throws(() => parseIpList('amazon', '<html>moved</html>'), /layout changed/);
assert.throws(() => parseIpList('prefixes', '{"nope":1}'), /prefixes/);
const sail = 'schema = "draft-kelley-webbotauth-sail-00"\nmodified = 2026-11-14T02:20:00Z\n[[prefix_sets]]\nname = "agentic-browser-use"\nipv4_prefixes = [\n  "203.0.113.10",\n  "203.0.113.11",\n]\nipv6_prefixes = []\n[[prefix_sets]]\nname = "other"\nipv4_prefixes = ["198.18.0.0/15"]\n[[services]]\nname = "Claude-Agent"\nprefix_sets = ["agentic-browser-use"]\n';
const s1 = parseIpList('sail', sail, 'Claude-Agent'); assert.deepEqual(s1.entries, ['203.0.113.10', '203.0.113.11']); assert.equal(s1.created, '2026-11-14T02:20:00Z');
assert.throws(() => parseIpList('sail', sail, 'Nope'), /no service/);
// the matcher refuses entries that would verify the whole internet
const bad = buildMatcher(['0.0.0.0/0', '10.0.0.0/4', '::/0', 'garbage', '1.2.3.4/33', '1.2.3.4/8/9', '203.0.113.0/24']);
assert.equal(bad.valid, 1); assert.equal(bad.invalid.length, 6, 'a /0 in a vendor list must not make every address "verified"');
assert.equal(bad.check('8.8.8.8'), false);
assert.throws(() => buildMatcher([]).check('not-an-ip'), /not an IP/);

// ---------- reverse DNS: boundary-safe suffix, forward-confirmed ----------
const dns = (rev, fwd) => ({ reverse: async (ip) => { if (!rev[ip]) { const e = new Error('nx'); e.code = 'ENOTFOUND'; throw e; } return rev[ip]; }, resolve4: async (n) => fwd[n] ?? [], resolve6: async () => [] });
const sfx = ['googlebot.com'];
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({ '203.0.113.1': ['crawl-1.googlebot.com'] }, { 'crawl-1.googlebot.com': ['203.0.113.1'] }))).ok, true);
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({ '203.0.113.1': ['crawl-1.googlebot.com.'] }, { 'crawl-1.googlebot.com': ['203.0.113.1'] }))).ok, true, 'trailing dot');
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({ '203.0.113.1': ['evilgooglebot.com'] }, { 'evilgooglebot.com': ['203.0.113.1'] }))).ok, false, 'suffix must match at a label boundary');
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({ '203.0.113.1': ['googlebot.com.evil.test'] }, { 'googlebot.com.evil.test': ['203.0.113.1'] }))).ok, false);
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({ '203.0.113.1': ['crawl-1.googlebot.com'] }, { 'crawl-1.googlebot.com': ['203.0.113.99'] }))).ok, false, 'forward lookup must return the same IP');
assert.equal((await rdnsCheck('203.0.113.1', sfx, dns({}, {}))).ok, false, 'no PTR record');
// verifyIps: list and rdns combined; one fetch for many addresses
let fetches = 0;
const listFetch = async () => { fetches++; return new Response(JSON.stringify({ creationTime: 't', prefixes: [{ ipv4Prefix: '203.0.113.0/24' }] })); };
const vr = await verifyIps(['203.0.113.5', '8.8.8.8'], 'GPTBot', { fetchImpl: listFetch, resolver: dns({}, {}) });
assert.equal(fetches, 1, 'the vendor list is fetched once for N addresses'); assert.deepEqual(vr.map((r) => r.verified), [true, false]);
const nolist = await verifyIps(['203.0.113.5'], 'Google-Extended', { fetchImpl: listFetch, resolver: dns({}, {}) });
assert.equal(nolist[0].verified, false); assert.match(nolist[0].note, /cannot be verified by address/, 'a control token has no requester to verify');
await assert.rejects(() => verifyIps(['203.0.113.5'], 'NopeBot', {}), /unknown bot/); await assert.rejects(() => verifyIps(['x.y'], 'GPTBot', {}), /not an IP/);
await assert.rejects(() => verifyIps(['203.0.113.5'], 'GPTBot', { fetchImpl: async () => new Response('', { status: 500 }) }), /HTTP 500/, 'a failing vendor list must not read as "not verified"');

// ---------- CLI ----------
const cap = () => { const o = { out: '', err: '' }; return { o, io: { out: (s) => { o.out += s + '\n'; }, err: (s) => { o.err += s + '\n'; } } }; };
const tmp = mkdtempSync(join(tmpdir(), 'ai-bots-'));
const f = (name, body) => { const p = join(tmp, name); writeFileSync(p, body); return p; };
{ const { o, io } = cap(); assert.equal(await main([f('ok.txt', 'User-agent: *\nAllow: /\n'), '--policy', f('p-allow.json', '{"search":"allow"}')], io), 0); assert.match(o.out, /0 fail/); }
{ const { o, io } = cap(); assert.equal(await main([f('old.txt', OLD), '--policy', f('p.json', '{"search":"allow","training":"block"}')], io), 1); assert.match(o.out, /FAIL policy\s+Amazonbot/); }
{ const { o, io } = cap(); assert.equal(await main([f('old2.txt', OLD), '--json'], io), 0); const j = JSON.parse(o.out); assert.equal(j.results[0].bots.length, BOTS.length); assert.equal(j.reviewed, REVIEWED); }
{ const { o, io } = cap(); assert.equal(await main(['--list-bots'], io), 0); assert.match(o.out, /Claude-Agent\s+n\/a/); assert.match(o.out, /Bytespider\s+unspecified\s+ByteDance\s+UNVERIFIED/); }
for (const [argv, re] of [[[], /either a robots\.txt file or --url/], [['a', '--url', 'https://x.test'], /either a robots\.txt file or --url/], [['--bogus'], /unknown option/], [['--path', 'x', 'a'], /must start with/], [['--policy'], /needs a value/], [['--verify-ip', '1.1.1.1'], /go together/], [['https://example.com/robots.txt'], /is a URL: use --url/], [['/nonexistent/robots.txt'], /ENOENT/], [[f('p-bad.json', '{"foo":"allow"}'), '--policy', f('bad-pol.json', '{"foo":"allow"}')], /unknown purpose/], [['x', 'y'], /unexpected argument/]]) {
  const { o, io } = cap(); const code = await main(argv, io); assert.equal(code, 2, JSON.stringify(argv)); assert.match(o.err, re, JSON.stringify(argv));
}
{ const { o, io } = cap(); const code = await main(['--url', 'https://a.test'], io, { fetchImpl: stub({ 'https://a.test/robots.txt': res(503) }) }); assert.equal(code, 2); assert.match(o.err, /assume complete disallow/); }
{ const { o, io } = cap(); const code = await main(['--url', 'https://a.test'], io, { fetchImpl: stub({ 'https://a.test/robots.txt': res(404) }) }); assert.equal(code, 0); assert.match(o.out, /WARN no-robots/); }
{ const { o, io } = cap(); const code = await main(['--url', 'https://a.test'], io, { fetchImpl: stub({ 'https://a.test/robots.txt': res(200, '<html>soft 404</html>', { 'content-type': 'text/html' }) }) }); assert.equal(code, 0); assert.match(o.out, /WARN content-type/); }
// real process, real argv[1] through a symlink (the dotfiles layout links skills into runtimes)
{ const link = join(tmp, 'link.mjs'); symlinkSync(join(HERE, 'ai-bots.mjs'), link);
  const out = execFileSync('node', [link, '--list-bots'], { encoding: 'utf8' }); assert.match(out, /Googlebot/, 'runs when invoked through a symlink'); }

// ---------- measure.mjs ----------
const C = (referrer, search = '') => classifyReferral({ referrer, search });
assert.deepEqual(C('https://chatgpt.com/'), { source: 'chatgpt', confidence: 'high', via: 'referrer' });
assert.equal(C('https://chat.openai.com/c/1').source, 'chatgpt'); assert.equal(C('https://www.perplexity.ai/search/x').source, 'perplexity'); assert.equal(C('https://gemini.google.com/app').source, 'gemini');
assert.equal(C('https://copilot.microsoft.com/').source, 'copilot'); assert.equal(C('https://claude.ai/chat').source, 'claude');
assert.equal(C('https://evil-chatgpt.com.attacker.test/').source, 'unknown', 'a hostname containing the vendor name is not the vendor');
assert.equal(C('https://attacker.test/?u=chatgpt.com').source, 'unknown', 'the vendor name in a path or query is not a referrer');
assert.equal(C('https://notchatgpt.com/').source, 'unknown');
assert.equal(C('https://www.google.com/').source, 'unknown', 'google.* is never classified as AI: AI Overviews are not separable by referrer');
assert.equal(C('https://www.google.com/', '?utm_source=chatgpt.com').source, 'chatgpt', 'but an observed utm_source still counts');
assert.deepEqual(C('', '?utm_source=chatgpt.com'), { source: 'chatgpt', confidence: 'medium', via: 'utm' });
assert.equal(C('', '?utm_source=ChatGPT.com').source, 'chatgpt', 'case-insensitive');
assert.equal(C('', '?utm_source=notclaude-fan').source, 'unknown', 'exact utm_source values only, never substrings');
assert.equal(C('', '?utm_medium=chatgpt').source, 'unknown', 'utm_medium is not a source');
assert.equal(C('', '?ref_ai=claude').source, 'unknown', 'free-form ref_ai is not trusted');
assert.equal(C('not a url', '?x=1').source, 'unknown'); assert.equal(C(undefined).source, 'unknown'); assert.equal(classifyReferral().source, 'unknown');
assert.equal(C('https://chatgpt.com/', '?utm_source=perplexity').source, 'chatgpt', 'referrer outranks the query string');
// cleanReferralEvent: the trust boundary
const good = { source: 'chatgpt', confidence: 'high', page: '/guide?utm_source=chatgpt.com#top', referrer: 'https://chatgpt.com/c/secret?q=my+private+question' };
assert.deepEqual(cleanReferralEvent(good), { source: 'chatgpt', confidence: 'high', landingPath: '/guide', referrerHost: 'chatgpt.com' }, 'referrer reduced to host, landing page to path');
assert.equal(cleanReferralEvent({ ...good, source: 'x' }), null); assert.equal(cleanReferralEvent({ ...good, source: '__proto__' }), null);
for (const page of ['https://evil.test/', '//evil.test/x', '', 'a'.repeat(2049), '/a\u0000b', '/a\nb', 5, null, undefined]) assert.equal(cleanReferralEvent({ ...good, page }), null, JSON.stringify(page));
for (const v of [null, undefined, 'x', 5, [], true]) assert.equal(cleanReferralEvent(v), null);
assert.equal(cleanReferralEvent({ ...good, confidence: 'certain' }).confidence, 'low', 'unknown confidence values are not stored');
assert.equal(cleanReferralEvent({ ...good, referrer: 'not a url' }).referrerHost, null); assert.equal(cleanReferralEvent({ ...good, referrer: 5 }).referrerHost, null);
assert.ok(!('userAgent' in cleanReferralEvent(good)), 'no user agent or IP is part of the event');
assert.deepEqual(AI_SOURCES, ['chatgpt', 'perplexity', 'claude', 'gemini', 'copilot']);
// wilson: the three numbers the monitoring reference quotes
const near = (a, b) => Math.abs(a - b) < 0.0006;
for (const [k, n, lo, hi] of [[3, 10, 0.108, 0.603], [60, 100, 0.502, 0.691], [0, 10, 0, 0.278], [10, 10, 0.722, 1]]) { const w = wilson(k, n); assert.ok(near(w.low, lo) && near(w.high, hi), `${k}/${n} -> ${w.low.toFixed(3)}..${w.high.toFixed(3)}`); }
for (const [k, n] of [[1, 0], [-1, 5], [6, 5], [1.5, 5], [1, 2.5]]) assert.throws(() => wilson(k, n), RangeError, `${k}/${n}`);

// ---------- documents stay in step with the code (a doc that drifts from its registry is how the old matrix went stale) ----------
const read = (p) => readFileSync(join(SKILL, p), 'utf8');
const matrix = read('references/CRAWLER_MATRIX_2026.md');
for (const b of BOTS) assert.ok(matrix.includes('`' + b.token + '`'), `CRAWLER_MATRIX_2026.md must list ${b.token}`);
assert.ok(matrix.includes(REVIEWED), 'matrix carries the registry review date'); assert.ok(matrix.includes('`' + SIGNAL_TOKEN + '`'));
const track = read('references/AI_REFERRAL_TRACKING.md');
const embedded = (track.match(/<!-- measure\.mjs:begin -->\s*```js\n([\s\S]*?)```\s*<!-- measure\.mjs:end -->/) ?? [])[1];
const src = readFileSync(join(HERE, 'measure.mjs'), 'utf8');
const region = src.slice(src.indexOf('export const AI_SOURCES'), src.indexOf('// ---- copy-end ----'));
assert.ok(embedded, 'AI_REFERRAL_TRACKING.md embeds the copy region between measure.mjs markers');
assert.equal(embedded.trim(), region.trim(), 'the code in AI_REFERRAL_TRACKING.md must be byte-identical to measure.mjs');
// and the embedded code itself runs, with no dependency on this module's scope
{ const url = 'data:text/javascript;base64,' + Buffer.from(embedded).toString('base64'); const m = await import(url); assert.equal(m.classifyReferral({ referrer: 'https://chatgpt.com/' }).source, 'chatgpt'); assert.equal(typeof m.cleanReferralEvent, 'function'); }

console.log('ai-traffic scripts: all assertions passed');
