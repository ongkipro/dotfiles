# SEO Documentation Pack Changelog

This file records the retired `/home/fantastico/Documents/SEO` source pack and subsequent changes to the active skill.

## 2026-12-30 — AEO/GEO audit playbook and product feeds

- `ai-traffic-os`: new `AUDIT_PLAYBOOK.md` (ordered audit, raw-HTML check, off-site facts, report shape) and `PRODUCT_FEEDS.md` (ChatGPT, Shopify and Google routes with their market limits). The AnswerBox source label no longer claims verification.

## 2026-12-19 — December 2026 refresh (SEO, AEO/GEO)

- `SKILL.md`: core-update diagnosis waits for dashboard completion plus a week (Google stay-informed); points to the update log for dated updates; `<lastmod>` significance and timezone rules; no visible date change without substantial change; googsrc detail moved to `ai-traffic-os` to stay under the 12 KiB SKILL ceiling.
- Ranking doc URLs moved to `/search/docs/ranking/` in the brief and source index; dated log entries keep their original URLs.
- `scripts/sitemap.mjs`: `validateSitemap` flags curly quotes inside markup (Google 2026-12-07 sitemap guidance); test pins time-without-timezone as invalid.
- `ai-traffic-os`: Amazon IP lists moved to `amzndevresources.com` JSON (the old HTML lists were three months stale), the HTML-scraping `amazon` format removed; registry and matrix re-read 2026-12-19; Google gen-AI controls and attribution pages, OpenAI Business Hub insights, Apple AI-answer exclusions, Bing AI-preference header syntax and `NoArchive`/`NoCache` transition (BWT record or grounding defaults to allow) added. Full detail: `ALGORITHM_UPDATE_LOG.md` 2026-12-19.

## 2026-11-21 — Matcher hardening, found while building ai-traffic-os/scripts/ai-bots.mjs

- `scripts/robots.mjs`: a `User-agent:` value now has to **equal** the crawler token (it was a prefix match, so `User-agent: g` blocked Googlebot and `User-agent: claude` blocked ClaudeBot), an empty value matches nothing (it behaved like `*`), and text after the token is ignored as Google documents (`googlebot/1.2`, `googlebot*`).
- Path matching is a linear-time glob instead of a generated regex: `Disallow: /a*a*a*...b` took 838 ms with 8 wildcards and had not finished after 60 s with 12 (process killed), and robots.txt is untrusted input. Checked against the old regex on 200,000 random pattern/path pairs: 0 differences.
- New exports `groupFor`, `matchRules`; `isAllowed` accepts one token or a token list, returns `matched`, and applies Google's documented two-token fallbacks (`Googlebot-Image` to `Googlebot`, `GoogleOther-Image` to `GoogleOther`). `parse` also returns unsupported fields as `other`.
- `scripts/seo.test.mjs`: 30 assertions added; 10 mutants of `robots.mjs` (prefix match, empty-as-wildcard, fallback, wildcard inheritance, tie rule, `$` anchoring, ordered segments) all fail the suite.
- Not changed: rule precedence, `$` handling, group merging, the 500 KiB limit.

## 2026-10-31 — Google 2026 refresh and executable checks

- Added `references/IMPLEMENTATION_SPEC.md` (page elements, Open Graph, structured
  data, robots, sitemap, canonical, hreflang, JavaScript, framework traps) with every
  limit tied to a Google page read 2026-10-31; owner conventions stay marked `[owner]`.
- Added zero-dependency `scripts/{jsonld,sitemap,robots,check-page}.mjs` and
  `scripts/seo.test.mjs`. The test proves each checker can fail (negative fixtures)
  and reproduces Google's documented robots.txt matching examples.
- Added 2026 entries to `ALGORITHM_UPDATE_LOG.md`; added noindex/robots/canonical,
  back-button hijacking, review-snippet and unannounced-core-update rules to `SKILL.md`.
- Framework traps found by building Astro 7.4.4 and Next.js 16.4.3: layout-level
  canonical inheritance, shallow metadata merge, `title.template` scope, `.html`
  canonical under `build.format: 'file'`, noindex URLs left in the sitemap.
