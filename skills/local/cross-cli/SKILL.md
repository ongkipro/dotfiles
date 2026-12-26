---
name: cross-cli
description: >-
  Hand one lane (research, review, second opinion, bulk draft) to another installed AI CLI — claude, codex, agy, pi, omp — via ai-ask, read-only by default. Not model routing or OMP config. Use for R3/R4 independent review.
---

# Cross-CLI lanes

Every runtime receives the same `CORE.md`, routed memory, and skills, so each
one can finish a task **alone**. This skill adds the ability to borrow another
runtime for one lane. Roles are **lanes**, never fixed to a CLI; strengths below
are defaults, not locks.

## Lanes

| Lane | Use for | Good candidates (any capable CLI may serve) |
|---|---|---|
| Conductor | Decompose, integrate, verify, report | the CLI the user opened |
| Discovery / research | Read-only exploration, large documents | agy, codex, claude |
| Implementation / data | Edits — only in a linked worktree | codex or claude via `ai-ask --write`; OMP children through OMP's own isolated tasks |
| Visual design | UI direction; needs an image-capable model | claude, agy |
| Correctness review | Independent diff review | a separate capable context; vendor diversity may help |
| Sensitive review (R3/R4) | Auth, payments, secrets, migrations, infra | a separate actual reviewer, then the ledger review |
| Bulk / cheap | Summaries, conversions, content batches | pi, omp |

OMP keeps its own native agents; when OMP is the conductor it maps them onto
these lanes in its session. Dotfiles never installs OMP routing or agents.

## Independent review (all six hosts)

Use `ai-ask review FAMILY --attach PATCH -- "contract, invariants, focus"`.
FAMILY names the **implementer**, not the reviewer or current host:

- `claude` → AGY CLI `gemini-4-neon-high`, including Claude models inside AGY.
- `gemini` → Claude CLI `sonnet`.
- `gpt` (including Codex) → Claude CLI `sonnet`; `gpt-neon` selects AGY Neon High.

Ask for an unknown or mixed family. Pass one secret-free nonempty text packet
under 61,440 bytes; narrow the target explicitly rather than truncating.
Check that the output addresses the packet, not just exit status. No automatic
fallback or nested delegation. This routes review, not research or advice.

**Screenshots:** add `--png-manifest` on the Neon routes (`claude`, `gpt-neon`).
`--attach` is then a manifest, not a patch, with paths relative to `--cwd`:

```bash
cd DIR && sha256sum a.png b.png > shots.sha256
ai-ask review claude --cwd DIR --attach DIR/shots.sha256 --png-manifest -- "what to check"
```

Limits: 1–8 PNGs of at most 2 MiB each, no symlinks or `..`, no `--json`; the
review stops if the model asks for a tool. Images leave this device, so send
only synthetic data: no customer, payment, or credential screens.

## `ai-ask`

```bash
ai-ask RUNTIME [--cwd DIR] [--attach FILE]... [--timeout SEC] [--write] [--json] [--png-manifest] [--dry-run] -- PROMPT
```

| Runtime | Read-only mode used | Can run tools headless? |
|---|---|---|
| claude | `claude -p --permission-mode plan` | yes (read-only) |
| codex | `codex exec -s read-only -C DIR` | yes (read-only sandbox) |
| agy | `agy --sandbox --mode plan --print-timeout Ns -p=…` | **no** — tools needing approval are soft-denied (exit 0, notice on stderr), so a clean exit does not prove it read anything; attach files |
| pi | `pi -p --tools read,grep,find,ls --no-extensions --no-mcp --no-approve` (+ `context/pi.md`) | yes (read-only: `read`, `grep`, `find`, `ls`; no bash/edit/write/extensions/MCP) |
| omp | `omp -p --no-tools` | no — attach files |

- `--attach` inlines files (60 KB total) so tool-less runtimes (`agy`, `omp`) can review them.
  For review use the stricter packet route above.
