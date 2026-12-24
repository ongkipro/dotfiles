---
name: jasawebsite-project
description: "JASAWEBSITE.co — Digital Brochure/Living Folio Next.js 16 SSG, no DB, WhatsApp funnel; repo ongkipro/jasawebsite, deploy Vercel→jasawebsite.co"
metadata: 
  node_type: memory
  type: project
  originSessionId: beb8a6e4-002a-4423-856e-7313cfb65bd0
---

**JASAWEBSITE.co — "Ong-OS Web Development Services"** — ~/Projects/jasawebsite; **GitHub `ongkipro/jasawebsite` (PRIVATE)**. Deploy Vercel → `jasawebsite.co` (last verified `dpl_6A6vvyS2rm3PpPuyeQZSoGb4aeZg`).

**REWRITE 2026-09** (commit `31aff6a`): the old Astro 5 + Cloudflare + D1/Postgres portal stack **no longer exists**. Now **Next.js 16 App Router + TS + Tailwind v4 + Motion**, full SSG (`generateStaticParams`), **no DB, no auth** — typed JSON data in `src/data/`, all CTAs → WhatsApp `6282136093430` via `src/lib/whatsapp.ts` (voucher tear-off). Concept: tactile digital brochure / living folio, each sheet = canonical route `/folio/[slug]`. Language: Indonesian.

**Repo contract (read this, not memory):** `STATUS.md` (latest handoff), `TASKS.md`, `RELEASE.md`, `DECISIONS.md`, `ARCHITECTURE.md`, `.delivery/`. Invariants in `AGENTS.md`: semantic HTML in RSC, GPU-only motion + `prefers-reduced-motion`, Lighthouse 100, complete JSON-LD.

**Test:** `npm test` = `scripts/verify-build.js` + `verify-development-map.py`; `npm run test:ui` = `scripts/verify-ui.js`. AGENTS.md has a "NOT the Next.js you know" block — read `node_modules/next/dist/docs/` before coding (Next 16 breaking changes).

**Brand (merged from the former brand note):** JASAWEBSITE.co is the owner's web agency under the studio/parent brand **VOLUM**. Positioning: *"Website cantik yang menjual"* (international-studio visual craft plus conversion/ROI focus). Market: Indonesia first, Malaysia cross-border; professional, easy Indonesian with technical terms kept in English (campaign, ads, landing page, funnel, ROAS, lead); IDR/MYR; WhatsApp-first lead generation. Seven services: online store website, Shopify development (flagship), company profile, sales website, custom web, Meta Ads, Google Ads. Real portfolio: PetCue.co (see [[petcue-shopify-site]], [[petcue-dawn-rebuild]]). The earlier Cloudflare + Astro + D1 stack decision and its PRD are superseded by the rewrite above.
