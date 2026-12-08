---
name: jasawebsite-project
description: "JASAWEBSITE.co — Digital Brochure/Living Folio Next.js 16 SSG, no DB, WhatsApp funnel; repo ongkipro/jasawebsite, deploy Vercel→jasawebsite.co"
metadata: 
  node_type: memory
  type: project
  originSessionId: beb8a6e4-002a-4423-856e-7313cfb65bd0
---

**JASAWEBSITE.co — "Ong-OS Web Development Services"** — ~/Projects/jasawebsite; **GitHub `ongkipro/jasawebsite` (PRIVATE)**. Deploy Vercel → `jasawebsite.co` (terakhir ter-verify `dpl_6A6vvyS2rm3PpPuyeQZSoGb4aeZg`).

**REWRITE 2026-09** (commit `31aff6a`): stack lama Astro 5 + Cloudflare + D1/Postgres portal **sudah tidak ada**. Sekarang **Next.js 16 App Router + TS + Tailwind v4 + Motion**, full SSG (`generateStaticParams`), **no DB, no auth** — data typed JSON di `src/data/`, semua CTA → WhatsApp `6282136093430` via `src/lib/whatsapp.ts` (voucher tear-off). Konsep: tactile digital brochure / living folio, tiap sheet = route kanonik `/folio/[slug]`. Bahasa Indonesia.

**Kontrak repo (baca ini, bukan memory):** `STATUS.md` (handoff terkini), `TASKS.md`, `RELEASE.md`, `DECISIONS.md`, `ARCHITECTURE.md`, `.delivery/`. Invariants di `AGENTS.md`: semantic HTML di RSC, GPU-only motion + `prefers-reduced-motion`, Lighthouse 100, JSON-LD lengkap.

**Test:** `npm test` = `scripts/verify-build.js` + `verify-development-map.py`; `npm run test:ui` = `scripts/verify-ui.js`. AGENTS.md punya blok "NOT the Next.js you know" — baca `node_modules/next/dist/docs/` sebelum coding (Next 16 breaking changes).

**Brand (merged from the former brand note):** JASAWEBSITE.co is the owner's web agency under the studio/parent brand **VOLUM**. Positioning: *"Website cantik yang menjual"* (international-studio visual craft plus conversion/ROI focus). Market: Indonesia first, Malaysia cross-border; professional, easy Indonesian with technical terms kept in English (campaign, ads, landing page, funnel, ROAS, lead); IDR/MYR; WhatsApp-first lead generation. Seven services: online store website, Shopify development (flagship), company profile, sales website, custom web, Meta Ads, Google Ads. Real portfolio: PetCue.co (see [[sf-theme-shopify-store]], [[petcue-dawn-rebuild]]). The earlier Cloudflare + Astro + D1 stack decision and its PRD are superseded by the rewrite above.
