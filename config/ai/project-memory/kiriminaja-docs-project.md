---
name: kiriminaja-docs-project
description: "~/Documents/kiriminaja (ongkipro/kiriminaja-documentation, PUBLIC) — reference docs for the KiriminAja shipping API (ID); sister repo mengantar; use the term \"capture\", not \"scrape\"; pixel-art SVG banner"
metadata: 
  node_type: memory
  type: project
  originSessionId: 794d2396-a1a0-4513-a72c-d3d6e3aa3c2c
---

Reference documentation repo for the **KiriminAja** shipping API (Indonesian courier aggregator).

- GitHub: `ongkipro/kiriminaja-documentation` (**PUBLIC**), local clone `~/Documents/kiriminaja`.
- Contents: 34 reference pages / 10 sections in `documents/`, `spec/openapi.yaml` (OpenAPI 3.1 placeholder), `examples/kiriminaja-client.ts` (server-only TS client), `scripts/smoke.sh`, mermaid arch/flow in the README.
- Parallel to the sister repo [[mengantar-documentation]] (same pattern & positioning).
- **Terminology**: since 2026-07-07 every "scrape/scraper/scraped" is reframed → "capture/captured" (README, AGENTS, SECURITY, CONTRIBUTING, CHANGELOG, 00-INDEX). The repo About no longer contains the word "scraped" either. Keep it consistent.
- Capture tooling is **not** shipped in the repo (there used to be broken `/tmp/*.cjs` commands + a macOS Chrome path — already removed; `documents/` = curated output).
- Banner: `assets/kiriminaja-banner.svg` = **pixel-art** (arcade title "KIRIMINAJA" in pixel-font + truck→package→pin + strip of 9 couriers), matching the arcade aesthetic of ongki.pro. Generated via a Python pixel-map script (render verified with google-chrome headless).
- API base URL: `tdev.kiriminaja.com` (sandbox); auth Bearer token; responses have a `status: true/false` field.
