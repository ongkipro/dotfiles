# Archived tasks — 2026-12-30

Moved from `TASKS.md` after completion. Disk and tests win over this record.

### TASK-263: Private memory survives a stuck dotfiles tree

- **Requirement:** REQ-PRIVATE-LEASE: the read lease depends only on the notebook's own sync.
- **Risk Level:** R3.
- **Allowed Paths:** `bin/dotsync`, `bin/dotsync-test`, `docs/ai-memory-sync.md`, `TASKS.md`.
- **Protected Paths:** `bin/dotsync`.
- **Canonical Contract Owners:** `sync.autopull`.
- **Accepted Invariants:** a failed fetch or unverified notebook pauses reads; only `main`'s sync code runs unattended.
- **Regression Checks:** `dotsync-test`, `dotmemory-sync-test`, `dot-eco-test`.
- **Non-Scope:** lease length, `dotsync pull`.
- **Reopen Conditions:** a dirty tree pauses reads.
- **Escalation Conditions:** a lease without the access check.
- **Result:** delivered in `16836c6`, run `RUN-20261229T195909Z-9b43159e`. The first independent diff-only review (Gemini 4 Neon High) asked for changes: dropping the lease ran an uncommitted `bin/_dotmemory.py`. After the fix it approved the final diff.
