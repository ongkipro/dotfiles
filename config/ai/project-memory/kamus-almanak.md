---
name: kamus-almanak
description: "Kamus = almanak/memori kedua Ongki di kamus.ongki.pro (repo ongkipro/kamus) — markdown di-render jadi dashboard Astro, punya kontrak AGENTS.md"
metadata: 
  node_type: memory
  type: project
  originSessionId: 175472a6-0990-4f5a-a737-847321f1963f
---

**Kamus** (`ongkipro/kamus`, private → `kamus.ongki.pro`, anonymous HTTP 401) is Ongki's **second memory system**, separate from this CLI memory. Markdown files at the repo root are rendered into an Astro dashboard (`~/Projects/kamus`).

Folder = collection: `journal/` (per day, `YYYY-MM-DD.md`), `tasks/`, `projects/`, `memory/`, `skills/`, `sessions/`, `summaries/`.

**Why:** when updating Ongki's memory, this is often the place he means — not just `~/.claude/…/memory` or `~/.config/ai/memory`. All three can desync (kamus was once 6 days behind the TokoΦ rebrand).

**How to apply:**
- **Read `AGENTS.md` in the repo first.** Frontmatter is enforced by zod in `src/content.config.ts` — wrong format = **build fails**. Run `pnpm build` before commit.
- One fact / one day / one task = **one file**. Bahasa Indonesia.
- Push triggers a deploy (`.github/workflows/deploy.yml`). `AGENTS.md` says don't push automatically unless asked.
- Commit **without** the `Co-Authored-By` trailer. The rule is written down in that repo (`memory/no-ai-commit-trailer.md`) but its scope is **every repository the user owns**, not Kamus alone — it now also lives in `AGENTS.md`, which every CLI loads on every request. Filing it here as a Kamus note is what once caused it to be honoured in Kamus and missed in dotfiles.
- **Cross-collection wikilinks `[[x]]` and skill snapshot integrity** are enforced by `pnpm lint:links`: resolved by `src/lib/links.mjs` (memory→/kamus/, project→/projects/, journal→/journal/, skill→/skills/, task→/tasks#id; sessions/summaries are deliberately not targets). The same gate rejects duplicate skill names, filename/frontmatter mismatches, and drift between `skills/*.md` and `memory/local-skills-registry.md`.
- **TRAP when renaming a project:** `projects:` in journal/sessions/summaries frontmatter and `project:` in tasks are **index keys**, not free text. `src/pages/projects/[id].astro` filters `data.projects.includes(name)` — an exact match to the `name:` field in `projects/*.md`. Renaming without first changing that frontmatter = orphaned history that vanishes with no error — but this is now **machine-guarded**: `scripts/lint-links.mjs` (`pnpm lint:links`) fails `astro build` when a wikilink dangles or a project name doesn't match.
- **Security:** `pnpm lint:secrets` blocks common plaintext credential patterns in tracked content, but it does not replace GitHub secret scanning or history review. Any credential removed from current content still requires rotation because Git history retains the old value.
- **Validation gates:** auth middleware regression tests, safe search DOM rendering, link/secret/skill-integrity guards, and `astro build` run in deploy validation. All external workflow actions must use verified releases pinned to immutable SHAs. Weekly summary requires `ANTHROPIC_API_KEY` configured as a GitHub repository secret; never put its value in memory or chat.

**Site design and hosting (merged from the former project note):**
- Model: the Git repository is the source of truth and the web is a reading glass. Astro Content Collections with zod schemas, pnpm, static `dist/` on Cloudflare Pages (**Direct Upload** project type, deployed by the GitHub Actions workflow, not native Git integration).
- The site is `noindex, nofollow` behind a server-side code gate in `functions/_middleware.js` (Pages Function): it checks the `SITE_CODE` env before serving HTML, sets an HMAC cookie, and fails closed; a KV binding (`RL` in `wrangler.toml`) rate-limits login attempts. `SITE_CODE`/`SITE_SECRET` live in Cloudflare env, never in the repo. Gate tests: `test/middleware.test.mjs`.
- **Changing a Pages secret needs a redeploy** to take effect; `secret put` alone is not enough.
- "Almanak" design: Bricolage Grotesque display, Inter body, JetBrains Mono metadata; cobalt accent; vermilion = urgent, green = done, gold = streak; signature masthead (large date, day-of-year, streak dots). Task ordering comes from the urgency score in `src/lib/urgency.ts`.
- If `pnpm build` trips pnpm's pre-run dependency check, `pnpm-workspace.yaml` already allow-lists the build scripts (esbuild, sharp, workerd); `./node_modules/.bin/astro build` runs Astro alone but skips the lint gates.

When logging work, write that day's journal here. Related: [[tokophi]].
