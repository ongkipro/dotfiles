---
name: dealerhinoofficial
description: "dealerhinoofficial.com — Hino truck dealer lead-generation site (Astro 6 + Tailwind v4 on Cloudflare Workers static assets); deploy command, GTM via .env, location-data rules; state lives in the repository STATUS.md"
metadata:
  node_type: memory
  type: project
  originSessionId: b2b8b89e-12ab-4e85-84d7-540cff991ea9
  modified: 2026-12-09
---

Hino truck dealer lead-generation site for the Indonesian market (East Java dealer, sales contact Elgin Marchlouis).

- Canonical repository: `ongkipro/dealerhinoofficial` (private); usual checkout `~/Projects/dealerhinoofficial`. Verify the checkout on the active device and inspect its remote tracking before work.
- Workflow state: the repository's `STATUS.md` is the only state authority (`AGENTS.md`); `SESSION_HANDOVER.md` is an old handover from another machine. Do not copy changing status into memory.
- **Stack:** Astro `^6.4` + Tailwind CSS v4 (`@tailwindcss/vite`), static output. Tailwind v4 needs `@config "../../tailwind.config.mjs";` in `global.css`.
- **Hosting:** Cloudflare Workers static assets (`wrangler.toml` → `[assets] directory = "./dist"`). Domain `dealerhinoofficial.com` (www → apex).
- **Deploy:** `npm run cf:deploy` (build, then `wrangler deploy`). Pushing `main` to GitHub does not deploy. After a deploy the apex edge cache can serve the old version for a few minutes; verify through the workers.dev host with a cache-busting query.
- **GTM:** the container id is injected in `BaseLayout.astro`, gated on `import.meta.env.PUBLIC_GTM_ID`. The gitignored `.env` must carry `PUBLIC_GTM_ID` and `SITE_URL=https://dealerhinoofficial.com`, otherwise GTM is missing from the build (`.env.example` lists the names). GTM lazy-loads on interaction and tracks CTA clicks (call, WhatsApp, email) to the dataLayer.
- **Location data:** `src/data/location-pages.ts` generates only cities with a real dealer (`generatedFromDealers`); the `surabaya`/`sidoarjo` entries in `rawLocationPages` are dead data (served by the `kletek-sidoarjo` branch). Old city aliases and redirects: `src/data/slug-aliases.ts` + `public/_redirects`. The sitemap (`src/pages/sitemap.xml.ts`) excludes redirect sources and the 404 page.

Repository conventions that apply here: [[folder-convention-dev]]. Distinct from [[dealertrukhino]].