- Favicon: Google Search supports BMP, GIF, ICO, PNG, JPEG, PPM, TIFF, not SVG or WebP.
- Made this skill the single owner of IndexNow, sitemap and robots; ignored
  `__pycache__`. Evidence: `~/Documents/work/research/seo-audit-2026-10/`.

## 2026-10-26 — Evidence-led adaptive SEO

- Replaced unconditional two-reference loading and full-audit hard stops with
  bounded-repair, substantial-audit, diagnostic, and current-fact routes.
- Preserved owner metadata, Shopify copy/pilot, real-fact, and authorization
  rules; corrected conflicting Next.js examples and clarified override scope.
- Added raw/served/rendered/engine/business evidence boundaries and explicit
  missing-data handling; scores and snapshots do not prove rankings or access.
- Updated Google generative-AI reporting/participation guidance and corrected
  the Book Actions retirement claim. Added initial-noindex, core-update timing,
  and 301/308 safeguards. Dated earlier entries remain historical.
- Compared four pinned MIT GitHub sources; adapted narrow workflow/evidence
  patterns in local wording, without upstream installers, bundled tools, or
  wholesale imports. See VALIDATION_REPORT.md for decisions and provenance.
- Added an offline raw-artifact fixture oracle and independent guided trials;
  these do not certify a live site, browser, indexing, ranking, or reliability.

## 2026-10-02 — Current-fact audit

- IndexNow participant lists corrected to Bing, Yandex, Seznam, Naver, Yep, Internet Archive, Amazon (source: indexnow.org/searchengines.json); DuckDuckGo removed. Protocol limits and response codes added to `INDEXNOW_PLAYBOOK.md`.
- FAQ rich result marked as no longer shown by Google; deprecated rich results (HowTo, Sitelinks search box, the 2025 Course Info/Claim Review/Estimated Salary batch, practice problems) listed in `COMPACT_SKILL_REFERENCES.md`.
- Core Web Vitals thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1 at p75; INP replaced FID) added.
- Older entries below keep their original wording as history, including the superseded DuckDuckGo claim.

## 2026-08-16 — Active-skill governance correction

- The canonical active skill now lives in this directory; older entries below describe its retired source pack and are historical, not current inventory.
- Removed the stale `PROMOTION_CHECKLIST.md` dependency. `TEST_CASES.md` owns the current conversion/regression gate.

## 2026-07-04 — Sitemap submission / search-engine notification playbook

### Added

- `SITEMAP_SUBMISSION.md` — modern sitemap ping/notify playbook. Documents that
  Google (`google.com/ping`) and Bing anonymous sitemap ping are **deprecated**;
  the correct approach is robots `Sitemap:` + Search Console/Bing Webmaster for
  discovery and **IndexNow** (Bing, Yandex, Seznam, Naver, Yep, DuckDuckGo) for
  instant on-publish notification. Google = no ping (crawl + GSC; Indexing API
  only for JobPosting/BroadcastEvent). Includes a Next.js on-publish IndexNow
  snippet and a QA checklist.

### Changed

- `SKILL.md` — added task-table row routing to `SITEMAP_SUBMISSION.md`.
- `NEXTJS_SEO_PLAYBOOK.md` — sitemap section now warns against deprecated ping
  URLs and links the submission playbook; notes dynamic-from-DB generation.
- `REFERENCE_MANIFEST.md` — registered the new reference.

## 2026-06-30 — Skill-ready documentation pack created

### Added

- `README.md`
- `AUDIT.md`
- `PLAYBOOK.md`
- `ASTRO_SEO_PLAYBOOK.md`
- `SHOPIFY_SEO_PLAYBOOK.md`
- `LOCAL_BUSINESS_SEO_PLAYBOOK.md`
- `SEO_SKILL_BLUEPRINT.md`
- `SKILL_DRAFT.md`
- `REFERENCE_MANIFEST.md`
- `OUTPUT_TEMPLATES.md`
- `VALIDATION_REPORT.md`

### Changed

