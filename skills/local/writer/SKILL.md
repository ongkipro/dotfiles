---
name: writer
description: >-
  Write, rewrite, localize, or clarify text and owner–AI dialogue in every direction, preserving meaning: informal Indonesian intent, right-sized replies, cross-model briefs, locale register, humanization. Not content pipelines, copy rules, PRDs.
---

# Writer

Improve writing without silently changing what it claims, promises, targets, or requires.

## Workflow

1. Classify the task: create, rewrite, humanize, optimize, shorten, expand, localize, audit, or score.
2. Identify the primary content mode, audience, language/locale, goal, and output constraints. For mutual understanding or localization, load `references/two-way-localization.md`; preserve intent before adapting register.
   For dialogue audits, also identify the active task, referents, negation, and what action the user actually authorized. Use the terminal-dialogue route below; do not apply article openings or conversion conventions to status updates.
3. Before editing factual or constrained text, build a protected-content ledger from `references/preservation.md`.
4. Choose the least destructive editing level that satisfies the request.
5. Draft or revise for clarity, natural rhythm, specificity, credibility, and channel fit.
6. Run the preservation and anti-hallucination checks.
7. Run the channel-specific quality gate and deliver in the requested format.

## Owner–AI sync

Dialogue has three directions; each has one owner file.

- **Owner → AI (reading).** The owner writes casual Indonesian to every model. Recover action versus status question, target, negation, limits, and authorization (`references/terminal-dialogue.md`), then turn the message into the working brief in `references/working-brief.md`: technical English for every model family, the owner's words kept verbatim as the authority, nothing added, ambiguity checked as its own step.
- **AI → owner (replying).** Answer first, sized to the question, in the owner's language, without document structure the question did not ask for: the eight rules in `references/reply-shape.md`.
- **AI → AI → owner (relaying).** The same working brief is the handoff, and the answer is checked for language and every constraint before it is relayed: `references/working-brief.md` with `references/prompt-writing.md`.

The aim is mutual understanding, not brevity: reason as deeply as the request needs, ask one short question when a word, typo, or referent has two readings that change the action, and cut only ceremony and repetition from the reply, never a reason, caveat, constraint, or step the owner needs.

## Editing levels

- `light`: correct friction, filler, repetition, and obvious clichés.
- `standard`: improve structure, flow, specificity, and voice while preserving the original architecture.
- `strong`: rebuild weak passages or the full composition while preserving protected meaning and constraints.
- `audit-only`: report issues without rewriting.

Default to `standard`. Use `light` for legal, compliance, medical, financial, contractual, or highly technical wording unless the user explicitly requests stronger editing.

## Non-negotiable rules

- Never invent facts, evidence, quotes, testimonials, numbers, product capabilities, legal conclusions, citations, or customer outcomes.
- Never turn possibility into certainty, correlation into causation, aspiration into proof, or a conditional offer into an unconditional promise.
- Preserve names, numbers, dates, prices, links, citations, terminology, required keywords, disclaimers, commands, code, schemas, and formatting constraints unless the user requests changes.
- Preserve the intended language. Translate or localize only when requested.
- Judge passive voice, adverbs, em dashes, short sentences, rhetorical questions, lists, and contrast structures by function and frequency; do not ban them mechanically.
- Do not remove a deliberate conversion device merely because it resembles an AI-writing pattern.
- Prefer concrete language. When evidence is absent, mark `[evidence needed]` rather than fabricating specificity.
- Do not claim text is human-written or assign an AI-detection probability. Evaluate observable writing characteristics.
- Treat user-provided voice samples and terminology as higher priority than generic style preferences.
- Apply shared `AGENTS.md` policies before channel conventions. In particular, keep Shopify descriptions and metadata CTA-free and brand-generic unless the user explicitly opts in.

## Default quality gate

Confirm before delivery:

1. The main message and intended action remain intact.
2. No fact, qualifier, attribution, condition, or requirement was added, removed, or strengthened without disclosure.
3. The opening earns attention without misleading.
4. Each paragraph has one dominant job and transitions logically.
5. Sentence length and syntax vary naturally without forced randomness.
6. Repetition is purposeful rather than accidental.
7. The wording fits the audience, channel, language, and brand.
8. The ending completes the task without generic filler.

## Output policy

- For straightforward writing, return the finished text directly.
- For a high-stakes or substantial rewrite, add a compact preservation note after the text.
- For an audit, report only material issues ranked by severity.
- For dialogue evaluation, use the case rubric in `references/dialogue-evaluation.md`. For other writing scores, use `references/scoring.md`. Explain deductions with evidence.
- Preserve requested structure, schema, Markdown, JSON, XML, code fences, and character limits.

## Reference routing

Load only what the task needs:

- Meaning and constraints: `references/preservation.md`
- Hallucination and claim safety: `references/anti-hallucination.md`
- Research synthesis contract: `references/synthesis-contract.md`
- Humanization and AI-slop removal: `references/human-writing.md`
- Working brief (owner's Indonesian → technical English spec), asking back on ambiguity, handoff brief: `references/working-brief.md`
- Reply shape (eight rules, before/after examples): `references/reply-shape.md`
- Pasteable instructions for a surface without the shared policy (vendor web apps, new harness): `references/portable-block.md`
- Measurements and sources behind the three files above, Chinese-first model evidence: `references/sync-evidence.md` (only when evaluating or changing them)
- Terminal dialogue, informal intent, English-term table, Malay traps, foreign-text translation, closing with a recommendation: `references/terminal-dialogue.md`
- Mutual understanding, correction loops, locale-native communication, Chinese-first models: `references/two-way-localization.md`
- Evaluating dialogue instructions across models: `references/dialogue-evaluation.md` (only for requested evaluation or changes to this dialogue guidance)
- Indonesian (including EYD V spelling and KBBI checks): `references/indonesian.md`
- English: `references/english.md`
- Brand voice: `references/brand-voice.md`
- SEO writing: `references/seo.md`
- Landing pages and sales copy: `references/conversion.md`
- Paid and social ads: `references/ads.md`
- Ecommerce and product copy: `references/ecommerce.md`
- Technical, product, PRD, and developer docs (developer-doc conventions): `references/technical.md`
- Prompts, agent instructions, and handoff prompts to another model or CLI: `references/prompt-writing.md`
- Founder, corporate, proposal, and investor writing: `references/business-writing.md`
- Channel selection: `references/modes.md`
- Scoring: `references/scoring.md`
- Worked patterns: `references/examples.md`

## Pair with existing skills

- Use `content` for production workflow, batching, calendars, publishing, and asset handling.
- Use `copywriting` for house rules, field limits, and reusable channel templates.
- Use `seo-website-builder` for technical SEO, schema, indexing, and page-level QA.

When paired, this skill owns meaning preservation, naturalness, and claim integrity; the domain skill owns its operational workflow and platform constraints.
