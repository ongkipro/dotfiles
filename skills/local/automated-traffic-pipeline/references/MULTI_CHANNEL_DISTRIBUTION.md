# Multi-Channel Distribution Flywheel Architecture

Publishing a page on your site is only step 1. An automated traffic flywheel distributes visual assets and content snippets across high-domain-authority platforms (**Pinterest, Medium, Dev.to, LinkedIn, RSS feeds**).

---

## 1. Distribution Flywheel Architecture

```text
NEW CONTENT PUBLISHED
          │
          ├──► 1. Auto-Generate Pinterest Pin (2:3 Vertical 1000x1500px)
          │
          ├──► 2. Publish to Pinterest Board API
          │
          ├──► 3. Generate RSS / Atom Feed Item
          │
          └──► 4. Syndication to Medium / Dev.to with Canonical Link
```

---

## 2. Automated Pin Asset Metadata Generator (`pinGenerator.ts`)

```typescript
interface PinMetadataInput {
  title: string;
  description: string;
  altText?: string;
  targetUrl: string;
  imageUrl: string;
  boardId: string;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 3)).trimEnd()}...`;
}

export function generatePinterestMetadata({
  title,
  description,
  altText,
  targetUrl,
  imageUrl,
  boardId
}: PinMetadataInput) {
  // Pinterest API v5 POST /v5/pins bounds: title <= 100, description <= 800
  // (house readability target <= 500), alt_text <= 500, link <= 2,048.
  // Carry targetUrl in `link` only — do not duplicate it inside `description`.
  if (targetUrl.length > 2048) {
    throw new Error("Pinterest link exceeds 2,048-character API v5 limit");
  }

  const pinTitle = truncateText(title, 100);
  const pinDesc = truncateText(description, 500); // API v5 hard cap is 800
  const pinAlt = altText ? truncateText(altText, 500) : undefined;

  return {
    board_id: boardId,
    title: pinTitle,
    description: pinDesc,
    ...(pinAlt ? { alt_text: pinAlt } : {}),
    link: targetUrl,
    media_source: {
      source_type: "image_url",
      url: imageUrl
    }
  };
}
```

---

## 3. Canonical Syndication Rules (Medium / Dev.to)

When auto-syndicating blog articles to external platforms, set the platform's canonical field (e.g. Dev.to `canonical_url`, Medium import) to the original URL where offered — but do not rely on it for Google. Google states: "The canonical link element is not recommended for those who want to avoid duplication by syndication partners, because the pages are often very different. The most effective solution is for partners to block indexing of your content." ([Fix canonicalization issues](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting), accessed 2026-10-02.) Duplicate content is not a penalty; the risk is the syndicated copy being chosen to rank instead of yours. Prefer partners that apply `noindex`, syndicate excerpts with a link back, or publish on your own domain first and syndicate later.