- Converted duplicate Etsy/eBay export files into redirect stubs while keeping canonical originals.
- Added daily workflow, mode routing, and stack-specific playbooks.
- Integrated useful patterns from existing local skills:
  - `seo-local-business`
  - `shopify-listing`
  - `astro-development`

### Validation

- Broken local links: 0
- Unfinished-marker sweep: clean

## 2026-06-30 — Multi-engine algorithm intelligence added

### Added

- `SEARCH_ENGINE_ALGORITHM_BRIEF.md`
- `SEARCH_ENGINE_SOURCE_INDEX.md`
- `ALGORITHM_UPDATE_LOG.md`

### Changed

- Updated `PLAYBOOK.md` with multi-engine baseline.
- Updated `SKILL_DRAFT.md` with algorithm/source load order and multi-engine output requirement.
- Updated `REFERENCE_MANIFEST.md` with algorithm refresh mode.
- Updated `README.md`, `AUDIT.md`, and `VALIDATION_REPORT.md`.

### Source basis

- Google Search Central docs/blog/status
- Google AI Features and Your Website
- Google ranking systems guide
- Bing Webmaster Blog / IndexNow
- Yandex Webmaster docs
- Pinterest Business/Help/Policy docs

### Validation

- Broken local links: 0
- Unfinished-marker sweep: clean

## 2026-06-30 — Pre-promotion governance added

### Added

- `COMPACT_SKILL_REFERENCES.md`
- `TEST_CASES.md`
- `PROMOTION_CHECKLIST.md` *(historical source-pack file; not retained in the active skill)*
- `CHANGELOG.md`

### Changed

- Prepared compact load reference to reduce future skill context usage.
- Added test cases for local business, Astro, Shopify, ecommerce category, existing audit, algorithm review, Pinterest, and programmatic SEO.
- Added a source-pack promotion checklist; the active skill later consolidated this gate into `TEST_CASES.md`.

### Status

- Still kept in `/home/fantastico/Documents/SEO`.
- Not promoted into active CLI skill yet.

## 2026-06-30 — Dry-run test and promotion status added

### Added

- `TEST_RUN_REPORT.md`
- `PROMOTION_STATUS.md`

### Changed

- Updated `README.md` and `REFERENCE_MANIFEST.md` to include dry-run and promotion status files.

### Validation

- dry-run test cases: PASS
- promotion status: ready pending explicit user approval
- broken local links: clean
- unfinished-marker sweep: clean

## 2026-06-30 — Added Next.js SEO Playbook

### Added

- `references/NEXTJS_SEO_PLAYBOOK.md`

### Changed

- Updated `SKILL.md` to route Next.js frontend tasks.
- Updated `COMPACT_SKILL_REFERENCES.md`, `REFERENCE_MANIFEST.md`, and `README.md`.

### Notes

- Covers App Router Metadata API, `generateMetadata()`, Pages Router `next/head`, `app/sitemap.ts`, `app/robots.ts`, SSG/SSR/ISR decisions, Client Component SEO boundaries, JSON-LD, `next/image`, and crawlable navigation.

## 2026-06-30 — Added Page Completeness Formula

### Added

- `references/PAGE_COMPLETENESS_FORMULA.md`

### Changed

- Updated `SKILL.md` to route complete page audits to the new formula.
- Updated `COMPACT_SKILL_REFERENCES.md` with title/description/social/schema completeness checks.
- Updated `OUTPUT_TEMPLATES.md` with a complete page audit template.
- Updated `REFERENCE_MANIFEST.md` and `README.md`.

### Notes

- Added guidance for title length, description length, OG/Twitter absolute image URLs, headings, image ALT, schema eligibility, robots/canonical, sitemap inclusion, and measurement readiness.
- Included an English example based on an Islamic boarding school homepage audit pattern.

## Future Changelog Template

```md
## YYYY-MM-DD — Title

### Added

- ...

### Changed

- ...

### Removed

- ...

### Source / Evidence

- URL:
- Source type: Official / Strong public evidence / Speculative monitor

### Validation

- broken links:
- placeholder sweep:
- test cases:

### Notes

- ...
```
