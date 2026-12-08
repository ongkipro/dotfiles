---
name: ongki-pro-site
description: ongki.pro portfolio: Astro + GSAP ScrollTrigger scroll-story with a time-of-day (WIB) phase palette; deployed on Vercel from `main`.
metadata: 
  node_type: memory
  type: project
  originSessionId: ec759fe5-aa4a-472c-80c3-485d3027656e
---

> Historical reference: dated operational claims below have not been re-certified.
> Verify the owning repository/runtime before relying on deployment, catalog,
> integration, or installed-tool state. Retain dates as provenance; reusable
> instructions come from the active skills and repository contracts.

Personal portfolio site **ongki.pro** ("Digital Growth Systems Builder" — funnel/conversion architecture, paid media, Shopify, analytics, AI workflows). Repo github.com/ongkipro/ongki.pro.

**REBUILT 2026-06-30** as a one-screen premium site, replacing the original multi-page React SPA. Stack: Astro 5 + Tailwind v4 + GSAP + Three.js + TypeScript; fonts self-hosted via fontsource (Space Grotesk display / Inter body / JetBrains Mono labels); icons @lucide/astro; cn() in src/lib/utils.ts. One accent #5d7bff (electric blue-violet). Files: src/pages/index.astro (boot orchestration), components/{Hero,LoadingScreen,ThreeCore.ts,ContactReveal,SystemTags}, styles/global.css (@utility glass/hairline, bg layers). ThreeCore = abstract Digital Core (orb + fresnel rim shader + fog + rings + nodes + particles), tiered desktop/tablet/mobile, RAF paused on tab hidden, rebuilds on breakpoint cross. Hidden email get@ongki.pro assembled in JS after 2s hold-to-verify (never in static HTML) + copy. Loading = staged GSAP boot counter. Build/verify clean across viewports.

Repository location follows [[folder-convention-dev]].

**REDESIGN 2026-07-04 (merged to `main`):** Full **scroll-story** one-pager (Astro + GSAP ScrollTrigger): 01 Hero → 02 The System (6 caps) → 03 Compounding (principles) → 04 Proof (real work w/ factual metrics: 125 products/251 pages/16 modules etc.) → 05 Contact (reused hold-to-reveal email). Signature = **"System Blueprint"** SVG (hub-and-spoke SITE/SHOP/SEO/ADS→GROWTH→AUTO/AGENT, DrawSVG self-draw) — replaced the Three.js Digital Core (removed; old components Hero/SystemTags/LoadingScreen/ThreeCore still in repo, unused). Display font = **Bricolage Grotesque** (ties to Kamus). **Time-of-day WIB palette**: 8 phases (dini/subuh/pagi/siang/senja/petang/malam via `html[data-phase]` overriding Tailwind v4 `--color-accent`/`--glow` CSS vars → whole UI re-tints; `@property` smooth transition; auto re-check every 5min; `?phase=` override for preview). **Celestial boot loader** (sun/moon positioned at real WIB time on a sky arc + tech boot counter). **Constellation** canvas bg (drift+twinkle+mouse-parallax, phase-tinted, fills empty space). Custom cursor (dot+ring, desktop). GitHub link+logo (inline SVG mark) in header/contact/footer. SEO restored (JSON-LD Person+WebSite, meta). Content-guard removed. Responsive desktop/tablet/mobile. Dev: `npx astro dev` (localhost:4321). Redesign built on branch `redesign` then FF-merged to `main` + pushed (Vercel auto-deploy). Backup of OLD design at `~/Projects/(old) ongki.pro`.
