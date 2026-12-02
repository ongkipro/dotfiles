# Skills & Capability Map
> Durable skill profile for AI CLI. Use this to calibrate explanation depth, avoid over-explaining basics, and choose practical execution paths.

## Operating profile
- Role: full-stack website development + full-stack digital marketing.
- Core mode: business system architect, not just task operator.
- Strong preference: build reusable systems, workflows, SOPs, prompts, AI skills, automation, dashboards, and scalable web assets.

## Development
- Web stack focus: Astro, Tailwind, Shopify/headless Shopify, Next.js for admin/client dashboards when needed, Cloudflare Workers, VPS, Git, Linux terminal workflow.
- Shopify focus: standard Shopify store, Liquid/theme work, headless storefront, Storefront API, checkout flow, product/category structure, SEO, conversion, tracking.
- Preferred public frontend: Astro + Tailwind for SEO/static/headless projects.
- Preferred admin/client dashboard direction: shadcn/ui is the default
  component source on React-capable stacks. Prefer Next.js App Router for an
  integrated full admin, Vite + React for an API-backed client app, and Astro +
  React for route-oriented bounded interactivity; preserve semantic HTML and
  minimal hydration.
<!-- locked:dotuiux-name -->
- Naming (owner rule, locked): "dotuiux" is retired; UI/UX work is part of dotfiles as `bin/ui-audit` with skills `design-taste`, `ui-validation` and `admin-dashboard`; never recreate a `dotuiux` command, skill or repo.
<!-- /locked:dotuiux-name -->
- New screens and redesigns run through `ui-audit` (`bin/ui-audit`, paired with
  `design-taste`, `admin-dashboard`, and `ui-validation`: brief → live-site
  teardown → `DESIGN.md` → rendered `check`/`geometry`/`compare` → owner review);
  its `--help` and tests own the gate list, not memory.
- Infrastructure interests: Cloudflare Workers/R2/D1/Queues, VPS, PostgreSQL (Drizzle), Supabase, queue systems, scraping, API architecture, multi-domain publishing. (plain PostgreSQL is the usual baseline; Supabase applicability follows the project contract, with `supabase` CLI managed via `config/mise-config.toml`.)

## Marketing & conversion
- Strong areas: Meta Ads, Google Ads, landing page copywriting, funnel strategy, product research, conversion optimization, tracking/attribution, ecommerce positioning. Local skills: `meta-ads-cli` (official `meta-ads` CLI + `dotads-meta` per-project campaign/adset/creative/video/DCO automation via Business Manager System Users), `meta-ads-signal-engine` (Pixel + CAPI, deduplication event_id, identity normalization, outbox pattern), `google-ads-signal-engine` (Google Tag / GTM, Consent Mode v2, Enhanced Conversions, transaction_id, gclid/gbraid/wbraid, offline conversion upload), `tiktok-ads-signal-engine` (TikTok Pixel, Events API, ttclid/ttp, event_id dedup), and `hydrogen-headless-tracking` (Shopify Hydrogen event bus, WeTracked/Elevar parity, Safari ITP 1-yr cookies, Cart Attributes cross-domain bridge, webhook Purchase CAPI outbox). **Signal engine skills do not pin API versions** — they carry "verify before you code" guidance against changelogs.
- Evaluates ideas by profit, execution difficulty, compliance risk, scalability, maintenance cost, and speed to market.
- Prefers direct, critical analysis over agreeable brainstorming.

## SEO & content
- Focus areas: Shopify SEO, Astro/static SEO, German SEO articles, Medium SEO, Pinterest SEO, affiliate SEO, indexing strategy, internal linking, semantic page structure, image optimization, AEO/GEO (Google AI Overviews, ChatGPT Search, Perplexity). Local skills: `ai-traffic-os` owns AI discovery and referral measurement; `automated-traffic-pipeline` owns indexing and distribution automation. Read their current contracts rather than treating word counts, crawler lists, or refresh intervals in memory as universal requirements.
- Article preference: dynamic templates that can render guide, comparison, review, and FAQ content while remaining SEO-friendly.
- Avoid claiming secret Google algorithm knowledge; use evidence labels and source-backed reasoning when current facts matter.

## Affiliate & monetization
- Affiliate interests: Germany-first affiliate, SaaS/tools affiliate, Amazon DE office products, Digistore24, Impact, CJ, Awin, PartnerStack, Amazon Associates.
- Preferred monetization direction: tools directory, comparison/review content, AI productivity content, office/home-office products, SEO/product research portals.
- Previously preferred tools-directory approach over broad portal/search-engine approach for affiliate software/tools.

## AI development system contract

OMP owns session orchestration and model selection through its upstream-native
runtime configuration. Dotfiles does not install OMP routing; its
`config/omp/config.yml` is an empty reference (OMP runs on upstream defaults),
loaded only by an explicit user invocation. Skills own provider-neutral methodology, and models
remain replaceable workers.

Three layers are separated by ownership:

| Layer | Canonical source | Runtime behavior |
|---|---|---|
| Mandatory policy | `~/.config/ai/CORE.md` + `adapters/<runtime>.md` | Rendered to `context/<runtime>.md`; loaded through each runtime's verified context path |
| Durable memory | `~/.config/ai/memory/` | Read on demand; disk wins on conflict |
| Owned capabilities | `~/dotfiles/skills/local/` | Native runtime discovery through managed links |

`ai-doctor` is the read-only health report. `ai-doctor --self-test` additionally
runs isolated regression tests that create temporary sandbox files.

## Capability discovery

`~/dotfiles/skills/local/` is the only source for owned capabilities.
`~/.agents/bin/skill-update` must resolve to
`~/dotfiles/skills/agents-bin/skill-update`.

Runtime adapters:

