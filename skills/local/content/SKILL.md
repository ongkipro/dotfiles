---
name: content
description: >-
  Multi-asset content pipeline: articles, listings, social posts, landing copy — templates, voice, batching/calendar, image+alt, cross-posting. Not the copy-rules source (copywriting) or a single asset. Triggers: bikin konten, tulis artikel.
---

# Content Production

Repeatable content workflow that produces clean, on-brand, SEO-ready copy at
scale. Pairs with `copywriting` (rules + templates) and
`seo-website-builder` (domain-specific QA).

## When to use

- User asks for a blog article, listicle, comparison, review, how-to, or guide.
- User wants a batch of social posts (FB / IG / Threads / Pinterest / TikTok).
- User wants landing page copy (hero, sub, sections, FAQ, CTA band).
- User wants a content calendar or wants to plan a content sprint.
- User wants to refactor existing content (rewrite for voice, freshness, SEO).
- Mixed-language content (ID/EN) — confirm language per channel first.

## Workflow (canonical order)

1. **Scope** — confirm:
   - Channel (blog / product / social / landing / email).
   - Language and target market (US/EN, ID/EN, DE/DE, etc.).
   - Brand policy: generic or branded (default = generic per `copywriting` hard rule #1).
   - Voice register (warm/playful, premium/minimalist, technical/precise) — pull
     from `~/.config/ai/memory/identity.md` + `business.md`.
   - Volume and deadline.
2. **Research** — for any factual claim:
   - Official docs first, then trusted secondary.
   - For SEO-driven pieces: use `seo-website-builder` for search intent/QA and
     the runtime's available web search/fetch tools for current source evidence.
     If a required capability is unavailable, state the gap; do not install a
     gateway or infer research results.
   - Do **not** invent specs, prices, dates, or product facts.
3. **Outline** — produce a numbered outline with:
   - Hook (1 sentence), H2s (3-6), key points per H2, internal link candidates,
     meta title/description, suggested image(s) and ALT.
   - For products: title candidates, handle, meta, tags, category, body sections.
4. **Protect** — for rewrites or constrained source material, use
   `writer/references/preservation.md` to ledger claims, qualifiers,
   keywords, citations, offers, and required formatting before editing.
5. **Draft** — write to a file (`~/Documents/work/content/<slug>.md`) so it can be reviewed
   in chunks. Apply hard rules from `copywriting` (no CTA, char limits, no
   third-party brand, fix typos, verifiable facts only).
6. **QA gates (Delivery verification)** before publish — run **all**:
   - **P0 Blockers (Immediate Reject):**
     - Any fabricated or unsourced numeric claim/stat (every material number must cite a real source).
     - Title bait-and-switch (H1 and body must fulfill the headline promise).
     - Broken links (4xx/5xx responses) or broken local/CDN image references.
     - Unapproved CTA in body or meta (unless explicitly a landing page or buy-box).
     - Third-party brand names present without user opt-in.
     - AI-assisted text not human-verified: every fact, number, title, meta description,
       structured-data value and ALT that a model wrote or touched is checked against
       a source before publish (Google: outputs "may contain inaccuracies"; the
       review applies to metadata too). Scaled pages with no added value are
       scaled-content abuse; do not batch-generate them.
   - **P1 Ship Blockers (Must fix before final publish):**
     - Intent invisible in first 5 seconds (missing Key Takeaways / TL;DR summary at the top).
     - H2 contract broken (subtopic promise not delivered in opening 100 words of the section).
     - Monotonous wall of text (missing TOC on >1500 words; missing comparison table/list for dense data).
     - Field and ALT limits exceeded (cross-channel table from `copywriting`).
     - Image ALT missing or using generic filler ("image of", "picture of").
     - H1/H2 hierarchy broken (more than one H1, or skipped heading levels).
   - **P2 Polish & Editorial Checks:**
     - Second-order AI slop (metronomic 3-clause rhythm, question-cadence H2s, hedge stacking `may/often/typically`).
     - Duplicate trailing `## Sources` block when citations are already inline (`writer/references/synthesis-contract.md`).
     - JSON-LD schema `wordCount` matches actual body word count within ±5%.
7. **Image pipeline** — for each visual:
   - Use a supplied asset or the runtime's available image-generation capability
     and its relevant instructions. If generation is unavailable, deliver the
     image brief and state that no asset was generated; do not install a provider.
   - Filename: `<handle-or-slug>-N.<ext>`. Write ALT text with `copywriting`'s canonical pattern and current limit.
   - If image is AI-generated: keep the original, store the public URL (R2/Cloudinary)
     before publishing. For ecommerce, Merchant Center requires IPTC
     `DigitalSourceType` `TrainedAlgorithmicMedia` metadata on AI images, and AI-made
     product titles/descriptions are declared separately as AI-generated.
8. **Publish** — apply per channel:
   - **Blog**: write Markdown/Astro/MDX; run `seo-website-builder` reference
     `PAGE_COMPLETENESS_FORMULA.md` before deploy.
   - **Product**: apply `copywriting`'s product rules; do not bypass the QA gates.
   - **Social**: use `copywriting` social templates; respect per-platform char
     limits and hashtag policy.
   - **Landing**: copy + design tokens + sections; respect the project's brand
     palette and motion system (GSAP if available).
9. **Log** — append a 1-line entry (date, slug, URL, channel) to the
   project's own content log or index in its repository. Publishing status
   belongs to the project, never to shared memory.

## Hard rules (apply to ALL channels unless the user explicitly overrides)

- **Copy rules come from `copywriting`** — its hard rules (brand policy, no CTA,
  verifiable facts, typos), field/ALT limits, and ALT patterns apply to every
  asset. Load them; do not restate or reinterpret them here.
- **One H1 per page**. No skipped heading levels.
- **Language consistency** — pick one primary language per piece; do not mix
  unless the user asks for code-switching. Indonesian pieces follow EYD V
  spelling via `writer/references/indonesian.md`.

## Batching patterns

### Article batch (5-10 pieces / sprint)
1. Pull topic list + target keywords from research.
2. Outline all pieces first; checkpoint with user.
3. Draft sequentially; write to files for review.
4. QA each piece individually.
5. Generate or select the planned visuals with available tools; batch only when supported.
6. Publish in publish order, log each.

### Social batch (per channel, weekly)
1. Pick themes for the week (3-5 topics).
2. Write 5-7 posts per topic across channels.
3. Adapt per platform (FB long-form, IG caption + hashtag, Threads short, etc.).
4. Schedule via the project's social tool (or note publish times).

### Product batch (large catalog)
No owned skill runs a Shopify catalog batch today (the `shopify-listing` skill was
deactivated 2026-08-10). Apply `copywriting`'s product rules per item, validate before
any write, and treat a bulk Shopify mutation as pilot-first and owner-approved.

Subagent dispatch for 50+ items:
1. Split into batches of 15-20.
2. Each subagent: read `copywriting`'s SKILL.md verbatim + the batch JSON
   (`{id, title, specs, category, price}`).
3. Each subagent writes a JSON array to a file (`out_N.json`).
4. Each subagent replies only with count + "valid JSON".
5. Main agent merges, validates (limits, brand leak, CTA, unique handles,
   allowed collection), and applies.

## Output shape (final hand-off)

```md
## Content Brief — <slug or topic>

- Channel: <blog|product|social|landing>
- Language: <locale>
- Voice: <1 line>
- Length target: <words / char count>
- Headline: <candidate>
- Meta: <metaTitle> | <metaDescription>
- Outline: <numbered>
- Visuals: <N images, brief each>
- Internal links: <list>
- CTA: <none | user-approved band at section X>
- QA: <passed | list of gates that flagged something>
- Log: <1 line for edit-log>
```

## Operational notes

- **Token discipline**: outline + structure first, draft in chunks, never dump
  a 5000-word essay into a single response.
- **Reuse**: prefer editing an existing draft over rewriting from scratch.
- **File path**: write drafts to `~/Documents/work/content/<slug>.md` for review; final
  location is project-specific (e.g. `src/content/blog/<slug>.md`).
- **Memory**: do not record published pieces or content status in
  `~/.config/ai/memory/`. Only a verified, reusable lesson (for example a
  platform limit that broke a publish) goes through `ai-learn capture`.

## Pair with

- `copywriting` — exact copy rules + headline/meta/body templates.
- `writer` — preservation, anti-hallucination, humanization, and scoring.
- `seo-website-builder` — technical SEO QA, sitemap, IndexNow, and `scripts/check-page.mjs` for the built page.
- `ai-traffic-os` — only when the piece targets answer engines (crawler policy, AI referral measurement).
- Available runtime image-generation and web search/fetch tools — for visual
  assets and current source evidence; unavailable tools remain an explicit gap.
- `prd-taskbreaker` — to break a content sprint into numbered tasks.
