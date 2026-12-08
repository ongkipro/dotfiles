---
name: adsbookcms-install-fleet
description: AdsBookCMS is one maintained product with several store installs; the fleet registry is the product's docs/FLEET.md; this file keeps the remote layout rule, install-specific merge gotchas and two verified sync/deploy lessons.
metadata:
  type: project
---

`ongkipro/adsbookcms` (`~/Projects/adsbookcms`) is the **product**, maintained on its own `main`, and deploys nothing. Each store is an
install: one repository, one Worker, one store. `wrangler deploy` uploads from a working directory, so git is never in
the deploy path (`INSTALLATION.md` §10). The separate project adsbook.id (`~/Projects/adsbook.id` + `~/Projects/adsbook.id-docs`) never writes to the product or to an install.

**Which installs exist, their repository, branch, version, schema and last deploy, and repository visibility:** the
product's `docs/FLEET.md` on `main` (linked from its `STATUS.md`). Read it there; do not keep a list or a count here.
`npm run fleet:status -- <install-dir>...` in the product prints every local clone's version, sync, distance behind
the product, last deploy and schema. Local clones are `~/Projects/<install>`; not every install is cloned on every
device. Never commit a real token, `.dev.vars`, `.env` or customer export to any of these repositories.

In every install clone `origin` is the store and `product` is
`ongkipro/adsbookcms` with its push URL set to `DISABLED` — pushing an install's
real `wrangler.jsonc` to the product would hand the next clone somebody's live
infrastructure. An install's branch is `install/<store>` or `main`: read it, do not assume.

carukesi and zanobyshop were decommissioned on 2026-11-01 (zanobyshop backup: `/data/backups/zanobyshop-2026-11-01/`). Do not re-check them or list them as installs.

## Install-specific merge gotchas

- **permatamall** — no deploy workflow: pushing `main` deploys nothing, deploy is `npm run deploy` by hand. Its footer adds a `Meta Ads & Privasi` → `/meta-ads` link (Meta App Basic Settings needs it): keep it when a product merge rewrites `SiteFooter.astro`.
- **beranda-tani** — one Worker serves petanisejahtera.com, petanisawit.com and beranda.click (Petani Sejahtera theme). Its breadcrumb and footer are install-themed, so product changes there conflict.
- **revenleather** — the install is the Indonesian ads/COD funnel only. The brand's main shop is Shopify (repository `ongkipro/revenleather.com`, never touch it from install work). The install is indexable (`PUBLIC_SITE_NOINDEX` removed by owner decision on 2026-11-02; `docs/FLEET.md` in the AdsBookCMS repository) and sets `PUBLIC_SITE_BRAND_MARK` for its lion mark.
- **numaskin-adbook** — its storefront is install-owned: on a product merge keep its own `SiteHeader`, `SiteFooter`, `CompactMarketHome`, `home/*` and `PageIntro` (`git checkout --ours`), and port only data/SEO changes by hand. Other sessions push landing-page work to its `main` often: fetch and fast-forward before `npm run deploy` (preflight refuses a stale tree).
- **skincarebpom** — the domain is `skincarebpom.shop` (**not** `.com`).


---


## Lesson: Syncing a no-shared-history install: product-whole tree, not hunk merges

### Symptom
Hunk-level three-way merge of permatamall onto product 1.5.0 produced duplicate functions/identifiers (28 failing tests); a commit-tree sync of zanobyshop failed CI's route-map drift test though local tests passed.

### Root cause
The store had upstreamed features the product later rewrote, so both sides added the same code at different positions and merged cleanly into duplicates. git write-tree reads the index, and the regenerated route map was written after the last git add.

### Durable invariant
For installs without shared history (permatamall; zanobyshop until it was decommissioned): product-owned files come from the product whole; keep only store-added files, register files, public/, wrangler.jsonc, README/RELEASE. Run regenerators before the final git add and assert git diff --quiet before write-tree.

### Fix
Rebuilt the permatamall tree from product/main plus store-only files; moved the landing pages' divergent toast to an install-owned component; regenerated and committed the route map for zanobyshop.

### Regression check
npm test / npm run check / npm run build in the final checkout with git status clean before pushing a branch that auto-deploys.

> Promoted from a reviewed local candidate on 2026-10-29.


---


## Lesson: Install deploy from a checkout missing D1-applied store migrations serves 503

### Symptom
After a routine product merge and npm run deploy, zvara.shop answered 503 'Database toko belum siap' on every DB-backed route; fleet:status showed schema 74/69 (applied/expected) both before and after.

### Root cause
Store migrations 0069-0073 were applied to production D1 and deployed on 2026-10-14 from a working tree on another device, never committed or pushed. A build from the pushed branch bundles only 69 migrations; the runtime schema guard refuses an ahead history with a labelled 503. preflight:deploy checks the tree against its upstream, not the D1 ledger against the bundle.

### Durable invariant
Every migration recorded in an install's production d1_migrations must exist in the checkout being deployed; applied > expected in fleet:status means do not deploy from this tree.

### Fix
wrangler rollback to the previous version id restored service in under a minute; the missing migration files must come from the device that applied them before that install can take a new release.

### Regression check
npm run fleet:status -- <install>: schema column applied must equal expected before npm run deploy; after deploy curl / and /produk return 200.

> Promoted from a reviewed local candidate on 2026-10-29.

## Cron and tracking-audit facts (verified 2026-11-01)

- The Cloudflare account takes more than five cron triggers: every install registers `7 * * * *`. A lost trigger is restored with `wrangler triggers deploy` (a temp config needs `assets.directory`). Never comment the trigger out to free a slot.
- CAPI delivery: an outbox row is written, then sent at once, retried by storefront traffic and by the hourly cron, which drains up to three batches (`drainCapiOutboxBacklog`). Requeueing failed rows stays manual. Queues are not used (they need the Paid plan).
- In a headless browser audit of the Pixel, a HeadlessChrome UA or `navigator.webdriver` silences fbevents. Use a mobile Chrome UA, mask webdriver, and parse the multipart `/tr/` beacon body. Otherwise the audit shows false negatives.
