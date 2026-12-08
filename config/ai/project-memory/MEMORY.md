# Memory Index

> Dated build, deploy, catalog, quota, and installed-tool snapshots are historical
> context, not execution truth. Recheck the owning repository or runtime before
> using them. Index summaries do not authorize Git, secret, or production actions.

> Checkout state is device-local and changes. On the Mac, verify it with `find ~/Projects -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort`; never infer that an indexed project is locally available. Read code progress from the repository's `STATUS.md`, `BUILD-LOG.md`, `TASKS.md`, or handover file rather than this index.

- [Dealer Hino Official](dealerhinoofficial.md) — `dealerhinoofficial.com` Hino dealer lead-generation site (Astro 6 + Tailwind v4, Cloudflare Workers static assets); deploy `npm run cf:deploy`, GTM via `.env`, location-data rules; state in the repo `STATUS.md`.
- [Dealer Truk Hino](dealertrukhino.md) — `dealertrukhino.com` product-intent catalogue; private repository `ongkipro/dealertrukhino`. It is distinct from Dealer Hino Official.
- [AUSSIE Sawit Malaysia](aussie-sawit-malaysia.md) — Malaysian COD palm-care storefront; repository `ongkipro/aussiemalaysia`. Repository contracts own execution truth.
- [Petani Sejahtera](petanisejahtera.md) — petanisejahtera.com is the domain of the AdsBookCMS install beranda-tani; the earlier Scalev landing-page repo is superseded
- [PunyaSitus](punyasitus.md) — multi-tenant business-profile (compro) CMS for Indonesian businesses; repository `ongkipro/punyasitus`. Repository contracts own execution truth.
- [TravelOS](travelos.md) — AI-native travel discovery, planning, and affiliate platform; repository `ongkipro/travelos`. Separate product, not part of PunyaSitus/CMSPRO. Repository specifications and task records are authoritative.
- [Formalin](formalin.md) — VolumX engine monorepo; canonical repository `irwansyah10/formalin`; production decommissioned 2026-10-09; invariants, provider facts and gotchas merged from the retired formalin-volumx note.
- [TokoΦ](tokophi.md) — TokoΦ commerce SaaS pointer: checkout `~/Projects/tokophi`; repo contracts own status, deploy and visibility (DEC-009); pull-first rule, white-label rule (ADR 0004/0018/0023), vendor-private docs off-repo, market direction.
- [Linux `rich` maintenance](linux-rich-maintenance.md) — headless OptiPlex dev server: host facts that decide whether a fix is safe, boot failure cases, and remote access (Tailscale CGNAT, `ssh rich` + tmux client config). `cuan` is a different machine with its own file.
- [Linux `cuan` maintenance](linux-cuan-maintenance.md) — safe maintenance rules for the `cuan` Ubuntu workstation: policy-based tmp cleanup, selective CLI updates, service verification, explicit destructive gates.
- [pi-src](pi-src.md) — upstream CLI source repository; keep no permanent local checkout and clone it again when needed.
- [Kamus (almanak)](kamus-almanak.md) — Kamus = almanak/memori kedua Ongki di kamus.ongki.pro (repo ongkipro/kamus) — markdown di-render jadi dashboard Astro, punya kontrak AGENTS.md
- [Pages deployment mode](cloudflare-pages-direct-upload-lock.md) — Direct Upload and Git integration are distinct setup paths; do not improvise with `wrangler pages deploy` when push-to-deploy is required.
- [`CF_API_TOKEN` membajak wrangler](cf-api-token-hijacks-wrangler.md) — a stale zone-scoped variable can override OAuth and fake 403s; unset both token variables for interactive OAuth checks instead of assigning empty values.
- [Commit menambah, bukan menimpa](additive-commits-no-history-rewrite.md) — don't force-push/rewrite history. Commit identity = noreply, don't use the real email.
- [Pemilihan model Claude Code](claude-code-model-selection.md) — the `/model` picker is server-curated per account, not the availability list; unlisted models stay callable by full ID; read `settings.json` and confirm the resolved model with a `-p` call.
- [Antigravity CLI = `agy`](antigravity-cli-agy.md) — binary `agy`, NOT `gemini`; subcommand `plugin` not `extensions`. Gemini CLI is deliberately not installed. Also: the "⚠ Eligibility Check / profile picture TLS timeout" is cosmetic — restart, don't re-login.
- [worktrunk (`wt`)](worktrunk-worktree-tooling.md) — Mac only: worktrunk (`wt`) worktree tooling; the agy plugin needs the Homebrew binary first.
- [SF-Theme Shopify store](sf-theme-shopify-store.md) — store `yn80fb-mb`, theme `olivia-16-6-0a` (#186432061760, unpublished); permanent handle for all CLIs.
- [PetCue Dawn rebuild](petcue-dawn-rebuild.md) — legal Dawn-based theme (a licensed Olivia alternative) for store `2mpt3p-xv`, paused mid-build.
- [Beauty clinic SaaS](beauty-clinic-saas.md) — pointer to `~/Projects/clinic-dashboard` and its sibling docs repository `clinic-dashboard-docs` (spec pack, `spec/DECISION-REGISTER.md`, research); status lives there.
- [Beautyinu Skincare](beautyinu.md) — `beautyinu.co` Gen-Z & Millennial bodycare brand; Shopify Hydrogen storefront (React Router/Oxygen/Tailwind v4); design tokens, asset inventory, conventions.
- [Hydrogen theme](hydrogen-theme-project.md) — modular Shopify Hydrogen theme (React Router + Vite on Oxygen); repository `ongkipro/hydrogen-theme`.
- [Beautyinu catalog](beautyinu-catalog.md) — product catalog snapshot (12 of 15 SKUs listed), bundles/routine sets, collections and content taxonomy; `products.json` wins.
- [Batas permission matcher Claude Code](claude-code-permission-matcher-limits.md) — a denied directory admits no carve-out (extglob negation was tested and fails), and prefix rules cannot see flags; use `ssh -G` and a PreToolUse hook.

## Merged from the Claude account-scoped store (2026-08-17)

- [Bahasa konten per-repo](bahasa-indonesia-not-malay.md) — bahasa konten beda per-repo: Kamus Indonesia (bukan Malay), dotfiles English
- [FormalinADS Malaysia gateway](formalinads-malaysia-gateway.md) — the Malaysia gateway is senangPay, a DOKU company (DOKU Malaysia), distinct from the Indonesian DOKU gateway.
- [JASAWEBSITE.co project](jasawebsite-project.md) — JASAWEBSITE.co — Digital Brochure/Living Folio Next.js 16 SSG, no DB, WhatsApp funnel; repo ongkipro/jasawebsite, deploy Vercel→jasawebsite.co
- [Mengantar documentation](mengantar-documentation.md) — Mengantar Public API integration documentation and TypeScript toolkit; canonical repo ongkipro/mengantar-documentation
- [KiriminAja docs](kiriminaja-docs-project.md) — ~/Documents/kiriminaja (ongkipro/kiriminaja-documentation, PUBLIC); ref docs API pengiriman KiriminAja; sister mengantar; pakai "capture" bukan "scrape"; banner pixel-art SVG
- [Coolify VPS](coolify-vps-dev.md) — where server facts live (`~/.config/ai-local/fleet-inventory.md`), the one setup runbook (`vps-deploy` → `coolify-behind-cloudflare.md`, which also owns the verified lessons), and durable Coolify invariants.
- [Panna Coffee work project](panna-coffee-work-project.md) — "project akun kerja" = local Shopify theme prototype, not the Kelola workspace
- [Pixs&Go rebrand to Play & Go](pixsgo-rebrand-play-and-go.md) — pixsgo.com is now Toys & Hobbies "Play & Go" (name stays Pixs&Go); offline game players + toys for kids
- [Pix&Go Shopify store](pixsgo-shopify-store.md) — store 2mpt3p-xv (cart.pixsgo.com), 125 toys; CLI auth scopes; listing log in ~/Documents/Shopify/PixsGo/
- [Pix&Go categories and collections](pixsgo-categories-from-producttype.md) — Pix&Go storefront categories = real Shopify collections (14 as of 2026-06-29); productType taxonomy was the earlier interim
- [Optional Pi and 9Router](pi-9router-setup.md) — Pointer: Pi and 9Router ownership lives in shared memory and the tracked Pi adapter contract; credential-safe troubleshooting boundary
- [9router autostart incident](pi-9router-autostart-incident.md) — Lessons from the 2026-08 gateway exposure incident: two launchers racing for one port, tray mode enabling a public tunnel, and tracing the real launcher; not service instructions
- [Pi compaction](pi-9router-models-compaction.md) — built-in compaction and the reserved-headroom debugging lesson; live catalogs are not stored in memory.
- [OMP and Pi 9Router runbook](omp-pi-9router-runbook.md) — How OMP and Pi connect to a device-local 9Router; OMP needs only a five-line provider on upstream defaults, how 9Router reports rate limits, account rotation, and the check that separates a client problem from a quota problem
- [Playwright / browser setup](playwright-browser-setup.md) — agent-browser 0.43.0 pinned to system Chrome (`config/agent-browser/config.json`; Chrome for Testing has no AppArmor sandbox here); prefer system Chrome via channel; install-deps optional (needs sudo)
- [Pixs&Go layout width](pixsgo-layout-width.md) — content capped 1200px, body 1920px; Tailwind v4 needs bracket arbitrary values (max-w-[1200px] not max-w-1200px)
- [My Store 10 furniture Shopify](mystore10-furniture-shopify.md) — My Store 10 (jwy0qz-ic) furniture Shopify store: listing decisions and the currency-switch gotcha; catalog state must be read from Shopify
- [PetCue Shopify site](petcue-shopify-site.md) — PetCue (petcue.co) = Astro site on Cloudflare backed by Shopify store yn80fb-mb; blog publishing flow + cache:fetch behavior
- [Local skills registry](local-skills-registry.md) — Canonical owned-skill discovery, update boundaries, and executable verification pointers
- [Toko online builder](toko-online-builder.md) — store-template service plan (Astro + Next.js + Supabase, one deploy per client); spec repo `toko-online-builder`, code repo `toko-online-builder-app`; build state lives in those repos.
- [Folder convention (dev)](folder-convention-dev.md) — `~/Projects/<slug>` holds code and repo contracts; `~/Documents/work/{prd,research,content,notes}` holds drafts; the repo copy wins after promotion.
- [RTQ Al-Hadi compro](rtqalhadi-project.md) — Astro multi-page tahfidz-putri site (`~/Projects/rtqalhadi`); 7 pages, data in src/data/, original photos; domain rtqalhadi.com on Vercel (auto-deploy on push to main; www→apex); research in docs/research-online.md
- [ongki.pro site](ongki-pro-site.md) — ongki.pro portfolio: Astro + GSAP ScrollTrigger scroll-story with a time-of-day (WIB) phase palette; deployed on Vercel from `main`.
- [TokoΦ dev gotchas](tokophi-dev-gotchas.md) — TokoΦ dev and deploy gotchas the repo does not record: worktree `node_modules` traps, deploy-verification signals, local tenant preview, Coolify env hotfix paths, Base UI and tooling quirks.
- [KiriminAja integration (TokoΦ)](kiriminaja-integration.md) — KiriminAja in TokoΦ is retired runtime (TokoΦ ships through Mengantar); kept: where the history lives and the API quirks worth knowing if KiriminAja is integrated again
- [AutoLaris payment gateway (TokoΦ)](autolaris-payment-integration.md) — AutoLaris fee behaviour seen in TokoΦ: `/submit` total equals `grand_total`, `create_payment` adds the admin fee; contract lives in the `autolaris-h2h` skill.
- [AdsBookCMS install fleet](adsbookcms-install-fleet.md) — one maintained product, many store installs; registry is the product's `docs/FLEET.md`; remote layout rule (`product` push DISABLED), install merge gotchas, two sync/deploy lessons.
- [Reven Leather Shopify HK Payments](revenleather-shopify-hk-payments.md) — Shopify Payments HK setup, USD base currency decision, and product naming/SEO invariant.
- [Reven Leather Catalog & Price Data](revenleather-catalog-data.md) — Hydrogen storefront in `~/Documents/Shopify/Reven Leather` (`ongkipro/revenleather.com`, live on Shopify Oxygen across `EN`/`ID`/`AR` + native Shopify `<Analytics.Provider>`), Ads/COD LP funnel in `~/Projects/revenleather`, and live Storefront API source of truth (`euzdfv-ur.myshopify.com`).
- [99ribu Berlapak catalog & asset vault](99ribu-berlapak-catalog.md) — pointer to `/data/berlapak-data` (pure catalog + `berlapak-sync`) and `/data/99ribu-data` (curated set); Seller API notes; 99ribu no longer links to Berlapak (DEC-035).
- [99ribu `shop.com` UI/UX reference](99ribu-shop-com-ui-ux-pattern.md) — pointer to the research pack and the repo docs that own 99ribu design decisions.
- [99ribu URL slugs and admin ids](99ribu-url-slugs.md) — owner rule: clean title slugs on the public storefront (no UUID/hash/long codes), numeric ids in admin URLs; 99ribu-cf: `ddmmyy1001` catalog ids shared by Meta/Google/TikTok, `INV99-` invoices; the repository owns the scheme.
- [Customer messaging decision (pending)](customer-messaging-pending.md) — email + WhatsApp provider for legacy 99ribu and Bukalaris is UNDECIDED (geraiexpress-cfv2 decided per DEC-227, 99ribu-cf per DEC-036: Cloudflare Email Sending); discussion note in `~/Documents/work/notes/`.
- [GeraiExpress v2 architecture & domains](geraiexpress-cfv2-architecture.md) — `~/Projects/geraiexpress-cfv2` on Cloudflare Serverless, dedicated Cloudflare account (`geraiexpress.com` + `*.geraimitra.com` SaaS zone); dedicated Vultr VPS retired, `partner-relay` co-hosts on `99ribu-prod`.
- [Bukalaris docs phase](bukalaris-docs-phase.md) — pointer only: documents-only direction ended 2026-11-16; state and queue in repo `STATUS.md` and `docs/TASKS.md`.
- [GeraiCuan repo layout](geraicuan-repo-layout.md) — `~/Projects/geraicuan` consolidated 2026-12-07 on `main` (parked); unfinished work archived on GitHub as `wip/*` branches.
