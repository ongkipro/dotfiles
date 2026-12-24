# Memory: Workflow & conventions
> Part of shared memory.

- Terminal-first: edit with `hx`, manage Git with `lg`, multiplex with `tmux`,
  and use whichever AI CLI is active; runtime facts live in
  `adapters/<runtime>.md`.
- Directing another AI terminal (e.g. `agy` in a tmux pane): act as the lead senior developer and write prompts as direct technical instructions. Do not prefix them with "from Claude", "on behalf of Paduka", or similar attribution. Keep reviews and specs in neutral engineering voice. **Why:** Paduka Ongki wants the AI to replace him as the professional who drives the worker, not to relay messages. The prompts stay visible in the shared tmux pane.
- Web preview: run the dev server (`npm run dev` / `shopify theme dev` / `wrangler dev`) then open the device's browser to `localhost:<port>` (auto live-reload). A URL handed to the owner uses the reachable address named in `~/.config/ai-local/device.md` or `network.md` (bind the dev server to that interface, not `0.0.0.0`), not `localhost`.
- **Order is: run dev → review → only then present.** Never report a server as "running" or hand over a URL from a listening port or an HTTP status code alone. Open the actual `localhost`/IP and confirm the page RENDERS — real content, expected heading, no client-side error. A 200 with a blank or broken shell, a stale Turbopack chunk, or a server bound to the wrong interface all look healthy at the status-code layer. **Why:** reporting "it's ready" on a page that does not render wastes the user's trip to the browser and hides the failure until they find it. A status code proves the process answered; it does not prove the thing works.
- Use modern tools: `rg` (not grep), `fd` (not find), `eza` (not ls), `bat` (not cat), `z` zoxide (not manual cd).
- Git: quick commit via lazygit; backup = push to remote; DO NOT auto-commit (anti-pattern).
- Git workflow (moved from the former always-loaded AGENTS.md, 2026-09-15): `git pull --ff-only` → `git status --short` → `lg`. From an AI tool shell invoke `lazygit` directly (`lg` is an interactive-shell alias) and only with a real TTY. Prefer plain non-interactive Git for deterministic automation. `dotsync status`, `dotsync doctor`, and `security-check` read without intentionally changing tracked content but are not a strict zero-write audit.
- Dotfiles sync: when there's an update on GitHub (`ongkipro/dotfiles`), pull and deploy locally (especially memory `~/.config/ai/memory/`). Conversely, commit + push local changes only when the user explicitly requests those Git actions. Be precise — don't break existing patterns.
- `dotpush ["message"]` = broad explicit fast path: enable driver → refresh machine snapshot → security-check → commit → **fetch+merge remote first (anti-divergence)** → push. Non-snapshot conflict stops for manual resolution. Prefer `lg` for mixed worktrees. `dotsync` with no arguments is read-only `status`; mutating variants require an explicit `commit`, `sync`, `push`, or `pull` verb.
- Machine-specific snapshot files (`home/gitconfig`, `home/bashrc.snapshot`, `home/zshrc.snapshot`, `config/mise-config.toml`, `config/vscode-settings.json`) are marked `merge=ours` in `.gitattributes` → on sync always keep the local machine's version (needs `git config merge.ours.driver true`, set automatically by dotpush + install scripts). So is `config/pi/settings.json`, although most of its content is shared: after a true merge, check that remote changes to it were not dropped (a fast-forward pull still takes the remote version).
- VSCode optional, not mandatory — don't suggest it unless asked.
- Shopify dev routing: use the active owned skills and current official documentation. Plugin installation is runtime/device-local; inspect it when relevant instead of trusting an old installed-plugin snapshot. Do not clone support repositories as duplicate skills.
- Kelola development delivery has a repository-specific `dev` verification workflow. Read its current repository contract and the Kelola project memory (`project-memory-kelola/reference_deploy.md`) when relevant; this memory does not independently authorize commit, push, restart, or deployment. Follow any applicable explicit authorization, and never include unrelated changes.


## Long tasks, debugging, and security

- For work spanning turns, agents, or machines, persist the executable queue in repository `TASKS.md` and verified implementation evidence in `BUILD-LOG.md`; OMP `task`/`hub` state is transient coordination, never project truth.
- Checkpoint only at durable boundaries. Keep one runnable next action, verify specialist output in the parent session, and never mark work done from a returned job or green build alone.
- **Verify a stated premise before building on it**, including one the user states as fact. A request framed as "IDs must be min 5 characters" was implemented as padding; neither Google's nor Meta's spec has a minimum length, and the padding itself became the mismatch. Check the vendor spec first, then say plainly which part of the premise held and which did not.
- **Test the two halves against each other, never each against its own fixture.** A producer checked against fixture A and a consumer checked against fixture B both stay green while they disagree with each other — that is how a catalog feed published `10001`, the pixel sent `1`, and the admin showed a third value, with a full suite passing. Where two surfaces must agree byte-for-byte, assert the agreement itself, then mutation-verify by breaking one side.
- **A gate that is never reached is not a gate.** Authorization built correctly can still be bypassed by whatever runs before it: framework path normalization, a proxy rewrite, a route that returns early. Probe the real deployed artifact with hostile inputs, not the unit under test.
- Debug from a deterministic reproduction to the earliest state divergence. Use LSP symbol navigation before text guessing and a debugger (see [long-task-debugging.md](long-task-debugging.md)) when stack or runtime state is the missing evidence; fix the owning boundary and re-run the reproduction.
- Keep always-loaded prompts concise, use progressive disclosure, prefer surgical minimal diffs and YAGNI, isolate secrets, and preserve approval/non-destructive gates.
- Full protocol: [long-task-system.md](long-task-system.md). Runtime health: `ai-doctor` diagnoses; follow its narrow repair instruction and re-run the check rather than weakening a gate.

