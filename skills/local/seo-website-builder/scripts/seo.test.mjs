import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serialize, breadcrumb, webSite, organization, article, product } from './jsonld.mjs';
import { buildSitemap, buildIndex, validateSitemap, chunk, LIMIT_URLS } from './sitemap.mjs';
import { parse, isAllowed, build, groupFor, matchRules } from './robots.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));

// 1. serialize must neutralise script breakouts
const evil = serialize({ name: '</script><script>alert(1)</script>' });
assert.ok(!evil.includes('</script>') && !evil.includes('<'), 'raw < must not survive');
assert.equal(JSON.parse(evil).name, '</script><script>alert(1)</script>', 'round-trips to the original text');

// 2. breadcrumb rules
const b = breadcrumb([{ name: 'Home', url: '/' }, { name: 'Books', url: '/books' }, { name: 'Award Winners' }]);
assert.deepEqual(b.itemListElement.map((x) => x.position), [1, 2, 3]);
assert.equal(b.itemListElement[2].item, undefined, 'last item may omit item');
assert.equal(b.itemListElement[1].item, 'https://example.com/books', 'item must be absolute');
assert.throws(() => breadcrumb([{ name: 'Only', url: '/' }]), /at least 2/);

// 3. site name + organisation
assert.equal(webSite({ name: 'Example', alternateName: 'EX' }).url, 'https://example.com/');
assert.equal(organization({ name: 'Ex', logoUrl: '/logo.png' }).logo, 'https://example.com/logo.png');

// 4. article: one author object per author, never a merged string
const a = article({ headline: 'H', url: '/a', images: ['/i.jpg'], published: '2026-10-01T08:00:00+07:00',
  authors: [{ name: 'A', url: '/team/a' }, { name: 'B' }], publisher: { name: 'Ex', logoUrl: '/logo.png' } });
assert.equal(a.author.length, 2);
assert.match(a.datePublished, /[+-]\d\d:\d\d$/, 'timezone present');
assert.throws(() => article({ headline: 'H', url: '/a', images: [], published: 'x', authors: [] }), /author/);

// 5. product needs offers or rating
assert.throws(() => product({ name: 'P', url: '/p', images: ['/p.jpg'] }), /offers/);
const p = product({ name: 'P', url: '/p', images: ['/p.jpg'], price: 125000, currency: 'IDR', rating: { value: 4.6, count: 12 } });
assert.equal(p.offers.priceCurrency, 'IDR');
assert.equal(typeof p.offers.price, 'string');
assert.ok(!('availability' in p.offers), 'unknown stock must not become InStock');

// Independent sample surfaces: selected landing variant, feed row and emitted Offer.
const pageVariants = [
  { sku: 'cup-red', amount: 125000, currency: 'IDR', stock: 'In stock' },
  { sku: 'cup-blue', amount: 135000, currency: 'IDR', stock: 'Sold out' },
];
const feedRows = [
  ['cup-blue', '135000 IDR', 'out_of_stock'], ['cup-red', '125000 IDR', 'in_stock'],
];
for (const page of pageVariants) {
  const url = `/cup?variant=${page.sku}`;
  const node = product({ name: 'Cup', url, images: ['/cup.jpg'], sku: page.sku,
    price: page.amount, currency: page.currency, availability: { 'In stock': 'InStock', 'Sold out': 'OutOfStock' }[page.stock] });
  const [, price, availability] = feedRows.find(([id]) => id === node.sku);
  assert.equal(node.offers.url, `https://example.com${url}`);
  assert.equal(`${node.offers.price} ${node.offers.priceCurrency}`, price);
  assert.equal(node.offers.availability, `https://schema.org/${{ in_stock: 'InStock', out_of_stock: 'OutOfStock' }[availability]}`);
}



// Same market, different languages; same language, different markets.
for (const [locale, currency, price] of [['en-MY', 'MYR', '19.90'], ['ms-MY', 'MYR', '19.90'], ['en-GB', 'GBP', '12.50'], ['id-ID', 'IDR', '125000']]) {
  const url = `https://example.com/${locale}/cup`;
  const { offers } = product({ name: 'Cup', url, images: ['/cup.jpg'], price, currency, availability: 'OutOfStock' });
  assert.deepEqual([offers.url, offers.price, offers.priceCurrency, offers.availability], [url, price, currency, 'https://schema.org/OutOfStock']);
}

