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
