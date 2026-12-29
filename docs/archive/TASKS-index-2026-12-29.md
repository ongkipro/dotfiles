# Archived tasks — 2026-12-29

Moved from `TASKS.md` after completion. Disk and tests win over this record.

### TASK-262: Bootstrap the private dotads workspace on Linux and macOS

- **Requirement:** REQ-DOTADS-ROOT: create `~/dotads/meta` privately on fresh installs; leave explicit custom paths and legacy data to the companion module.
- **Risk Level:** R3.
- **Allowed Paths:** `install.sh`, `install-macos.sh`, `bin/installer-link-test`, `config/ai/memory/meta-ads.md`, `TASKS.md`.
- **Protected Paths:** `install.sh`, `install-macos.sh`.
- **Canonical Contract Owners:** the two installers; `dotads-meta workspace` owns migration and guides.
- **Accepted Invariants:** the installer never moves accounts, reads credentials or syncs workspace contents.
- **Non-Scope:** workspace migration, client data, live API calls.
- **Regression Checks:** `installer-link-test` (both installers, repeats, legacy data, permission failures and linked paths), `ai-policy-lint`.
- **Reopen Conditions:** a fresh install exposes the root, or an existing custom or legacy workspace is changed.
- **Escalation Conditions:** the installer would need to touch existing workspace data.
- **Result:** delivered in `662c2a0`, run `RUN-20261228T183114Z-2d418ef3`; independent diff-only reviews by Sonnet and Gemini approved. `installer-link-test` passed again on 2026-12-29.
