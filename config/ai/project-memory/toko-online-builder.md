---
name: toko-online-builder
description: "Plan to build an online-store template sold as a service (1 client = 1 store = 1 admin), stack Astro + CF Pages (storefront) + Next.js + Vercel (admin) + Supabase. Initial discussion 2026-06-28. Spec repo toko-online-builder, code repo toko-online-builder-app; build state lives in those repos."
metadata: 
  node_type: memory
  type: project
  originSessionId: af118496-2521-425e-a47b-d86f78516085
---

# Toko Online Builder — Template Service

Build an online-store template to sell to clients as a service. Not a public SaaS — 1 client = 1 separate deploy.

## Concept

- **Model**: Template → fork → redeploy per client (different env vars)
- **Client**: Fills in their own content (products, banners, blog) via the admin panel
- **Developer (irwan)**: Onboards a new client in ~30 minutes once the template is done
- **Visual target**: On par with premium Shopify themes

## Final Stack

```
Storefront  → Astro + Cloudflare Pages
Admin panel → Next.js + Vercel
Database    → Supabase (separate project per client)
Storage     → Supabase Storage (product photos, banners, logo)
Auth        → Supabase Auth (1 user = the client)
Payment     → Phase 1: manual transfer | Phase 2: Midtrans webhook
```

## Domain Setup per Client

```
client.com        → Astro storefront (CF Pages)
admin.client.com  → Next.js admin panel (Vercel)
```

## What Clients Can Change Themselves

- Homepage banner (image upload)
- Logo + store name
- Products: photos, price, description, stock, category
- Blog/articles (rich text editor)
- Theme color (color picker)
- Contact info, social media, bank account number

## Supabase Schema (core)

```
store_config   → nama, logo, warna, kontak, sosmed, rekening bank
products       → nama, deskripsi, harga, stok, foto[], kategori, aktif
categories     → nama, slug
orders         → nama, hp, alamat, items[], total, status, bukti_tf
blog_posts     → judul, slug, konten, thumbnail, published_at
```

## Costs

| Service | Status |
|---|---|
| Vercel | Free (hobby plan) |
| Cloudflare Pages | Free |
| Supabase | Free for up to 2 projects; 3rd project onward $25/mo or Pro $25/mo flat (unlimited) |
| VPS | **Not needed** |

**Clients 1 & 2 = 100% free.** A VPS only becomes relevant with many clients → self-hosting Supabase on a $20/mo VPS is cheaper.

## UI/Look

Target: on par with premium Shopify themes (Dawn, Prestige).
UI stack: Astro + Tailwind CSS + custom components.

Key components:
- Hero banner slider (Swiper.js / Embla)
- Product grid + filter
- Cart drawer (Alpine.js / Svelte island)
- Sticky header + mobile nav
- Skeleton loading
- Product photo zoom

Advantages vs Shopify:
- No Shopify branding
- No per-transaction fee (Shopify 0.5–2%)
- Custom local checkout (bank transfer etc.)
- Full freedom to modify

## Payment Roadmap

**Phase 1**: Manual transfer → client orders → sees the bank account number → transfers → admin confirms in the panel → status "paid"

**Phase 2**: Midtrans → add an API route in Next.js → webhook updates the order automatically (no architecture change)

## New Client Onboarding Flow

```
1. Fork repo storefront + admin
2. Create a new Supabase project → copy URL + keys
3. Set env vars → push → auto deploy
4. Point the client domain → CF Pages + Vercel
5. Client logs in to admin, fills in their own content
```

## Documentation (2026-06-29)

The full specification is written in `~/Documents/Development/toko-online-builder` (git, 22 MD files):
PRD, persona, mvp-scope, roadmap, architecture (+monorepo template update strategy), tech-stack,
security, full DB schema (SQL+RLS+atomic stock RPC), diagram (ERD/use-case/sequence/C4 mermaid),
api-spec, commerce-ID (payment+shipping cost), storefront/admin spec, onboarding playbook, pricing-cost,
improvements-recommendations, ADR-001/002/003. Start reading from `docs/product/prd.md`.
Key decisions: physical isolation (1 Supabase project/client), monorepo Turborepo + redeploy matrix,
phased payments (manual/QRIS/COD/WA first → Midtrans/Xendit in Phase 2), money stored as integer Rupiah.

## Repositories

Two separate repositories: specs = `toko-online-builder` (docs and Supabase SQL migrations under `supabase/`), code = `~/Projects/toko-online-builder` → GitHub `ongkipro/toko-online-builder-app` (private). Neither is necessarily cloned on every device; check disk first.
Code layout: Turborepo + pnpm — `apps/storefront` (Astro), `apps/admin` (Next.js App Router), `packages/db` (types, Zod, Supabase client, queries; falls back to demo data when env is empty), `packages/ui`, `packages/config`. Storefront `/api/order` calls the `create_order` RPC.
Working agreement recorded 2026-06-29: the owner supplies HTML and it is converted into components that consume the `db` package. Build state, remaining work, and UI decisions belong in the code repository, not here.

**Why:** This is a service plan that can generate recurring revenue per client without server cost. Prioritize it after the active projects are finished.
