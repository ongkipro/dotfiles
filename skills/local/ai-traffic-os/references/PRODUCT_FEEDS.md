# Product Visibility in AI Shopping

Which product data reaches ChatGPT and Google's AI surfaces, and where it does not apply. Read 2026-12-30. Country lists change often: re-read the linked page before advising a client.

## What applies where

| Surface | Route in | Market limit in the vendor's page | Source |
| --- | --- | --- | --- |
| ChatGPT product discovery, any store | Feeds "and other available retail and public web sources": a crawlable product page needs no feed | Page states no market list | [OpenAI: submit product feeds](https://developers.openai.com/commerce/guides/submit-product-feeds) |
| ChatGPT feed, any platform | Business Hub: claim the business, verify identity, then manual upload, hosted HTTPS URL or SFTP | "The standard OpenAI-format upload currently targets the US"; other markets only after OpenAI confirms the integration | [OpenAI: feed schema](https://developers.openai.com/commerce/specs/file-upload/products) |
| ChatGPT through Shopify | Shopify Catalog, plus accepted Supplemental Terms and filled terms, privacy and refund policies | Store must sell to US customers; it may be based elsewhere | [Shopify: ChatGPT](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt) |
| Google AI responses | Merchant Center feeds "can help"; Business Profile for local products and services | Check Merchant Center's own country list | [Google AI guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) |
| Google Buy button (UCP checkout) | Merchant Center listing with `native_commerce` | US, Canada and Australia; rollout is gradual | [Merchant Center: UCP](https://support.google.com/merchants/answer/16837055) |

**A store that sells only in Indonesia** cannot use the ChatGPT feed, Shopify's ChatGPT channel or UCP checkout under these pages. Spend the effort on crawlable product pages, Product structured data that matches the page, and Merchant Center where available. Do not sell a feed project to that client.

Feeds make a product eligible. No vendor promises display or position.

## Before sending a feed

- ChatGPT requires ten fields per row: `item_id`, `title`, `description`, `url`, `brand`, `seller_name`, `image_url`, `availability`, `price`, `target_countries`. One row per purchasable variant; variants share `group_id` and set `listing_has_variations`.
- Keep `item_id` stable and never reuse it. An empty or unrecognized `availability` rejects the row: send `unknown` when stock is unknown, never a guess.
- Uploads are full snapshots, so a product missing from the file is missing from the feed.
- `is_eligible_search` defaults to true. Ads and checkout need separate flags and a separately enabled integration.
- Price, stock, variant and policy must be identical in the page, the JSON-LD and the feed. Generate all three from one source.

## Shopify defaults to check

For an eligible store, agentic checkout in ChatGPT is **on by default** (off on the Agentic plan, or when Catalog access or automatic enabling of new channels is off). Check Sales channels > Agentic and tell the owner what is active. Turning off Agentic checkout keeps products discoverable; turning off Catalog access removes them, and data may still be shared for up to 7 days. Orders show as "ChatGPT orders".

Claiming a business, accepting terms, uploading a feed and changing a channel are live account actions: each needs the owner's explicit authorization.

## Pair with

`shopify-development` (catalog data and policies), `storefront-development` (product page), `seo-website-builder` (Product structured data), [Agent access](AGENT_ACCESS.md) (checkout by an agent).
