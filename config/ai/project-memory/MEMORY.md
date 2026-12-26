# Memory Index

> Dated build, deploy, catalog, quota, and installed-tool snapshots are historical
> context, not execution truth. Recheck the owning repository or runtime before
> using them. Index summaries do not authorize Git, secret, or production actions.

> Checkout state is device-local and changes. On the Mac, verify it with `find ~/Projects -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort`; never infer that an indexed project is locally available. Read code progress from the repository's `STATUS.md`, `BUILD-LOG.md`, `TASKS.md`, or handover file rather than this index.

- [Dealerhinoofficial](dealerhinoofficial.md)
- [Dealertrukhino](dealertrukhino.md)
- [Aussie sawit malaysia](aussie-sawit-malaysia.md)
- [Petanisejahtera](petanisejahtera.md)
- [Formalin](formalin.md)
- [Tokophi](tokophi.md) — Commerce repository contracts for deploy, visibility and product decisions.
- [Linux rich maintenance](linux-rich-maintenance.md)
- [Linux cuan maintenance](linux-cuan-maintenance.md)
- [pi-src](pi-src.md) — upstream CLI source repository; keep no permanent local checkout and clone it again when needed.
- [Kamus almanak](kamus-almanak.md)
- [Pages deployment mode](cloudflare-pages-direct-upload-lock.md) — Direct Upload and Git integration are distinct setup paths; do not improvise with `wrangler pages deploy` when push-to-deploy is required.
- [`CF_API_TOKEN` membajak wrangler](cf-api-token-hijacks-wrangler.md) — a stale zone-scoped variable can override OAuth and fake 403s; unset both token variables for interactive OAuth checks instead of assigning empty values.
- [Commit menambah, bukan menimpa](additive-commits-no-history-rewrite.md) — don't force-push/rewrite history. Commit identity = noreply, don't use the real email.
- [Pemilihan model Claude Code](claude-code-model-selection.md) — the `/model` picker is server-curated per account, not the availability list; unlisted models stay callable by full ID; read `settings.json` and confirm the resolved model with a `-p` call.
- [Antigravity CLI = `agy`](antigravity-cli-agy.md) — binary `agy`, NOT `gemini`; subcommand `plugin` not `extensions`. Gemini CLI is deliberately not installed. Also: the "⚠ Eligibility Check / profile picture TLS timeout" is cosmetic — restart, don't re-login.
- [worktrunk (`wt`)](worktrunk-worktree-tooling.md) — Mac only: worktrunk (`wt`) worktree tooling; the agy plugin needs the Homebrew binary first.
- [Petcue dawn rebuild](petcue-dawn-rebuild.md)
- [Beautyinu](beautyinu.md)
- [Beautyinu catalog](beautyinu-catalog.md)
- [Batas permission matcher Claude Code](claude-code-permission-matcher-limits.md) — a denied directory admits no carve-out (extglob negation was tested and fails), and prefix rules cannot see flags; use `ssh -G` and a PreToolUse hook.

## Merged from the Claude account-scoped store (2026-08-17)

- [Content language per repo](bahasa-indonesia-not-malay.md) — content language differs per repo: Kamus is Indonesian (not Malay), dotfiles is English
- [Formalinads malaysia gateway](formalinads-malaysia-gateway.md)
- [Jasawebsite project](jasawebsite-project.md)
- [Mengantar documentation](mengantar-documentation.md)
- [Kiriminaja docs project](kiriminaja-docs-project.md)
- [Coolify vps dev](coolify-vps-dev.md)
- [Pixsgo rebrand play and go](pixsgo-rebrand-play-and-go.md)
- [Pixsgo shopify store](pixsgo-shopify-store.md)
- [Pixsgo categories from producttype](pixsgo-categories-from-producttype.md)
- [Optional Pi and 9Router](pi-9router-setup.md) — Pointer: Pi and 9Router ownership lives in shared memory and the tracked Pi adapter contract; credential-safe troubleshooting boundary
- [Pi 9router autostart incident](pi-9router-autostart-incident.md)
- [Pi compaction](pi-9router-models-compaction.md) — summary routing and the reserved-headroom debugging lesson; live catalogs are not stored in memory.
- [OMP and Pi 9Router runbook](omp-pi-9router-runbook.md) — How OMP and Pi connect to a device-local 9Router; OMP needs only a five-line provider on upstream defaults, how 9Router reports rate limits, account rotation, and the check that separates a client problem from a quota problem
- [Playwright / browser setup](playwright-browser-setup.md) — agent-browser 0.43.0 pinned to system Chrome (`config/agent-browser/config.json`; Chrome for Testing has no AppArmor sandbox here); prefer system Chrome via channel; install-deps optional (needs sudo)
- [Pixsgo layout width](pixsgo-layout-width.md)
- [Mystore10 furniture shopify](mystore10-furniture-shopify.md)
- [Petcue shopify site](petcue-shopify-site.md)
- [Local skills registry](local-skills-registry.md) — Canonical owned-skill discovery, update boundaries, and executable verification pointers
- [Folder convention (dev)](folder-convention-dev.md) — `~/Projects/<slug>` holds code and repo contracts; `~/Documents/work/{prd,research,content,notes}` holds drafts; the repo copy wins after promotion.
- [Rtqalhadi project](rtqalhadi-project.md)
- [Ongki pro site](ongki-pro-site.md)
- [Tokophi dev gotchas](tokophi-dev-gotchas.md)
- [Kiriminaja integration](kiriminaja-integration.md)
- [Autolaris payment integration](autolaris-payment-integration.md)
- [Adsbookcms install fleet](adsbookcms-install-fleet.md)
- [Revenleather shopify hk payments](revenleather-shopify-hk-payments.md)
- [Revenleather catalog data](revenleather-catalog-data.md)
- [99ribu berlapak catalog](99ribu-berlapak-catalog.md)
- [99ribu shop com ui ux pattern](99ribu-shop-com-ui-ux-pattern.md)
- [99ribu url slugs](99ribu-url-slugs.md)
- [Customer messaging pending](customer-messaging-pending.md)
- [Geraiexpress cfv2 architecture](geraiexpress-cfv2-architecture.md)
