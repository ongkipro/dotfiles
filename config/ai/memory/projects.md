# Project checkout conventions
> Store private project details in the approved private notebook, not in this public guide.

## ⚠️ READ FIRST — about PATHS (paths are PER-DEVICE, check disk first)

Verify the repository owner and origin before cloning. When memory and disk conflict, **disk wins**.
Want to work on a project? `git clone` it first into **`~/Projects/<name>/`** (the official convention), then start. Check facts, don't guess: `ls ~/Projects`.

## Folder convention

- **Source code → `~/Projects/<project-name>/`** (everything inside: config, node_modules, .git).
- AI output (PRD, research, content, notes) → `~/Documents/work/{prd,research,content,notes}/`.
- **Windows / WSL2 rule:** Always store `~/Projects/` and `~/Documents/work/` inside the native WSL2 Linux `$HOME` filesystem, never under `/mnt/c/` on the Windows side.
- `~/.config/ai/memory/` points to public dotfiles. See [private sync](../../../docs/ai-memory-sync.md) for reviewed project notes.

## dotfiles
- `~/dotfiles` → backup of all config, repo `github.com/ongkipro/dotfiles` — **public** again since 2026-12-24 (see [preferences.md](preferences.md)); keep server addresses, credentials, and client names out of new commits (see `config/ai/AGENTS.md`).
- `install.sh` for new-device setup (idempotent).
- `bin/dotsync` = a semi-auto helper to sync across Linux/macOS for review → commit → optional push of shared memory/config.
- `install-macos.sh` = lightweight macOS bootstrap for shared memory, skill linking, and basic workflow sync.
- Local skills use the single source `~/dotfiles/skills/local/<name>/SKILL.md`; run `skill-list` for the current registry. Do not preserve stale per-tool copies or assume an older vendored skill set is still active.

## Project reference indexes

Use these public references to locate the appropriate technical checks:

- [Product platforms and admin applications](projects-platforms.md)
- [Sites, commerce projects, reports, and repository history](projects-sites.md)
- Individual project memories under [`../project-memory/`](../project-memory/) for projects registered by the router.

Project repositories, their `AGENTS.md`, `STATUS.md`, `TASKS.md`, and executable behavior outrank these advisory summaries. Verify the checkout on the current device before acting.
