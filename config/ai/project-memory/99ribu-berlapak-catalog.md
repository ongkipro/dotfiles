---
name: 99ribu-berlapak-catalog
description: Pointer to the two local Berlapak data vaults (/data/berlapak-data pure catalog with the berlapak-sync CLI, /data/99ribu-data curated 99ribu set) plus Berlapak Seller API notes; 99ribu no longer links to Berlapak (DEC-035)
metadata:
  node_type: memory
  type: project
---

# 99ribu.com — Berlapak data vault pointer

Counts, file lists and pricing schemes change with every curation run: read each vault's `README.md`, never a number from memory.

## Locations
- **Pure Berlapak vault**: `/data/berlapak-data/` (symlink `/data/projects/berlapak`) — the full Berlapak catalog with sellers, warehouses, category and Google Product Taxonomy mapping. It also owns the sync tooling: `bin/berlapak-sync` (`--check` dry-run, `--sync` incremental), `data-json/berlapak-link-map.json`, `catalog-md/LINK-MAP-REGISTRY.md`, and `changelog/` (`sync-history.md`, `latest-diff.json`).
- **99ribu curated vault**: `/data/99ribu-data/` (symlinks `/data/projects/99ribu` and `/data/99ribu-berlapak-data`) — the curated 99ribu product set, per-product and per-category Markdown, Google/Meta feed files and local `.webp` images. The earlier `<= Rp49.000` bundling scheme and its catalog files are kept under `_archive_old_bundling/`; the current scheme is described in the vault `README.md`.
- **Design system notes**: `~/Documents/work/notes/99ribu-design-system.md`. Category mapping copy: `~/Documents/work/research/99ribu-google-catalog-category-mapping.md`.

## Relation to the 99ribu repositories
`~/Projects/99ribu` `DECISIONS.md` `DEC-035` (2026-11-14): no Berlapak link. Products already imported from the Berlapak dataset stay published and are managed in Admin; new products enter by manual upload. The vaults are reference data, not a live sync source for the storefront.

## Berlapak Seller API notes
- Base URL: `https://app.berlapak.com/api/v1`
- Pagination on `/v1/seller/products` uses `skip` and `limit` (NOT `page`), plus optional `min_price` and `max_price` filtering on `sorting_price`.
- Products with variants omit top-level `reg_price`/`sale_price` in the list endpoint and instead expose `sorting_price` and `lowest_price_variant`; full variant arrays (`variants[]`) and warehouse details (`warehouse[]`, `distributor_address`) are returned by `GET /v1/seller/products/{slug}`.