// ---------- sitemap + robots ----------
const xml = buildSitemap([
  { url: 'https://example.com/', lastmod: '2026-10-01' },
  { url: 'https://example.com/a?x=1&y=2', lastmod: '2026-10-02T08:00:00+07:00',
    alternates: [{ hreflang: 'id', href: 'https://example.com/a' }, { hreflang: 'en', href: 'https://example.com/en/a' }], images: ['https://cdn.example.com/a.webp'] },
]);
assert.ok(xml.includes('x=1&amp;y=2'), 'ampersand is entity-escaped');
assert.ok(xml.includes('xmlns:xhtml') && xml.includes('xmlns:image'), 'extension namespaces declared only when used');
assert.deepEqual(validateSitemap(xml), [], 'own output validates clean');
assert.throws(() => buildSitemap([{ url: '/relative' }]), /absolute/);
assert.throws(() => buildSitemap([{ url: 'https://e.com/#x' }]), /fragment/);
assert.throws(() => buildSitemap([{ url: 'https://e.com/a' }, { url: 'https://e.com/a' }]), /duplicate/);
assert.throws(() => buildSitemap([{ url: 'https://e.com/a', lastmod: '04/06/2022' }]), /lastmod/);
assert.throws(() => buildSitemap(Array.from({ length: LIMIT_URLS + 1 }, (_, i) => ({ url: `https://e.com/${i}` }))), /split/);
assert.equal(chunk(Array.from({ length: 100_000 }, (_, i) => i)).length, 3, '100k URLs -> 3 files at 45k');
assert.ok(validateSitemap('<urlset><url><loc>http://e.com/a#b</loc><priority>1</priority></url></urlset>').length >= 3, 'validator catches bad input');
assert.ok(buildIndex([{ url: 'https://example.com/sitemap-0.xml', lastmod: '2026-10-01' }]).includes('<sitemapindex'));

// ---------- robots: reproduce Google's own documented examples ----------
const t = (rules, url, ua = 'Googlebot') => isAllowed(parse(rules), ua, url).allowed;
assert.equal(t('User-agent: *\nallow: /p\ndisallow: /', '/page'), true, 'allow:/p is more specific');
assert.equal(t('User-agent: *\nallow: /folder\ndisallow: /folder', '/folder/page'), true, 'tie -> least restrictive (allow)');
assert.equal(t('User-agent: *\nallow: /page\ndisallow: /*.htm', '/page.htm'), false, 'longer rule wins -> disallow');
assert.equal(t('User-agent: *\nallow: /page\ndisallow: /*.ph', '/page.php5'), true, 'tie on length? allow(5) vs /*.ph(5) -> allow');
assert.equal(t('User-agent: *\nallow: /$\ndisallow: /', '/'), true, 'allow:/$ matches only the root');
assert.equal(t('User-agent: *\nallow: /$\ndisallow: /', '/page.htm'), false);
assert.equal(t('User-agent: *\ndisallow: /fish', '/Fish.asp'), true, 'case-sensitive path');
assert.equal(t('User-agent: *\ndisallow: /*.php$', '/filename.php?parameters'), true, '$ anchors the end');
assert.equal(t('User-agent: *\ndisallow: /*.php$', '/folder/filename.php'), false);
// specific group is NOT merged with *
const g = 'User-agent: googlebot-news\nDisallow: /fish\nUser-agent: *\nDisallow: /carrots\nUser-agent: googlebot\nDisallow: /shrimp';
assert.equal(t(g, '/carrots', 'Googlebot'), true, 'googlebot has its own group, "*" rules do not apply');
assert.equal(t(g, '/carrots', 'Storebot-Google'), false, 'no specific group -> falls back to *');
assert.equal(t(g, '/shrimp', 'Googlebot'), false);
// same agent declared twice is merged
assert.equal(t('User-agent: googlebot-news\nDisallow: /fish\nUser-agent: *\nDisallow: /carrots\nUser-agent: googlebot-news\nDisallow: /shrimp', '/shrimp', 'googlebot-news'), false, 'groups for the same agent are merged');
// unsupported fields are ignored, sitemap does not split a group
assert.equal(t('User-agent: a\nCrawl-delay: 5\nNoindex: /x', '/x', 'a'), true, 'crawl-delay/noindex ignored by Google');
assert.equal(parse('User-agent: a\nSitemap: https://e.com/s.xml\nUser-agent: b\nDisallow: /').groups.length, 1, 'sitemap line between agents does not start a new group');
// empty Disallow = allow everything; BOM tolerated
assert.equal(t('\uFEFFUser-agent: *\nDisallow:', '/anything'), true);
// build
const out = build({ groups: [{ userAgent: '*', allow: ['/'], disallow: ['/cart', '/*?*sort='] }, { userAgent: ['GPTBot', 'ClaudeBot'], disallow: ['/'] }], sitemaps: ['https://example.com/sitemap-index.xml'] });
assert.ok(out.endsWith('Sitemap: https://example.com/sitemap-index.xml\n'));
assert.throws(() => build({ groups: [], sitemaps: ['/sitemap.xml'] }), /absolute/);
assert.equal(isAllowed(parse(out), 'GPTBot', '/').allowed, false);
assert.equal(isAllowed(parse(out), 'Googlebot', '/produk/x').allowed, true);
assert.equal(isAllowed(parse(out), 'Googlebot', '/list?sort=price').allowed, false, 'faceted URL blocked');