- `--write` is allowed only for claude and codex, and only inside a **linked git
  worktree** (`git worktree add`); the main checkout is refused.
- `--json` emits machine-readable output for cost/usage telemetry — supported
  only for `claude` (`--output-format json`) and `codex` (`--json`).
- Default timeout 600 s; a timeout exits 124. stdin is closed, so nothing can
  prompt.
- Check wiring without calling a model: `ai-ask codex --dry-run -- test`.
- `codex exec` refuses to run outside a git repository, so point `--cwd` at a
  repository (or use `claude`/`pi`, or attach files to `agy`/`omp`).

## Rules

1. **Delegated output is a proposal.** The conductor reads it, verifies claims
   against the code, and integrates; it never pastes results in unchecked.
2. **Review independently for R3/R4 (strict lane).** Routine R0–R2 uses the
   fast lane with no review unless the owner requests a second opinion. Select a
   separate actual reviewer with the required tools and expertise. Use the routing above only on owner request. A mandatory review blocks completion until authorized; it does not authorize a call. For R3/R4 delivery runs this is
   the independent review; record it with `delivery-ledger review-boundary` and
   the reviewer's real runtime/model, or `unavailable: <reason>` when the CLI
   does not report it.
3. **Failure:** stop, disclose the failure and ask before changing reviewers. Never self-review.
4. **One diff-only pass, smaller capable model, neutral framing.** Default to
   one independent review pass with a diff-only packet and a smaller/cheaper
   capable model (save flagship models for R4 or disputed findings). Include the
   task's requirement, invariants, `done-when`, and only the exact diff/new files
   (no unchanged files); ask for APPROVE / CHANGES REQUIRED with `file:line` and
   a failing scenario. Fix cited issues, and re-review only the follow-up delta
   when an R3/R4 boundary changed — avoid multi-round nitpick loops. Pin the
   range first: collect the diff from the task's base (`git merge-base` or the
   pre-task `HEAD`) plus untracked files (`git ls-files --others
   --exclude-standard`, which `git diff` omits), and confirm the combined change
   set is non-empty. Send a fresh context with the artifact and contract only: no
   author rationale, no leading steer ("confirm this looks good", "do not flag
   X"), and no suggested severity. Do not start the brief with a `/command` or
   another skill's trigger phrase; quote them as data so the receiving CLI does
   not run them. Separate **contract/spec findings** (quote the violated
   requirement line) from **code-standards findings** (repo standards override
   generic smells; do not merge or rerank them into one score). Before accepting
   an approval, read the diff for checks that were lowered to get green: new
   `@ts-ignore`, lint or coverage disables, `.skip`, deleted assertions, empty
   `catch`. These are leads for the conductor to judge, not automatic failures.
5. **Keep secrets out.** Never attach `.env`, credential files, or customer
   data; `ai-ask` sends the prompt to the other vendor.
6. **Smallest useful delegation.** Do not fan out for a one-line change; R0–R2
   work stays in one CLI (fast lane) unless a second opinion is requested.

## Readiness

A runtime can be installed but unusable (expired login, revoked token, gateway
down). Before relying on a lane, run a one-word probe:

```bash
ai-ask codex --timeout 60 -- "Reply with the single word OK."
```

Fix login problems in that CLI itself (`codex login`, provider settings); this
skill does not manage credentials.

## Source notes (2026-12-07)

The read-only flags, `pi` read-only tools + `context/pi.md` wiring, and `--json`
flags above match `~/dotfiles/bin/ai-ask`; installed CLIs' `--help` confirmed
them. Vendor docs: `codex exec` defaults to a
read-only sandbox, `--sandbox workspace-write` allows edits, and a git
repository is required unless `--skip-git-repo-check`
(https://learn.chatgpt.com/docs/non-interactive-mode); Antigravity headless
mode soft-denies unapproved tools and exits 0
(https://antigravity.google/docs/cli/headless/). If a runtime's flags change,
fix `ai-ask` first, then this table.