- Claude: `~/.claude/skills` is a real directory with one link per owned skill; Claude Code syncs claude.ai skills into its `synced/` there, which must never enter the canonical source (TASK-207).
- Pi: `~/.pi/agent/skills` is a directory symlink to the canonical source.
- OMP: `~/.omp/agent/skills` is a directory symlink to the canonical source.
- Antigravity: `~/.gemini/config/skills` is a directory symlink to the canonical source.
- Codex: `~/.codex/skills` remains a real native directory. `.system` is
  runtime-owned; each owned capability is linked beside it.

Adding or removing an owned capability is immediately visible through directory
links. Run `skill-update` after source additions/removals to reconcile Claude and Codex and
after installing a new runtime. The updater does not fetch external repositories
or copy capability content.

Third-party or experimental capability sources must remain explicitly separate.
Do not mix them into `skills/local/`, and do not install provider-specific
plugins merely to duplicate an owned `SKILL.md`.

The destructive historical linker regression is guarded by
`bin/skill-update-test`. Never replace a path that resolves inside
`skills/local`; never remove Codex `.system`.

## Where the skill set is mapped

`skills/local/README.md` is the domain map: every owned skill grouped by the kind
of work it owns, with its first registry sentence and the siblings it routes to.
It is rendered by `skill-map` from frontmatter and `ai-policy-lint` fails when it
drifts, so it is current by construction — unlike this file, which names a subset
in prose. Read the map for coverage; read this file for calibration.

## Capability ownership

- `product-intelligence` owns decision-first synthesis from an uncertain product
  or business idea into evidence-backed market, product/UX, and specification
  direction; it hands artifacts to existing specialist owners and stops before
  implementation without explicit approval.
- `native-first` owns platform-before-dependency decisions and smallest useful
  validation commands.
- `development-spec-suite`, `prd-taskbreaker`, `openapi-spec`, and
  `mermaid-diagram` own specification artifacts at their declared boundaries.
- `full-stack-development` owns multi-layer implementation orchestration,
  cross-layer contract alignment, approval gates, and end-to-end evidence. It
  does not implement specialist domains itself.
- `testing-engineering` owns automated behavioral test strategy and changed-
  contract regression evidence; `ui-validation` retains browser-visible proof
  and `web-perf` retains performance diagnosis.
- `postgres-drizzle` owns plain PostgreSQL and Drizzle schema, query, migration,
  transaction, concurrency, and tenant-boundary engineering. `supabase-stack`
  retains Supabase-managed Auth, Storage, Realtime (Broadcast & Postgres Changes),
  RLS + pgTAP verification, Edge Functions, Vectors (`pgvector` + hybrid search),
  Queues (`pgmq`), Cron (`pg_cron` + `pg_net` + Vault), declarative schemas, and
  Supabase Postgres performance/advisor checks.
- `application-security` owns cross-stack application threat modeling, trust
  boundaries, authorization, validation, SSRF, injection, secrets, supply-chain
  review, and security verification. Narrow platform and product security skills
  retain their own implementation details.
- `nextjs-development` owns retrieval-first Next.js App Router architecture and
  implementation; it does not own visual design, test strategy, AppSec,
  observability design, or deployment infrastructure.
- `observability-engineering` owns cross-service logs, metrics, traces,
  correlation, SLI/SLO/error-budget design, alerting, telemetry privacy, and
  bounded smoke proof.
- `github-actions` owns GitHub Actions workflow architecture, permissions,
  untrusted-input boundaries, reuse, caching, artifacts, OIDC, release gates,
  and hosted-run evidence.
- `admin-product-ux` (workflows, progressive onboarding, AI/agentic HITL),
  `admin-dashboard` (operator IA, charts, `@media print` commercial documents),
  `design-taste` (public visual direction, OKLCH/HSL color scales, multi-brand
  skinning, explanatory SVG craft, niche patterns), `storefront-ux` (commerce
  journeys, COD RTS-reduction, WhatsApp handoff, AI shopping advisor states),
  `shadcn-ui`, and `ui-validation` own distinct product, visual, component, and
  browser-validation responsibilities.
- `lean-code-review` owns evidence-backed simplification review.
- `codebase-navigation` owns search-first call/dependency tracing with optional
  code-only Graphify extraction; it does not replace source verification.
- `black-magic` owns shipped-artifact and runtime reverse engineering (`morluto/rea`
  / `rea-agents` across native binaries, Electron/JS bundles, web/browser
  captures, `.har`/`.saz`/`.qlog`, Android `.apk`s, `.sqlite` snapshots, `.wasm`,
  EVM bytecode, and firmware), synchronized via `bin/rea-skill-sync` and routing
  extracted `Evidence` into `openapi-spec`, `postgres-drizzle`, `design-taste`,
  `*-ads-signal-engine`, `application-security`, and `full-stack-development`.
- `writer` owns meaning-preserving writing and concise terminal dialogue,
  including Caveman-inspired replies without a fixed word quota.
- `cross-cli` owns handing one lane (research, review, second opinion, bulk
  drafting) to another installed AI CLI through `ai-ask`, read-only by default;
  lanes are never locked to a CLI and OMP stays upstream-native.
- Stack- and domain-specific skills own Cloudflare, Astro, storefront, Stripe,
  Supabase, advertising, logistics, and related implementation methodology.

Do not add generic role-named skills when these owners already cover the work.
A new capability needs a real reusable methodology gap, a clear trigger, one
owner domain, explicit non-goals, and deterministic verification.

## Calibration

- Do not explain beginner web or marketing concepts unless needed.
- For strategy, lead with the largest material bottleneck.
- For technical work, provide concrete architecture, paths, command flow, risks,
  and observed verification.
- For business ideas, evaluate market, margin, compliance, distribution,
  tracking, and execution capacity.
