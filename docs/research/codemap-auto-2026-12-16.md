# Codemap While Development Runs — 2026-12-16

TASK-244 and TASK-245, run `RUN-20261215T171928Z-c7ec123e`. Owner request
(2026-12-16, paraphrased): perfect `codemap` and make it switch on by itself
while development runs, as a table of contents of system, code, and
development; check comparable repositories on GitHub. This builds on
[system-map references](system-map-references-2026-10-25.md) (llms.txt, aider's
repo map, ARCHITECTURE.md, Backstage, Diátaxis, Repomix) and does not repeat it.
Two read-only subagents did the work: a researcher (external sources) and an
oracle (this repository). Nothing from another repository was installed or run.

## What CODEMAP.md is

It is the index of a repository: where each part of the system and the code
lives, with one line on what it is for and the rule that holds there. It does
not hold development state. The queue (`TASKS.md`), current state
(`STATUS.md`), decisions (`DECISIONS.md`), and run evidence (`.delivery/`) each
keep their own file, which `AGENTS.md` indexes; the map links them instead of
copying them, because a second copy drifts. In dotfiles the map also covers
the system (devices, runtimes, skills, memory), since dotfiles is that
system's configuration.

## Sources

Read 2026-12-16. Commit hashes were not captured for most clones; star counts
are third-party and unverified.

