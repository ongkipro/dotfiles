# AI Memory Synchronization

`~/dotfiles` is the tracked source of truth for shared AI policy, durable memory,
and owned skills across Linux and macOS.

## Sources

- `config/ai/CORE.md` — small shared policy; each CLI loads it with its own `adapters/<runtime>.md`, rendered to `context/<runtime>.md` by `ai-memory-link`.
- `config/ai/claude-home-memory/` — source for the minimal bootstrap copied into
  a device-local, read-only Claude `$HOME` memory directory; it must never
  expose the full project-memory tree or accept auto-memory writes.
- `config/ai/memory/` — durable cross-project facts loaded on demand.
- `config/ai/project-memory/` — project-specific decisions and gotchas.
- `skills/local/` — the only source for owned skills.

Repository identity and memory selection are separate concerns. Every Git
repository has a stable identity derived from its canonical remote or directory
name, while a project-memory document is loaded only when the manifest maps one.

Live configuration is connected to these sources with symlinks. Pulling a
reviewed Git change therefore updates the consumers immediately.

## Optional private memory

A public install needs no additional repository, credentials or network calls for routing.
Keep system dependencies, locked rules and public-safe reference material in dotfiles.
Keep personal or client-specific notes in a separate private checkout at
`~/.local/share/dot/repos/dotmemory` (directory mode 0700). A GitHub login alone is not enough.

`dotsync pull` and shell `autopull` (normally every six hours when opening a shell)
request notebook sync. Automatic owner enrollment requires the real `~/dotfiles`
checkout with the canonical ongkipro/dotfiles origin, the owner's global GitHub
noreply identity, the verified github.com owner and exact private repository below.
`disabledModules` always wins. No public device list, hostname or copied ID grants access.
Use `dot-eco disable dotmemory` to opt out or set `overrides.dotmemory.autoPush`
to `false` in `~/.config/ai-local/ecosystem.json` for pull-only operation.

For explicit pull-only access, or to enable routing on an approved device:

```sh
dot-eco enable dotmemory
dot-eco sync --module dotmemory --strict
dot-eco status
```

Before cloning or fetching, the manager checks the github.com viewer, exact
repository and private visibility. Missing CLI, wrong account, public remote or
unverified access means no memory transfer. The manager uses the fixed managed
path, never a development override, and ignores commands and hooks in this
data repository. Subsequent managed pulls respect the same checks.
`dot-eco sync --module dotmemory --notebooks --strict` runs the device path now.
The first writable sync registers `devices/<random-id>/registered` (no host details).
This is a profile count, not proof a particular physical device is online.

### Hourly sync without opening a shell

Shell `autopull` never runs on a device whose terminals stay open for days. On Linux an
opt-in user timer runs the same guarded command every hour:

```sh
mkdir -p ~/.config/systemd/user
ln -sf ~/dotfiles/config/systemd/dotsync-autopull.{service,timer} ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now dotsync-autopull.timer
```

Nothing else changes: a dirty or diverged dotfiles tree is left alone, dotfiles are never
committed or pushed, and only notes approved with `dot-eco remember` leave the device.
The result is in `~/.local/state/dotsync/last-result`. Remove it with
`systemctl --user disable --now dotsync-autopull.timer`.

### Writing reviewed private memory

Read the note first. Use `dot-eco remember SOURCE TOPIC --reviewed < reviewed.txt`
with lowercase source and topic slugs and at most 12,000 characters of plain text.
This explicitly approves those bytes for the private notebook. No raw sessions,
credentials, customer data or logs. The secret checks are heuristic, not review.
Approved notes wait under `~/.config/ai-local/dotmemory-mind/approved` (0700).
The next writable sync rechecks the bytes and adds up to 50 records to
`devices/<id>/<note>.json`, compatible with `mind.py find --all-devices`.
Existing files, `mind.py add` drafts, public memory, AI capture inboxes, local commits,
usage databases and routing grants are never swept up. This does not migrate old public notes.