// ---------- robots: user-agent matching (regressions found 2026-11-21 while building ai-traffic-os/scripts/ai-bots.mjs) ----------
// A user-agent value must EQUAL a crawler token (RFC 9309 2.2.1), not merely prefix it; an empty value is not the wildcard.
assert.equal(t('User-agent:\nDisallow: /', '/', 'Googlebot'), true, 'an empty user-agent value matches nothing (it used to behave like "*")');
assert.equal(t('User-agent: g\nDisallow: /', '/', 'Googlebot'), true, '"g" is not a prefix match for Googlebot');
assert.equal(t('User-agent: claude\nDisallow: /', '/', 'ClaudeBot'), true, '"claude" is not ClaudeBot');
assert.equal(t('User-agent: Applebot\nDisallow: /', '/', 'Applebot-Extended'), true, 'a group for Applebot does not speak for Applebot-Extended');
assert.equal(t('User-agent: Applebot\nDisallow: /', '/', 'Applebot'), false);
// Google: "googlebot/1.2" and "googlebot*" are equivalent to "googlebot"; names are case-insensitive
assert.equal(t('User-agent: Googlebot/1.2\nDisallow: /x', '/x', 'googlebot'), false, 'trailing non-token text is ignored');
assert.equal(t('User-agent: googlebot*\nDisallow: /x', '/x', 'Googlebot'), false);
assert.equal(t('USER-AGENT: GPTBOT\nDISALLOW: /x', '/x', 'gptbot'), false);
// a crawler with several tokens: the most specific group wins, then the next token, then "*"
const fam = 'User-agent: googlebot\nDisallow: /g\nUser-agent: *\nDisallow: /star';
assert.equal(t(fam, '/g', 'Googlebot-Image'), false, 'Googlebot-Image falls back to the googlebot group (Google lists both tokens)');
assert.equal(t(fam, '/star', 'Googlebot-Image'), true, '...and not to "*" when a googlebot group exists');
assert.equal(t('User-agent: googlebot-image\nAllow: /\nUser-agent: googlebot\nDisallow: /', '/', 'Googlebot-Image'), true, 'the specific token wins');
assert.equal(isAllowed(parse('User-agent: googleother\nDisallow: /o'), ['GoogleOther-Image', 'GoogleOther'], '/o').allowed, false, 'explicit token list');
assert.equal(isAllowed(parse(fam), 'Storebot-Google', '/star').allowed, false, 'Storebot-Google has no fallback to googlebot, only to "*"');
assert.equal(isAllowed(parse(fam), 'Googlebot', '/g').matched, 'googlebot', 'result names the group that applied');
assert.equal(isAllowed(parse(fam), 'Foo', '/star').matched, '*');
assert.equal(isAllowed(parse('User-agent: a\nDisallow: /'), 'b', '/').matched, null, 'no group, no wildcard: nothing applies');
// glob matching: segments must appear IN ORDER and without overlap; a pattern with many wildcards must finish (the regex version hung at 12)
assert.equal(t('User-agent: *\nDisallow: /*b*a', '/ab', 'x'), true, '"b" must come after the start, "a" after that: /ab does not match /*b*a');
assert.equal(t('User-agent: *\nDisallow: /*b*a', '/xbya', 'x'), false, 'in-order segments match');
assert.equal(t('User-agent: *\nDisallow: /a*a*b', '/ab', 'x'), true, 'a middle segment may not reuse a character of the literal prefix');
assert.equal(t('User-agent: *\nDisallow: /a*a*b', '/aab', 'x'), false, '...but /aab has the prefix, the middle "a" and the "b"');
assert.equal(t('User-agent: *\nDisallow: /a*a$', '/a', 'x'), true, 'the two "a" may not share one character');
assert.equal(t('User-agent: *\nDisallow: /a*a$', '/aa', 'x'), false);
assert.equal(t('User-agent: *\nDisallow: /*.php$', '/x.php', 'x'), false, 'trailing segment anchored at the end');
assert.equal(t('User-agent: *\nDisallow: /*?*sort=$', '/l?a=1&sort=', 'x'), false);
assert.equal(t('User-agent: *\nDisallow: /*?*sort=$', '/l?sort=price', 'x'), true, '$ after sort= requires the URL to END there');
{
  const t0 = Date.now();
  const storm = 'User-agent: *\nDisallow: /' + 'a*'.repeat(40) + 'b';
  assert.equal(isAllowed(parse(storm), 'Googlebot', '/' + 'a'.repeat(200)).allowed, true);
  assert.ok(Date.now() - t0 < 1000, 'catastrophic-backtracking pattern must finish quickly');
}
// a policy token never inherits "*" (draft-kelley-aipref-training-preference-signal 4.2)
assert.equal(groupFor(parse('User-agent: *\nDisallow: /'), '__usage_ai-training', { wildcard: false }), null);
assert.equal(groupFor(parse('User-agent: *\nDisallow: /'), '__usage_ai-training').token, '*', 'ordinary crawlers do fall back to "*"');
assert.equal(matchRules(groupFor(parse('User-agent: __usage_ai-training\nDisallow: /\nAllow: /press/'), '__usage_ai-training', { wildcard: false }).rules, '/press/kit').allowed, true);