## Skills and runtime discovery

[Runtime wiring](../README.md#runtime-wiring) and `../adapters/<runtime>.md` own
runtime links.
The generated [skill map](../../../skills/local/README.md) owns the inventory and
capability routing. Use `skill-update` after source additions/removals and
`ai-doctor` to check links. Do not recreate deleted router layers or duplicate
skill sources from a historical setup note.

## Folder structure

### `~/Projects/` — Coding
All development projects: web app, SaaS, Shopify, bots, etc.

## Auto-Routing — the AI CLI knows where to put things

**Without being told**, the AI should auto-save to these folders. This table is a personal routing preference, not a competing source of truth: `config/ai/policies/planning-artifacts.md` owns the binding lifecycle contract — pre-development staging under `~/Documents/work/prd/<slug>/` is mandatory before `~/Projects/<slug>/` exists, `project-init --from-docs` promotes the accepted set into the repository, and the repository copy is canonical from that point. Never treat a `~/Documents/` copy as authoritative after promotion.

| Output | Path |
|---|---|
| PRD, task breakdown, planning | `~/Documents/work/prd/<slug>/` |
| Research, SEO, competitor analysis | `~/Documents/work/research/` |
| Copywriting, blog, ads, script | `~/Documents/work/content/` |
| Draft, ideas, free-form notes | `~/Documents/work/notes/` |
| Project source code | `~/Projects/<slug>/` |

**Filename:** `YYYY-MM-DD - title.md`

> Session progress belongs in repository task/status/evidence owners. The notes
> folder is for drafts; do not infer its activity or contents from an old device
> snapshot.


**Rule:** DO NOT put files directly in `~/Documents/`. Always into a `work/` subfolder. On Windows/WSL2 devices, both `~/Documents/work/` and `~/Projects/` always live in the native Linux `$HOME` filesystem (never `/mnt/c/`). The AI should report the file path at the end of its response.

```
~/Documents/
└── work/
    ├── prd/          ← planning & spec
    ├── research/     ← research & analysis
    ├── content/      ← writing & copy
    └── notes/        ← drafts & ideas

~/Projects/              ← source code
~/.config/ai/memory/     ← memory AI (symlink → dotfiles/config/ai/memory)
```

> Shared durable memory lives in `~/.config/ai/memory/`; narrow project reference
> lives in `~/.config/ai/project-memory/`; device-only facts live in `~/.config/ai-local/`.
> Repository execution truth stays in each repository. Do not recreate legacy
> `memori-ai` stores.


---


## Lesson: Keep /goal objectives short (<800 chars) and put detailed rules in a repo file

### Symptom
pi-goal rejected a 4628-char /goal prompt (>4000 limit) and rendered a huge warning banner even after trimming to 3274 chars

### Root cause
Stuffed multi-paragraph workflow/skill/review rules inline into /goal instead of checking pi-goal limits and referencing a file

### Durable invariant
/goal <objective> must stay concise (<800 chars, quote-safe, single-line) and reference canonical repo files (TASKS.md, WORKFLOW.md, or a short runbook) for detailed rules

### Fix
Write detailed execution/review/gate instructions into the repository contract file first, verify length <800 chars and zero unpaired quotes, then pass a short /goal pointer

### Regression check
Before sending /goal, verify objective length <= 800 chars and zero raw quotes; inspect pi-goal command constraints before first paste

> Promoted from a reviewed local candidate on 2026-12-06.


---


## Lesson: delivery-ledger record exits 0 when the recorded check fails

### Symptom
A chain script echoed each step's exit code after 'delivery-ledger record' and every step showed rc=0, so two failing browser specs and a failing unit run were reported as passing; the independent reviewer found the FAIL records in the run's jsonl.

### Root cause
'delivery-ledger record' returns success once it has recorded the result; the check's own result is only in its 'RECORDED <check>=PASS|FAIL (executed: exit N)' line and in the run's verification event.

### Durable invariant
A check counts as passed only when its RECORDED line says PASS; the ledger command's own exit code says nothing about the check.

### Fix
Read the RECORDED lines (grep -E 'RECORDED' chain.log), never an echoed $? after delivery-ledger record; drop the rc echo from chain scripts.

### Regression check
In a chain log, every required check appears as 'RECORDED <check>=PASS'; any FAIL line is investigated before a result is reported.

> Promoted from a reviewed local candidate on 2026-12-20.