Writes use an isolated index and only add generated files on the verified remote tip.
No force push. Divergence, changed bytes, dirty tracked files or a failed push leave
notes pending; inspect `dot-eco status`, correct the problem and repeat the device sync.
A lost response is retried by matching remote blobs. Do not copy device-local IDs or grants.

Private routing and managed `ai-recall` require a successful sync less than 24 hours old.
Each attempted dotsync refresh drops that local read lease first, and only the notebook's
own verified sync restores it. Local changes, another branch or a diverged history in
dotfiles do not stop that sync. A failed dotfiles fetch, an unverified notebook, or
sync code that differs from local `main` (`bin/dot-eco`, `bin/_dotmemory.py`,
`bin/delivery-learning`, `config/dot-ecosystem.json`) keeps private reads paused; a
throttled no-op does not renew them. Public routing stays available. Disable also
invalidates the lease. This is NOT remote wipe: previous clones, Git history, older
indexes, pending work and direct file access remain. Devices that never receive this
update cannot be changed remotely by Git.

### Legacy cache migration: one global 30-day window

From **2026-12-26 08:17:15 UTC** until **2027-01-25 08:17:15 UTC** (exclusive),
a successful public `dotsync pull` or shell `autopull` that cannot sync the
private notebook also checks the two legacy `ai-recall` indexes. So does an `autopull`
that skips dotfiles but attempts the notebook sync. There is no
per-device timer, renewal or daemon. An offline device that misses the window
will not run this cleanup later. After the cutoff the cleanup is inert; normal
Git updates and the 24-hour private read lease continue. The code and digest
inventory can then be removed in an ordinary development change.

`dot-eco memory audit` reports matching row counts without deleting anything.
Only the canonical owner repository at `~/dotfiles` participates, regardless of
which GitHub account is currently active. A current verified notebook is skipped.
The only targets are `index.sqlite3` and `dotmemory.sqlite3` in the owner-only
`~/.config/ai-local/recall/` directory. Unknown schemas, links, busy databases
and unexpected permissions are skipped. A row must have the original repository
root and an exact digest match including source, kind, run ID, title, body and
provenance. The pinned inventory covers the 49 changed, indexable public notes
from `c5a69377` and eight original private notes verified against the private
backup. It contains no note text or private paths. No directory sweep, database
replacement, Git history rewrite, clone deletion or session cleanup occurs.
Modified or unrelated records stay local. This is logical cache removal, not
secure erasure. The ordinary public fast-forward already replaces the tracked
legacy Markdown; local edits are never forced through that update.

For an existing checkout elsewhere, inspect `git worktree list`, move linked
worktrees out of Projects first, then relocate the main checkout and repair
links with `git worktree repair`. Verify the origin, file contents and permissions
before enabling. No installer moves, deletes or overwrites a legacy checkout.

For a trusted device, create `~/.config/ai-local/dotmemory.json` with mode 0600.
Use canonical absolute project roots, not shell variables or names. Example:

```json
{"/home/example/Projects/demo": {"project":"demo","shared":false,"lessons":false}}
```

The separate checkout's `memory-router.json` uses this shape:

```json
{
  "schemaVersion": 1,
  "projects": {"demo": [{"path":"project-memory/demo.md","triggers":["handover"]}]},
  "shared": [{"path":"memory/style.md","triggers":["writing style"]}],
  "lessons": [{"path":"project-memory/lesson.md","triggers":["prior lesson"]}]
}
```

From the approved root, run `ai-memory-route "project memory" --repo "$PWD"`.
The process must be in or below that root. A grant allows its named project bundle;
shared and lesson triggers each require explicit opt-in. A matching basename,
prompt, foreign reference or Git remote alone is insufficient. The private file
list is not part of the public graph or durable path telemetry. Selected paths
are visible to the calling CLI, and an agent may read those notes: only enable
routing for trusted workflows. This is not a sandbox against local file access.