// ---------- check-page: the checker itself must be able to FAIL ----------
const run = (file, canonical) => { try { return { code: 0, out: execFileSync('node', [join(HERE, 'check-page.mjs'), join(HERE, 'fixtures', file), ...(canonical ? [canonical] : [])], { encoding: 'utf8' }) }; } catch (e) { return { code: e.status, out: e.stdout }; } };
const good = run('good.html', 'https://example.com/panduan/kopi-arabika-gayo');
assert.equal(good.code, 0, 'good fixture passes: ' + good.out);
const bad = run('bad.html');
assert.equal(bad.code, 1, 'bad fixture must fail');
for (const id of ['title', 'canonical', 'viewport', 'og:type', 'json-ld', 'img-alt', 'a-js', 'a-hash-route']) assert.ok(bad.out.includes(id), `bad fixture must report ${id}`);
assert.ok(run('good.html', 'https://example.com/other').out.includes('canonical-match'), 'wrong expected canonical is caught');


// ---------- regressions found by independent review (2026-10-31) ----------
// robots: '$' anchors only at the END of a pattern; elsewhere it is a literal character
assert.equal(t('User-agent: *\nDisallow: /foo$bar', '/foo'), true, '"$" mid-path is literal, so /foo is not blocked');
assert.equal(t('User-agent: *\nDisallow: /foo$bar', '/foo$bar'), false, 'literal match still blocks');
// sitemap: every URL-bearing field must be absolute; index lastmod validated
assert.throws(() => buildSitemap([{ url: 'https://e.com/a', alternates: [{ hreflang: 'en', href: '/rel' }] }]), /alternate href/);
assert.throws(() => buildSitemap([{ url: 'https://e.com/a', images: ['rel.jpg'] }]), /image url/);
assert.throws(() => buildIndex([{ url: 'https://e.com/s.xml', lastmod: 'not-a-date' }]), /lastmod/);
// jsonld: incomplete rating must not produce a hollow AggregateRating
assert.throws(() => product({ name: 'P', url: '/p', images: ['/i.jpg'], price: 1, currency: 'IDR', rating: {} }), /rating/);
// check-page: exact attribute names, null JSON-LD, unquoted attributes
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const tmp = mkdtempSync(join(tmpdir(), 'seo-'));
const page = (head) => { const f = join(tmp, 'p.html'); writeFileSync(f, `<!doctype html><html lang=en><head>${head}<title>x</title></head><body><h1>a</h1></body></html>`); try { return execFileSync('node', [join(HERE, 'check-page.mjs'), f], { encoding: 'utf8' }); } catch (e) { return e.stdout; } };
assert.ok(page('<meta charset=utf-8><meta data-name="description" content="wrong">').includes('found 0'), 'data-name is not name');
assert.ok(page('<meta data-charset="utf-8">').includes('missing charset'), 'data-charset is not charset');
assert.ok(!page('<meta charset=utf-8>').includes('missing charset'), 'unquoted charset accepted');
assert.ok(page('<meta charset=utf-8><script type="application/ld+json">null</script>').includes('non-object node'), 'null JSON-LD handled, not a crash');
// check-page: entity-decoded alt length and case-insensitive HTTPS on og:image (2026-12-07)
{ const f = join(tmp, 'alt.html'); writeFileSync(f, `<!doctype html><html lang=en><head><meta charset=utf-8><meta property="og:image" content="HTTPS://example.com/i.webp"><title>x</title></head><body><h1>a</h1><img src="/a.webp" alt="${'a'.repeat(120)}&amp;${'b'.repeat(4)}"></body></html>`); let out; try { out = execFileSync('node', [join(HERE, 'check-page.mjs'), f], { encoding: 'utf8' }); } catch (e) { out = e.stdout; } assert.ok(!out.includes('img-alt-length'), 'decoded 125-char alt with &amp; must not trigger length warning'); assert.ok(!out.includes('og:image-absolute'), 'HTTPS:// scheme is case-insensitive'); }


