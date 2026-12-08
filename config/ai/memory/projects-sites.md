# Memory: Sites, commerce projects, reports, and repository history

> Historical reference: dated operational claims below have not been re-certified.
> Verify the owning repository/runtime before relying on deployment, catalog,
> integration, or installed-tool state. Retain dates as provenance; reusable
> instructions come from the active skills and repository contracts.

> Project-specific advisory facts split from [projects.md](projects.md). Load this file only for a named site or repository below; each repository remains authoritative.

## Linux — Projects (reference from the main machine)


### pesantren-tholabie (pesantrentholabie.com)
- Repo: `github.com/ongkipro/tholabie` (not yet cloned on `cuan`)
- Stack: Astro, TailwindCSS, Lucide Icons, TypeScript.
- Pondok Pesantren THOLABIE CIBS Malang. Makkah & Madinah Theme (green, black, gold).
- 6 pages: Beranda, Tentang, Beasiswa, Asrama, Kurikulum, Kontak & FAQ.


### AUSSIE Sawit Malaysia → see [[aussie-sawit-malaysia]] in project-memory
- COD e-commerce for palm care MY (`aussiesawit.my`). Astro 6 + Tailwind 4 + Cloudflare Workers/D1/R2. Active repo `ongkipro/aussiemalaysia` (folder `~/Projects/aussiemalaysia`), order backend = **its own D1, NO Scalev** (v3 decision, 2026-07-08). Fulfillment = EasyParcel. Latest status in the repo `STATUS.md` — don't trust the status in memory.
- ⚠️ The old entry/repo `aussie-malaysia` + the note "Scalev + Meta CAPI" are **STALE and WRONG** — two different folders (see "Local repo traps" below).

### petanisejahtera
- The Scalev landing page is superseded: `petanisejahtera.com` is the domain of the AdsBookCMS install `beranda-tani` (see [projects-platforms.md](projects-platforms.md)).

### mahad-nurul-haromain-lin-nisa
- Repo: `github.com/ongkipro/Pondok-Ma-had-Nurul-Haraomain-Lin-Nisa` (not yet cloned on `cuan`)
- Stack: Astro, Tailwind v4, TypeScript, Lucide. Girls' pesantren website.

## SEO Knowledge Base
- The `seo-website-builder` skill stands on its own `references/`; the old `Documents/SEO` archive no longer exists. Public mirror: `https://github.com/ongkipro/seo-website-builder-skill`.


## report-petani-sejahtera (Astro, report.petanisejahtera.com)
- Repo: `github.com/ongkipro/report-petani-sejahtera` (not yet cloned on `cuan`)
- Stack: Astro, Tailwind v4, shadcn/ui, React islands

## petcue (Petcue.co — Astro + Shopify Storefront)
- Repo `github.com/ongkipro/petcue` (private, not yet cloned on Mac). Astro + Tailwind v4 + Shopify Storefront API + Cloudflare Workers.
- Brand: premium pet travel gear (teal `#007C78`, mint, amber, charcoal). Cloned from `pixsgo`, rebranded for the pet travel niche.

## pixsgo (Pixs&Go — Astro + Shopify Storefront, pixsgo.com)
- Repo `github.com/ongkipro/pixsgo` (private, not yet cloned on Mac). Astro + Tailwind v4 + Shopify Storefront API + Cloudflare Workers; deploy CF Workers domain pixsgo.com.
- Brand: Pixs&Go / "Play & Go" — screen-free toys (coral, warm cream). Playful, minimalist; senior accessibility (font ≥16px). 125 products, 9 collections, Judge.me reviews, blog/journal.

## tradecar (TRADE CAR — Astro + Shopify Storefront, tradecar.shop)
- Repo `github.com/ongkipro/tradecar` is private and is **not checked out on this Mac** (verified 2026-07-29). Clone before use.
- Stack from the repository `package.json`: Astro 7, Tailwind CSS 4, Shopify Storefront API, and Cloudflare Workers. Brand: premium architectural fittings with pine green, warm sand, and muted brass.

## TokoΦ → see [[tokophi]] in project-memory
- Indonesia commerce SaaS (`tokophi.com`), monorepo `ongkipro/tokophi`, Next.js 16 + Astro + Drizzle + PostgreSQL 16 + RLS/RBAC. Old name `indostore` (dormant repo, don't use). **No clone on Mac** — main dev on Linux, `git pull` first. Business gotchas (KiriminAja/AutoLaris white-label, e-wallet down `rc=07`, `KIRIMINAJA_ENV=sandbox`, multi-agent-one-worktree) → **`[[tokophi]]`**. Session history in the repo `CHANGELOG.md` + `specs/docs/`.

## kamus (almanac / second memory) → see [[kamus-almanak]] in project-memory
- `kamus.ongki.pro` (repo `ongkipro/kamus`, private, anonymous HTTP 401). Astro renders root Markdown into a dashboard. Cloned on Mac at `~/Projects/kamus` on 2026-08-04. Often the "memory" the user means (not `~/.config/ai/memory` or CLI memory); the systems can desync. AGENTS.md contract, security/history warning, rename-project trap, wikilink status, and current deployment status → **`[[kamus-almanak]]`**.


## Local repo traps that have been sorted out (2026-07-14, Mac)
Before this, **4 projects had no backup anywhere**. All have been pushed. Facts not readable from the code:
- **`~/Projects/volumecms-tholabie-fe` is a GIT WORKTREE** of `volumecms` (branch `tholabie-frontend`), not a separate project. Its `.git` is a **file**, not a directory — a `-d .git` check will say "not a git repo" and that is WRONG. Don't `git init` there. Its branch is now in the `volumecms` remote.
- **`~/Projects/babyfits` = a rebrand of `homelook`**, but its remote used to still point at `homelook.git` → pushing = overwriting the homelook repo's contents. It now has its own repo (`ongkipro/babyfits`); the old remote is kept as `homelook-upstream`.
- **`aussiemalaysia` (active, Astro+CF+D1) ≠ `aussie-malaysia` (old repo)** — two folders, two projects. The active one is now the repo `ongkipro/aussiemalaysia`.
- (Mac only) Document archive: 278 `.md` files from all projects → `~/Documents/work/notes/projects-md-archive-2026-07-14/`.
