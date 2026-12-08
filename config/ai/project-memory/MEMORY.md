# Memory Index

> Dated build, deploy, catalog, quota, and installed-tool snapshots are historical
> context, not execution truth. Recheck the owning repository or runtime before
> using them. Index summaries do not authorize Git, secret, or production actions.

> Checkout state is device-local and changes. On the Mac, verify it with `find ~/Projects -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort`; never infer that an indexed project is locally available. Read code progress from the repository's `STATUS.md`, `BUILD-LOG.md`, `TASKS.md`, or handover file rather than this index.

- [Dealer Hino Official](dealerhinoofficial.md) — `dealerhinoofficial.com` lead generation; private repository `ongkipro/dealerhinoofficial`. Execution truth lives in its repository handover and task documents.
- [Dealer Truk Hino](dealertrukhino.md) — `dealertrukhino.com` product-intent catalogue; private repository `ongkipro/dealertrukhino`. It is distinct from Dealer Hino Official.
- [AUSSIE Sawit Malaysia](aussie-sawit-malaysia.md) — Malaysian COD palm-care storefront; repository `ongkipro/aussiemalaysia`. Repository contracts own execution truth.
- [Petani Sejahtera](petanisejahtera.md) — COD landing-page funnel; repository `ongkipro/petanisejahtera`. Read repository contracts before implementation.
- [PunyaSitus](punyasitus.md) — multi-tenant business-profile (compro) CMS for Indonesian businesses; repository `ongkipro/punyasitus`. Repository contracts own execution truth.
- [TravelOS](travelos.md) — AI-native travel discovery, planning, and affiliate platform; repository `ongkipro/travelos`. Separate product, not part of PunyaSitus/CMSPRO. Repository specifications and task records are authoritative.
- [Formalin](formalin.md) — VolumX engine monorepo; canonical repository `irwansyah10/formalin`. Repository documents own implementation truth.
- [TokoΦ](tokophi.md) — Indonesian commerce SaaS; repository `ongkipro/tokophi`. The older `indostore` repository is not the active product.
- [Linux `rich` maintenance](linux-rich-maintenance.md) — headless OptiPlex dev server: host facts that decide whether a fix is safe, boot failure cases, and remote access (Tailscale CGNAT, `ssh rich` + tmux client config). `cuan` is a different machine with its own file.
- [Linux `cuan` maintenance](linux-cuan-maintenance.md) — safe maintenance rules for the `cuan` Ubuntu workstation: policy-based tmp cleanup, selective CLI updates, service verification, explicit destructive gates.
- [pi-src](pi-src.md) — upstream CLI source repository; keep no permanent local checkout and clone it again when needed.
- [Kamus (almanak)](kamus-almanak.md) — `kamus.ongki.pro`, repo `ongkipro/kamus`. Ongki's second memory; markdown → Astro dashboard. Has an `AGENTS.md` contract.
- [Skill plumbing](skill-plumbing.md) — `~/dotfiles/skills/local` is the single owned source. Claude, Pi, OMP, and Antigravity use directory links; Codex uses managed per-skill links beside its native `.system` skills.
- [Skill vs memory](skills-vs-memory-boundary.md) — personal project reference may stay in memory; authoritative project truth stays in the repository; reusable methodology belongs in skills.
- [Pages deployment mode](cloudflare-pages-direct-upload-lock.md) — Direct Upload and Git integration are distinct setup paths; do not improvise with `wrangler pages deploy` when push-to-deploy is required.
- [`CF_API_TOKEN` membajak wrangler](cf-api-token-hijacks-wrangler.md) — a stale zone-scoped variable can override OAuth and fake 403s; unset both token variables for interactive OAuth checks instead of assigning empty values.
- [Git worktree preference](prefer-git-worktree.md) — isolate feature work; configuration repositories such as dotfiles stay on `main` under their repository contract.
- [Commit menambah, bukan menimpa](additive-commits-no-history-rewrite.md) — don't force-push/rewrite history. Commit identity = noreply, don't use the real email.
- [Pemilihan model Claude Code](claude-code-model-selection.md) — the `/model` picker is server-curated per account, not the availability list; unlisted models stay callable by full ID. Settings pin no `model`, so sessions run the default Opus 5.
- [Antigravity CLI = `agy`](antigravity-cli-agy.md) — binary `agy`, NOT `gemini`; subcommand `plugin` not `extensions`. Gemini CLI is deliberately not installed. Also: the "⚠ Eligibility Check / profile picture TLS timeout" is cosmetic — restart, don't re-login.
- [worktrunk (`wt`)](worktrunk-worktree-tooling.md) — worktree tooling. The agy plugin needs the `brew install worktrunk` binary first, otherwise its hook errors.
- [JASAWEBSITE.co brand](jasawebsite-co-brand.md) — web agency by VOLUM, 7 services, ID+MY market, spec in PRD v4.0.
- [SF-Theme Shopify store](sf-theme-shopify-store.md) — store `yn80fb-mb`, theme `olivia-16-6-0a` (#186432061760, unpublished); permanent handle for all CLIs.
- [PetCue Dawn rebuild](petcue-dawn-rebuild.md) — legal Dawn-based theme (a licensed Olivia alternative) for store `2mpt3p-xv`, paused mid-build.
- [Beauty clinic SaaS](beauty-clinic-saas.md) — discovery pointer for the beauty clinic admin/CRM/RME SaaS; decisions in the research folder's `DECISION-REGISTER.md`.
- [Beautyinu Skincare](beautyinu.md) — `beautyinu.co` Gen-Z & Millennial bodycare brand; Shopify Hydrogen storefront (React Router/Oxygen/Tailwind v4) backed by store p1d3wg-6i. Done.
- [Hydrogen theme](hydrogen-theme-project.md) — modular Shopify Hydrogen theme (React Router + Vite on Oxygen); repository `ongkipro/hydrogen-theme`.
- [Beautyinu catalog](beautyinu-catalog.md) — 15 active SKUs, bundles/routine sets, collections and taxonomy; split from beautyinu.md
- [Batas permission matcher Claude Code](claude-code-permission-matcher-limits.md) — a denied directory admits no carve-out (extglob negation was tested and fails), and prefix rules cannot see flags; use `ssh -G` and a PreToolUse hook.

## Merged from the Claude account-scoped store (2026-08-17)

- [Repository task handoff](task-handoff-md-always.md) — persist resumable state in existing task/status/evidence owners; no duplicate handoff files or automatic commits.
- [Bahasa konten per-repo](bahasa-indonesia-not-malay.md) — bahasa konten beda per-repo: Kamus Indonesia (bukan Malay), dotfiles English
- [Formalin — TWO repos](formalin-volumx-project.md) — dua repo terpisah — greenfield docs-only vs implementasi lama; baca STATUS.md di repo, bukan dari sini
- [FormalinADS Malaysia gateway](formalinads-malaysia-gateway.md) — the Malaysia gateway is senangPay, a DOKU company (DOKU Malaysia), distinct from the Indonesian DOKU gateway.
- [JASAWEBSITE.co project](jasawebsite-project.md) — agency site clone Hello Monday (Astro+CF, ~/Projects/jasawebsite, GitHub ongkipro/jasawebsite PRIVATE); DUA DB: D1 (leads+/admin lama) + Postgres (client portal /dashboard + admin panel /panel, docker jws-pg :5434); lucide per-icon import wajib, drizzle op dari pg-core/expressions; aset dummy
- [Mengantar docs+toolkit](mengantar-docs-project.md) — ~/Documents/mengantar (ongkipro/mengantar-documentation); API integrasi kurir ID, cocok dgn docs resmi app.mengantar.com/docs; docs/+spec/+examples/ client TS; COD_AMOUNT/date mm-dd-yyyy/409 batch; not committed
- [Mengantar documentation](mengantar-documentation.md) — Mengantar Public API integration docs and TypeScript toolkit; repository `ongkipro/mengantar-documentation`.
- [KiriminAja docs](kiriminaja-docs-project.md) — ~/Documents/kiriminaja (ongkipro/kiriminaja-documentation, PUBLIC); ref docs API pengiriman KiriminAja; sister mengantar; pakai "capture" bukan "scrape"; banner pixel-art SVG
- [Coolify VPS](coolify-vps-dev.md) — where server facts live (`~/.config/ai-local/fleet-inventory.md`), the one setup runbook (`vps-deploy` → `coolify-behind-cloudflare.md`), and verified Coolify/Cloudflare lessons
- [Infra hosting cleanup](infra-hosting-cleanup.md) — snapshot 2026-07-08: Cloudflare=host utama, Vercel sekunder; Vercel 76→12, GitHub 59→38, CF 44→34; 4 dashboard inventaris di ~/Documents (termasuk domain-map); 2 Vercel yatim (jwco, petanisejahtera) belum dihapus; wrangler token di-refresh manual
- [Kamus project](kamus-project.md) — personal almanac/knowledge-OS web (~/projects/kamus); git markdown → Astro dashboard (dotfiles-with-UI); Fase 0+1 done, not committed; contract in AGENTS.md
- [Dealer Hino site](dealerhinoofficial-project.md) — Astro 6 + Cloudflare Workers (dealerhinoofficial.com); deploy `npm run cf:deploy`; GTM via .env PUBLIC_GTM_ID (gitignored); 251 pages
- [Shopify dev repo map](shopify-dev-repo-map.md) — official Shopify repos/plugins for theme/app/Liquid/functions (full-scan 1202 repos); full doc in ~/Documents/shopify-ai-development-repos.md
- [Panna Coffee work project](panna-coffee-work-project.md) — "project akun kerja" = local Shopify theme prototype, not the Kelola workspace
- [Pixs&Go rebrand to Play & Go](pixsgo-rebrand-play-and-go.md) — pixsgo.com is now Toys & Hobbies "Play & Go" (name stays Pixs&Go); offline game players + toys for kids
- [Pix&Go Shopify store](pixsgo-shopify-store.md) — store 2mpt3p-xv (cart.pixsgo.com), 125 toys; CLI auth scopes; listing log in ~/Documents/Shopify/PixsGo/
- [Pix&Go categories and collections](pixsgo-categories-from-producttype.md) — historical collection mapping and taxonomy lesson; verify live counts, content paths, and access scopes in the project before use.
- [Optional Pi and 9Router](pi-9router-setup.md) — adapter ownership and credential-safe troubleshooting; dotfiles never starts a gateway or memorizes a default model.
- [9router autostart incident](pi-9router-autostart-incident.md) — 2026-08 stale/LAN-exposed/tunneled 9router; real cause was XDG autostart; split from pi-9router-setup.md
- [Pi compaction](pi-9router-models-compaction.md) — built-in compaction and the reserved-headroom debugging lesson; live catalogs are not stored in memory.
- [OMP Claude via 9router](omp-9router-claude-wire.md) — verified transport fix record (chat-compatible endpoint, 7/7 9router tests, run RUN-20261028T203549Z-2e1c5b55); rerun tests before reuse.
- [OMP and Pi 9Router runbook](omp-pi-9router-runbook.md) — OMP runs on upstream defaults plus a five-line 9Router provider (retry.maxDelayMs is a give-up ceiling; do not tune it), how 9Router reports rate limits, Pi defaults, account rotation, and the fallback-off live check.
- [Playwright / browser setup](playwright-browser-setup.md) — agent-browser 0.43.0 pinned to system Chrome (`config/agent-browser/config.json`; Chrome for Testing has no AppArmor sandbox here); prefer system Chrome via channel; install-deps optional (needs sudo)
- [Pixs&Go layout width](pixsgo-layout-width.md) — content capped 1200px, body 1920px; Tailwind v4 needs bracket arbitrary values (max-w-[1200px] not max-w-1200px)
- [Dev toolchain via mise](dev-toolchain-mise.md) — CLI tools (fzf/fd/bat/delta/lazygit/zoxide/eza/yq/direnv) via mise, no sudo; nvm lazy-loaded; git+delta configured
- [My Store 10 furniture Shopify](mystore10-furniture-shopify.md) — jwy0qz-ic.myshopify.com; 98 raw dropship furniture products; listing-optimization workspace in ~/Documents/Shopify/jwy0qz-ic - My Store 10/; English + remove Ships-From option; brand TBD
- [PetCue Shopify site](petcue-shopify-site.md) — petcue.co Astro site + Shopify yn80fb-mb; blog publish flow (cache:fetch regenerates blog-*-50.json), 45 articles, plain-HTML + "- Petcue" SEO suffix
- [Local skills registry](local-skills-registry.md) — 30 local skills di ~/dotfiles/skills/local/ ter-link semua CLI (per 2026-07-05); termasuk shadcn-ui fork, prd-taskbreaker, mermaid-diagram, openapi-spec, supabase-stack, +3 baru shopify-memory/content/copywriting
- [Toko online builder](toko-online-builder.md) — rencana jasa template toko online: Astro+CF (storefront) + Next.js+Vercel (admin) + Supabase; 1 client 1 deploy, gratis s/d 2 client, tampilan sekelas Shopify
- [Folder convention (dev)](folder-convention-dev.md) — ~/projects = output kode; ~/Documents/Development = specs/docs
- [Affiliate Portal specs](affiliate-portal-specs-project.md) — Medium-style affiliate publishing platform; spec di ~/Documents/Development/affiliate-portal-specs; MVP single affiliate_link, niche AI/SaaS, Vercel+Supabase
- [Petani Sejahtera project](petanisejahtera-project.md) — Astro+CF funnel sawit/jagung/padi/cabai; artikel di src/data/content.ts (terbaru=atas array), gambar 480×480 webp via highsfield nano_banana_pro+ffmpeg
- [RTQ Al-Hadi compro](rtqalhadi-project.md) — Astro multi-page tahfidz-putri site (~/projects/rtqalhadi); 7 halaman, data di src/data/, foto asli; LIVE di rtqalhadi.com (Vercel auto-deploy tiap push main; www→apex); research in docs/research-online.md
- [Title separator convention](title-separator-convention.md) — page <title> pakai " - " bukan "|"
- [No AI commit trailer](no-ai-commit-trailer.md) — jangan tambah Co-Authored-By Claude di commit repo ongkipro
- [Git identity noreply](git-identity-noreply.md) — commit pakai GitHub noreply (82156528+ongkipro@users.noreply.github.com), jangan email pribadi; sudah global
- [ongki.pro site](ongki-pro-site.md) — personal portfolio; REDESIGNED 2026-07-04 → Astro+GSAP scroll-story + time-of-day WIB palette + celestial loader + constellation; LIVE on main (Vercel); old design at ~/projects/(old) ongki.pro
- [TokoΦ project](tokophi-project.md) — commerce SaaS multi-tenant untuk Indonesia; rebrand dari indostore; progres dibaca dari repo
- [TokoΦ build log](tokophi-build-log.md) — dated build log: slug rename, Stage 4, super-admin, variants, live deploy; split from tokophi-project.md
- [TokoΦ market & hosting](tokophi-market-and-hosting.md) — CATATAN arah: market prioritas ID sekarang (MY/SG masa depan, multi-currency/i18n ditunda); edge=Cloudflare (PoP Jakarta/SG/KL), origin=Traefik/Coolify, SKIP HAProxy; **VPS 2-FASE: DEV=Vultr Singapore (pakai kredit) → PROD=Hetzner Singapore** (value, latency SG identik). Vultr TAK punya Jakarta. Migrasi murah (host-agnostic: Coolify+git+pg_dump+CF ganti IP); jangan pakai layanan vendor-lock (self-host Postgres+R2). Dev <$20 (NVMe 2GB ~$12 +swap / Regular 4GB $20). AI/GPU = instance terpisah. Daftar Hetzner lebih awal (verifikasi ketat)
- [TokoΦ deploy workflow](tokophi-deploy-workflow.md) — deploy = Coolify auto-build saat merge ke origin/main; **jangan push `main` langsung** (origin/main hanya maju lewat PR; cek divergence sendiri, angka lama sudah basi); kerja via worktree dari origin/main → PR → merge; pantau deploy via docker image-sha di VPS (token Coolify API Unauthenticated); build 8–10 menit
- [TokoΦ infrastructure](tokophi-infrastructure-2026-07.md) — durable infrastructure lessons only; live host, billing, and DNS state is re-verified from the provider and repository.
- [TokoΦ worktree deploy gotchas](tokophi-worktree-deploy-gotchas.md) — promospec worktree: admin `next dev` TAK hydrate (verify via prod build `next start`); storefront tenant `toko-demo.test` via host-resolver-rules; shared DB drift → apply migration SQL manual idempotent; Base UI Switch tak toggle via Playwright click; `gh pr create` GraphQL flakes (retry); pantau deploy 503→200 di app./toko.tokophi.com
- [TokoΦ domain status](tokophi-domain-status.md) — tokophi.com sudah dibeli + zona di Cloudflare (2026-07-09); DNS belum di-point, dev lokal dulu; kode env-driven (PUBLIC_APP_URL/ADMIN_URL/PUBLIC_ONGKIR_API/PUBLIC_ORDER_API); point record = langkah ⑥ saat VPS ada
- [KiriminAja integration (TokoΦ)](kiriminaja-integration.md) — real courier API in TokoΦ; sandbox tdev.kiriminaja.com + Bearer key (gitignored .env.local, NOT committed); endpoint versions VARY per-endpoint (shipping_price=v6.1, get_address_by_name=v2, province/tracking=unversioned); DONE=admin "Cek Ongkir" live rates + getOrder .where/.groupBy 404 fix; NEXT=super-admin config + create-order/resi + label PDF
- [AutoLaris payment gateway (TokoΦ)](autolaris-payment-integration.md) — platform PSP; base api-h2h.autolaris.com + Bearer key (gitignored); POST /api/h2h/create_payment → VA/QRIS/DANA (total=amount+admin); gateway enum += autolaris (migr 0016); super-admin config+Test koneksi + storefront checkout → real VA on sukses page; commit 503e8bb
- [TokoΦ repo PRIVATE ruling](tokophi-repo-private-ruling.md) — 2026-08-24 owner membatalkan perintah go-public di hari yang sama; JANGAN flip visibility tanpa perintah eksplisit baru
- [TokoΦ hide provider brand (white-label)](tokophi-provider-brand-hidden.md) — JANGAN tampilkan brand provider (KiriminAja shipping, AutoLaris payment) di client (merchant admin+storefront); label generik saja; hanya super-admin lihat brand (ADR 0004 platform-managed)
- [AdsBookCMS install fleet](adsbookcms-install-fleet.md) — satu produk, beberapa toko live; peta direktori lokal + kenapa `product` remote di-DISABLED.
- [Reven Leather Shopify HK Payments](revenleather-shopify-hk-payments.md) — Shopify Payments HK setup, USD base currency decision, and product naming/SEO invariant.
- [Reven Leather Catalog & Price Data](revenleather-catalog-data.md) — Hydrogen storefront in `~/Documents/Shopify/Reven Leather` (`ongkipro/revenleather.com`, live on Shopify Oxygen across `EN`/`ID`/`AR` + native Shopify `<Analytics.Provider>`), Ads/COD LP funnel in `~/Projects/revenleather`, and live Storefront API source of truth (`euzdfv-ur.myshopify.com`).
- [99ribu Berlapak catalog & asset vault](99ribu-berlapak-catalog.md) — `/data/99ribu-berlapak-data/`: Berlapak product data, bundling economics, warehouse hubs, local images, and the `berlapak-sync` CLI.
- [99ribu `shop.com` UI/UX reference](99ribu-shop-com-ui-ux-pattern.md) — pointer to the research pack and the repo docs that own 99ribu design decisions.
- [99ribu URL slugs and admin ids](99ribu-url-slugs.md) — owner rule: clean title slugs on the public storefront (no UUID/hash/long codes), numeric ids in admin URLs; 99ribu-cf: `ddmmyy1001` catalog ids shared by Meta/Google/TikTok, `INV99-` invoices; the repository owns the scheme.
- [Customer messaging decision (pending)](customer-messaging-pending.md) — email ESP + WhatsApp WABA for 99ribu/bukalaris is UNDECIDED (geraiexpress-cfv2 decided: Cloudflare Email Sending + click-to-chat WA per DEC-227); discussion note in `~/Documents/work/notes/`
- [GeraiExpress v2 architecture & domains](geraiexpress-cfv2-architecture.md) — `~/Projects/geraiexpress-cfv2` on Cloudflare Serverless (`geraiexpress.com` + `*.geraimitra.com` SaaS zone, `DEC-234`); dedicated Vultr VPS retired (`DEC-235`, `partner-relay` co-hosts on `99ribu-prod`)
- [Bukalaris docs phase](bukalaris-docs-phase.md) — development resumed 2026-11-16 via PRs; resume point in repo `STATUS.md`
- [GeraiCuan repo layout](geraicuan-repo-layout.md) — `~/Projects/geraicuan` consolidated 2026-12-07 on `main` (parked); unfinished work archived on GitHub as `wip/*` branches.