// calendar validity, and validateSitemap must also police alternates/images (second review round)
for (const bad of ['2024-02-30', '2024-13-01', '2023-02-29', '2024-04-31', '2026-10-01T24:00:00Z', '2026-10-01T10:61:00Z', '2026-10-01T10:00:00+99:99']) assert.throws(() => buildIndex([{ url: 'https://e.com/s.xml', lastmod: bad }]), /lastmod/, `rejects ${bad}`);
for (const ok of ['2024-02-29', '2026-10-31', '2026-10-01T09:30:00+07:00', '2026-10-01T09:30:00.123Z']) assert.doesNotThrow(() => buildIndex([{ url: 'https://e.com/s.xml', lastmod: ok }]), `accepts ${ok}`);
const relXml = '<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>https://e.com/a</loc><xhtml:link rel="alternate" hreflang="en" href="/rel"/><image:image><image:loc>rel.jpg</image:loc></image:image></url></urlset>';
const problems = validateSitemap(relXml);
assert.ok(problems.some((p) => p.includes('alternate href')) && problems.some((p) => p.includes('image loc')), 'validator flags relative alternate/image: ' + problems);

// Google sitemap guide (ported 2026-12-07): a time without a timezone offset makes the date invalid; curly quotes break XML
assert.throws(() => buildIndex([{ url: 'https://e.com/s.xml', lastmod: '2026-02-21T18:00:15' }]), /lastmod/, 'time without timezone is invalid');
assert.ok(validateSitemap('<?xml version=\u201C1.0\u201D encoding="UTF-8"?><urlset><url><loc>https://e.com/a</loc></url></urlset>').some((p) => p.includes('curly')), 'curly quotes in markup are flagged');
assert.ok(!validateSitemap('<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>https://e.com/\u201Cq\u201D</loc></url></urlset>').some((p) => p.includes('curly')), 'curly quotes in text content are not markup');

console.log('seo scripts: all assertions passed');
