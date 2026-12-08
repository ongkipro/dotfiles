---
name: mystore10-furniture-shopify
description: My Store 10 (jwy0qz-ic) furniture Shopify store: listing decisions and the currency-switch gotcha; catalog state must be read from Shopify
metadata: 
  node_type: memory
  type: project
  originSessionId: 08b34e7f-f4f1-428f-ba4d-072e10c5af42
---

> Historical reference: verify the store before relying on any catalog state.

Shopify store **jwy0qz-ic.myshopify.com** ("My Store 10"): dropship furniture
catalog optimized in 2026-07 with the same listing workflow as
[[pixsgo-shopify-store]] and [[petcue-shopify-site]]. The working folder
(`~/Documents/Shopify/jwy0qz-ic - My Store 10/`, scripts plus
`.orig_descriptions.json` with the original supplier specs) is device-local and
may not exist on every device.

Decisions (2026-07-01): listing language is **English**; the `Ships From`
country option is removed entirely (keep the US variant, SKU kept intact
including its country suffix); no supplier brand in title or meta. The store has
no real brand name yet, so none is used in listings.

Gotchas:

- Switching the store currency **IDR → USD does not convert price numbers**:
  `price` and `compareAtPrice` both had to be bulk-converted afterwards.
- A first optimization pass overwrote the supplier specs in the descriptions;
  keep the originals before rewriting `descriptionHtml`.
- Imported junk "Accessories" variants produced absurd low prices; delete the
  variant and its option, not just the price.
- `Article` has no `seo` field: SEO goes through the `global.title_tag` /
  `global.description_tag` metafields (see `shopify-development` → `references/admin-graphql-catalog-cms-sync.md`).