| Source | What was read |
|---|---|
| [JordanCoin/codemap](https://github.com/JordanCoin/codemap) | README and `docs/HOOKS.md` on `main` (release v4.9.0, 2026-11-15) |
| [Cognition Codemaps](https://docs.devin.ai/desktop/codemaps) | Product docs; [announcement](https://cognition.com/blog/codemaps) 2025-11-04 |
| [DeepWiki](https://docs.devin.ai/work-with-devin/deepwiki) | Search snippets only |
| [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) | `commands/update-codemaps.md` at `841beea4` |
| [Claude Code hooks](https://code.claude.com/docs/en/hooks) | SessionStart output, caps, failure behaviour |
| [agents.md](https://agents.md/) | The AGENTS.md convention |
| [Gloaguen et al. 2026](https://arxiv.org/abs/2602.11988) | Abstract only |
| [oraios/serena](https://github.com/oraios/serena) | Search snippets and a third-party token measurement |
| [atejena/repo-map](https://github.com/atejena/repo-map) | README |
| [forjd/minimap](https://github.com/forjd/minimap) | README, in part |

## Findings

- **Hook-driven injectors.** JordanCoin/codemap computes a map from imports
  and injects it from Claude Code and Codex hooks (session start, edits, prompt,
  compaction, subagent start), held under a 10,000-byte cap with a visible note
  when it drops detail; a daemon keeps it fast. Its docs list 4 to 8 KB at
  session start and 2,500 characters for a subagent.
- **Host limits.** A Claude Code SessionStart hook cannot block the session.
  A string over 10,000 characters is moved to a file and replaced by a
  2,000-character preview. A hook that times out loses its output, so a short
  explicit timeout matters.
- **Committed maps with a drift check.** repo-map keeps a generated file plus a
  hand-written notes block that survives regeneration, and `check` answers
  fresh, drifted (naming the changed files), or stale from Git. minimap writes
  a managed block into AGENTS.md and checks it in CI. Both match the split this
  repository already uses: rendered counts between markers, curated notes
  outside them.
- **LLM-authored maps.** everything-claude-code's `update-codemaps` asks a
  model to write `docs/CODEMAPS/*.md` with a freshness header and asks before
  overwriting a change above 30%; it runs only when invoked.
- **Hosted maps.** Cognition Codemaps and DeepWiki generate maps in a hosted
  product; no automatic refresh was confirmed.
- **Context cost.** Gloaguen et al. report that context files raise cost
  without a clear gain in task success (abstract). serena's tool schemas cost
  about 8,000 tokens per session by a third-party measurement.
- **AGENTS.md** has no repo-map guidance. It is the shared convention
  (agents.md names Codex, Amp, Jules, Cursor, and Factory; Aider and Gemini CLI
  can be configured to read it), so it carries a pointer, not the map.

## Decisions

| Item | Decision | Why |
|---|---|---|
| Inject a small brief at session start (Claude Code, Codex) and on resume | Adopt (TASK-245) | Official, non-blocking channel; counts and pointers well under the host cap |
| Drift since a base: entries to re-read, paths to add | Adapt | Already `--changed`; `--brief` summarises it in one line |
| Deterministic gate | Keep | `codemap --check` in CI and as a ledger check, not an agent's memory |
| Rendered counts only, curated notes outside the markers | Keep | Same split as repo-map and minimap |
| Daemon, import graph, blast radius | Reject | A different product; this map records intent and rules, not imports |
| LLM-written maps | Reject | Non-deterministic, unreviewed, needs Node |
| MCP code servers, hosted maps | Reject | Per-session schema cost, language servers, external service |
| Whole-map injection | Reject | The dotfiles map is about 65 KB; cost without measured gain |

## Defects found in this repository (fixed in TASK-244)

- A project's inventory counted every file Git can see, so a new ledger run
  under `.delivery/` made a current map stale.
- Inside a Git repository without a map, `codemap` fell back to the dotfiles
  map, so an automated check could pass on the wrong repository.
- A link in a fenced example was reported broken, and `../x` from the root
  counted as linking `x`.
- `--find` listed and rendered the whole tree before ranking.
- `--changed` asked to re-read the `.delivery/` entry after every run and listed
  one change under two entries.
- The project template covered top-level paths only, so modules under `src/`,
  `apps/`, or `packages/` were never asked for.
- This map told agents to `git add` a new file so it counted; members are the
  Git-visible files of the worktree, so staging is not needed.

## Reach per runtime

Wired by TASK-245. Claude Code and Codex: `session-restore` on compact and
resume prints `resume-brief`, which now carries the map's check status and what
the work since HEAD asks of it; the new `codemap-brief` hook prints the full
brief on startup and clear. Pi: the tracked `codemap-brief.ts` extension adds
the brief as a prompt section once per session. A direct `delivery-ledger
start`, in any runtime, names the map on stderr when a task starts in a mapped
repository (`ai-deliver` keeps its workers' ledger output to itself). Codex's
hook sources include `startup` and `clear` (its
`codex-rs/hooks/src/events/session_start.rs`); openai/codex#23817 reports the
hook not firing after `/clear`, and no live Codex session was run here. Antigravity and OMP have no session hook here; they reach the map
through the project's `AGENTS.md` pointer, `resume-brief`, and the ledger. No
repository under `~/Projects` had a map on 2026-12-16; `codemap --audit
~/Projects` lists them, and adding a map to a project is the owner's decision
per repository.

## Not verified

- Whether Antigravity, Pi, and OMP read `AGENTS.md` natively.
- Gloaguen et al. beyond the abstract.
- Commit hashes for the repo-map, minimap, and JordanCoin/codemap clones.

## TASK-250 follow-up: navigation and full-stack evidence

Before this pass `dotmap` and `uji keamanan` had no hits; `test scurity`
returned an unrelated command test. Use the existing dotfiles Quick find
index, not another executable. Keep exact command lookups and project maps
independent. Validate both owners for defensive tests and require separate
map lookup and reconciliation decisions for mapped changes.

- [Aider's developer notes](https://aider.chat/docs/repomap.html) describe
  fitting symbol context to a budget. [Aider issue 2405](https://github.com/Aider-AI/aider/issues/2405)
  reports a large project where frequent aliases displaced direct imports.
  This is a user report, not a benchmark. Keep the curated owner map and
  follow direct imports to a concrete consumer and test before expanding.
- [GitHub CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
  concerns review responsibility, not runtime dependencies or proof of review.
- [OWASP ASVS](https://asvs.owasp.org/) recommends versioned requirement IDs.
  Link the accepted control to synthetic test state, observed outcomes and
  revision. Record missing evidence explicitly, not raw requests or secrets.
- [ARTEX project description](https://github.com/BaaRai/ARTEX/blob/e9d4217e677842ec3cf1fd36e8b981659cf98bfe/README.md)
  and [release metadata](https://github.com/BaaRai/ARTEX/releases/tag/v0.7.2)
  reviewed remotely. Not adopted: autonomous penetration testing is outside
  the scope of source navigation and deterministic local contract tests.
  No clone, execution, hooks or dependency changes.