Missing, invalid or unsafe private configuration leaves public routing available.
Use the standard ~/dotfiles checkout. Keep the grant and private checkout on
real paths, not symlinks. Shared entries use `memory/*.md`; project and lesson
entries both use `project-memory/*.md`. Only regular, owner-controlled files
directly in those directories qualify. A malformed entry is skipped; invalid
JSON or an unsupported schema disables the private source. Both sources share one request budget. The public memory map, plain
`ai-recall --memory`, and `ai-learn promote` remain public-only. For a deliberate
cross-project private search use `ai-recall "terms" --private`, with `--memory` to rank
public memory in the same answer. It reads the reviewed Markdown and every `devices/`
note that no newer note replaced, needs the same lease, and never writes private text to
the on-disk index. While the lease is paused, routing for an approved project answers
`PAUSED private memory` instead of looking empty.

### Obsidian or another Markdown editor

Obsidian is optional and for people. Agents read the Markdown files directly, with the
app closed. Keep human notes in a folder (vault) of their own and search it on request
with `ai-recall "terms" --notes <folder>`; nothing is copied into dotfiles, the notebook
or the on-disk index. Do not open these two as a vault:

- `~/.local/share/dot/repos/dotmemory`: one saved edit to a tracked note pauses sync and
  private recall, and Git ignores most new files there, so they never leave the device.
  Add knowledge with `dot-eco remember`.
- `~/dotfiles`: the repository is public, and a broad `git add` would publish
  `.obsidian/` and any note written there.

For a vault of your own (Obsidian 1.16.2, run in an isolated sandbox on 2026-12-30):

- Install the current version. Before 1.14.0 a crafted note could run commands on the
  computer (CVE-2026-104077, CVE-2026-104078). New notes follow the umask, so start the
  app with `umask 077` when they are private.
- Set **New link format** to *Path from current file* before the first rename. The default
  turns `../projects/x.md` into `x.md`, which only Obsidian can follow.
- Treat `~/.config/obsidian` as a second copy of the notes. The **File recovery** core
  plugin keeps the text of every opened note there; with it off, headings and property
  values of every note still stay. For private notes also start the app with
  `XDG_CONFIG_HOME` on a memory-only folder, such as one under `$XDG_RUNTIME_DIR`.
- Leave the **command line** and **community plugins** off. The command line needs the
  running app, lists unranked paths, and can delete notes; plugins get the app's full
  access.
- An agent re-reads a note right before writing it. Obsidian merges edits in different
  places, but an old copy written back erases the owner's edit without a warning, and two
  edits to the same words garble each other.

Removing the device grant stops automatic selection, not local file access.
Revoking GitHub access cannot erase prior clones, history or caches.
Moving a previously public note does not make its Git history private.

## Capture is local; canonical memory is reviewed

The shared system auto-loads policy but does not silently rewrite canonical
memory. Every CLI receives an instruction to capture a durable lesson after a
verified non-trivial fix when the lesson is not already preserved by repository
tests or documentation:

```bash
ai-learn capture --title TEXT --symptom TEXT --root-cause TEXT \
  --invariant TEXT --fix TEXT --check TEXT \
  --scope shared
```

Candidates stay device-local in `~/.config/ai-local/memory-inbox/`. They must be
short English summaries, never raw sessions, logs, credentials, customer data,
changing status, or speculative diagnoses. Review and promote an accepted
candidate into an existing canonical file:

```bash
ai-learn list
ai-learn show CANDIDATE.md
ai-learn promote CANDIDATE.md --target shared:workflow --yes
# or: --target project:tokophi
```

Promotion runs the memory reference checker and archives the candidate locally.
It never stages, commits, pushes, or grants permission for those Git actions.
`ai-doctor` reports pending candidates so the review queue cannot become
invisible.

## Normal workflow

Use Git and Lazygit directly for daily work:

```bash
cd ~/dotfiles
git status --short --branch
lg
```

Stage only the intended files, review the staged diff, commit, and push
explicitly. A mixed worktree must not use broad staging helpers.

Read-only checks:

```bash
dotsync                 # defaults to `dotsync status`
dotsync status
dotsync doctor
security-check
ai-doctor
```

Broad convenience commands are available only when the entire working tree is
intentionally in scope:

```bash
dotsync commit "memory: update workflow"
dotsync sync "memory: update workflow"
dotpush "memory: update workflow"
```

Both `dotsync commit` and `dotsync sync` stage the whole repository, show a
preview, and run `security-check` before committing. `dotpush` additionally
fetches, merges remote changes, and pushes. Do not use these commands on a mixed
or unexpectedly dirty worktree.

## Another device

Opening a shell already runs `dotsync autopull` in the background (main
branch, clean tree, at most every 6 hours): it fast-forwards, re-links every
runtime's context and executable commands (`ai-memory-link`), and reconciles
companion modules (`dot-eco link`), skills (`skill-update`), MCP servers
(`ai-mcp-sync`), Pi config where Pi is configured, and the hooks of the AI CLIs
already set up. An up-to-date run also retries reconciliation, so an interrupted migration does not need another commit. To update now instead of waiting:

```bash
cd ~/dotfiles
dotsync pull             # ff-only pull, then links, companion modules, skills, MCP, Pi config and hooks
ai-doctor                # links, contexts, skills, last autopull result
cat ~/.local/state/dotsync/last-result   # outcome of the last autopull
```

A plain `git pull --ff-only` skips that reconciliation; if you used it, run
`dotsync pull` afterwards. Pull only from a clean worktree.

Command links in `~/.local/bin` follow `config/ai/runtime-commands.txt`.
Reconciliation installs newly listed executables and prunes dangling links that
resolve into this repository's `bin/`. For example, an existing device receives
`dotads-meta` on its first pull without reinstalling dotfiles. The running older
`dotsync` already calls the newly pulled `ai-memory-link`, which performs the
migration. Existing campaign workspaces and deployment state are unchanged.

Companion `dot*` ecosystem repositories declared in `config/dot-ecosystem.json`
are pulled automatically alongside `dotfiles` when one of their profiles is
active or a module is explicitly enabled. There are no default profiles. On a
previously configured workstation run `dot-eco enable dotads` to retain ads tools
if relying on the old default (`workstation` and `ads` still select `dotads`;
`team` selects `dottask`; memory requires explicit `enabledModules` in
`~/.config/ai-local/ecosystem.json`). `dot-eco sync` clones or fast-forwards
them (never on a dirty tree) into the managed mirror `~/.local/share/dot/repos/`,
and `dot-eco link` validates each module's `dot-module.json`, links commands
into `~/.local/bin`, and runs any declared offline `postPullHook` such as
`dotads-reconcile`. Companion skills are aggregated into the unified skill farm
(`~/.local/share/dot/skills`) by `skill-update` so every AI runtime discovers
them without polluting `skills/local/`. `dotsync doctor` prints the ecosystem
state. A global MCP server that names a module (`"module": "dottask"` in
`config/ai/mcp-servers.json`) follows the same opt-in: `ai-mcp-sync` installs it
only where `dot-eco status` reports the module enabled and removes its own entry
elsewhere, so a device that never opted in does not start a server it cannot run.

Runtime and development stay separate: daily commands and skills always run
from the managed mirror, so a half-finished edit in a development checkout
(for example `~/.local/share/dot/worktrees/dotads`) never breaks them. Push the change and the
next `dotsync pull` or autopull updates the runtime; to try an unpushed change,
prefix one command with the module's override (`DOTADS_REPO=~/.local/share/dot/worktrees/dotads dotads ...`).

For `dotads`, `dotads-reconcile` runs `dotads-meta setup --workspace-only`
offline when Node is available: it prepares private `0700` BM folders and shared
`assets/` from local `secrets-env` profiles without API calls, dependency
installs, or transferring private reports/credentials. See
`dotads/skills/meta-ads-cli/references/account-workspace-runtime.md`.
The complete manifest is validated before command links change. User files,
directories, and foreign command symlinks are preserved; a name collision reports
failure and leaves a warning in the autopull result. Inspect the collision,
then rerun `ai-memory-link && skill-update`. `ai-memory-link --check` remains
read-only and does not install or prune commands or load BM profiles. Link
reconciliation itself does not install packages or call advertising APIs; its
separate offline BM setup step uses the approved local secrets loader as
specified above.

### Update notification on other devices

After a background `dotsync autopull` fast-forward, the next interactive shell
prints once, then consumes:

```text
dotsync: dotfiles updated <old>..<new>:
dotsync:   - <up to 8 commit subjects>
dotsync: action: <NOTICE line from post-pull reconciliation>
```

The notice lives in `$XDG_STATE_HOME/dotsync/notice` (default
`~/.local/state/dotsync/notice`). A shell claims it by rename, so several tmux
panes show it only once. Post-pull reconciliation may emit `NOTICE:` lines for
actions the device must take itself; while such an action is pending, each
up-to-date autopull (at most every 6 hours) repeats it. Current source:
`dotads-meta setup --workspace-only` reads the installed `facebook-business`
version offline and emits a notice below major 26 (Marketing API v24.0 support
ends 2026-11-10). Background pulls never install packages; the operator runs
`dotads-meta setup` to upgrade. `dotads-meta doctor` reports the same check.

Release-specific cleanup lives in `CHANGELOG.md` under "Other devices". For
v2026.10.08 (impeccable removed), on each device:

```bash
ls ~/.codex/skills/impeccable 2>/dev/null && skill-update   # must print nothing after the sync
rm -rf ~/.impeccable                                         # leftover CLI cache outside the repo
```

If the branches diverged, inspect both sides before integrating:

```bash
git fetch origin
git rev-list --left-right --count HEAD...origin/main
git log --oneline --graph --decorate HEAD origin/main
```

Do not resolve divergence with force push or history rewriting unless explicitly
requested.

## New device

```bash
git clone https://github.com/ongkipro/dotfiles.git ~/dotfiles
cd ~/dotfiles
bash install.sh          # Linux
# or: bash install-macos.sh
ai-doctor
```

The installers preserve existing regular files as timestamped backups before
creating symlinks. Review the relevant installer before running it.

## Security boundary

Never track secrets, tokens, credentials, authentication state, customer data,
or private environment files. `security-check` is a guardrail, not a substitute
for reviewing the staged diff. If a credential is ever committed, revoke or
rotate it immediately; deleting it in a later commit is insufficient.

Background synchronization stays pull-only. Candidate
capture may happen during an AI session, but canonical promotion, commits, and
pushes remain explicit reviewed actions.

## Reconciliation failures and hook bootstrap

A directory collision at a runtime context path preserves that directory and
returns nonzero after processing other runtimes. Autopull records incomplete
reconciliation rather than an up-to-date success. Inspect the conflicting path
and rerun `dotsync pull` after resolving ownership.

Fresh installers wire Claude, Codex, and agy;
`dotsync` rewires each AI CLI already set up after a pull. To repair one by hand,
run `ai-hooks-install --runtime <claude|codex|agy>`, then check it with
`--check`. Codex requires interactive `/hooks` trust for
the exact definitions; file wiring alone is not execution evidence.

The canonical Git guard launcher emits an explicit deny decision when its
script is missing, not executable, cannot start, or exits unsuccessfully.
Failed guard output is discarded before the deny decision is emitted.
`ai-hooks-install` migrates the known older
fail-open launcher while preserving local timeouts; `--check` reports that
launcher as unsafe without writing. Arbitrary customized launchers still require
review; a wiring PASS is not a semantic proof of every custom shell command.
After a Codex launcher migration the exact definition has changed, so interactive
`/hooks` trust must be reviewed again before claiming runtime activation.

Known legacy-command detection scans every hook group for the event. A safe
first group cannot hide another exact legacy launcher later in the list;
migration preserves those groups' matchers, timeouts, and unrelated entries.
