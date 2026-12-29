# Memory: AI runtime environment

> Detailed shared reference for OMP, 9Router, optional Pi, and Antigravity. Machine-local availability and service state must be verified on the relevant device. See [environment.md](environment.md) for the compact environment index.

## Pi, OMP, and 9Router

- Owner decision (updated 2026-12-29): **Pi, OMP, Codex and Claude Code may use
  9Router; Antigravity uses its own native login.** Plain `claude` uses the saved
  claude.ai login; the device-local `claude-backup` launcher runs one session
  through 9Router when that account is out of quota (see
  [shared AI context](../README.md)). Codex's 9Router wiring is
  device-local (`~/.codex/config.toml`, written by 9Router's CLI Tools page). Shared dotfiles synchronization
  never copies accounts, tokens or auth stores between runtimes.
- Owner rule 2026-12-07 (temporary): on every owner device Codex runs through
  9Router (`model_provider = "9router"` in `~/.codex/config.toml`), not its own
  login; `ai-doctor` warns otherwise. A stale Codex login only produces
  harmless token-refresh errors.
- Canonical configuration boundaries: [shared AI context](../README.md),
  [Pi configuration](../../pi/README.md), and [OMP reference](../../omp/README.md).
  Verify actual versions, endpoints and readiness on the current device.
- OMP owns its native settings, provider catalog, sessions and auth. Dotfiles
  provides shared context, skills and an explicitly loaded non-secret reference;
  it does not install a model-provider file or wrap the command.
- Pi is an optional independent runtime. `pi-9router-restore` seeds missing local
  settings and `pi-fff.json` without overwriting existing files; compaction
  summaries are routed by the tracked `agy-compaction.ts` extension, with Pi's
  default as fallback.
  `pi-9router-sync.js` reads the public catalog from each existing Pi 9Router
  provider's configured endpoint; it does not read or migrate credentials.
- The gateway may be local on its designated host or reached remotely by other
  devices. Endpoint, service, tunnel and account facts stay device-local.
  Generic setup must not create a new gateway or change another CLI's auth.
- Provider labels may differ between Pi and OMP. Verify the selected label has
  credentials in that runtime before making it the default; matching model IDs
  and base URLs do not establish matching authentication.
- The 9Router key is read through `secrets-env` (`NINEROUTER_REMOTE_KEY`).
- Owner decision 2026-12-02: the 9Router Antigravity (`ag/`) account is
  deactivated because of Google's usage rules. Pi and OMP route only `cc/`
  (Claude) and `cx/` (GPT) rows through 9Router; the gateway may still list
  `ag/` rows, but they must not appear in Pi `enabledModels`/agent overrides or
  OMP roles/fallbacks. Native `google-ai-ultra` (OAuth) and official
  `antigravity` (`agy acp` via `pi-antigravity`) remain active alongside 9Router
  where authenticated on the device.
- Image generation uses the active runtime's available capability or supplied
  assets; in Pi, the tracked filtered `pi-antigravity` entry exposes
  `generate_image` via official `agy acp` when `agy` is logged in.
**Claude Code profile:** one native profile at `~/.claude`; run the installed `claude` binary directly. Do not add personal/work launchers or alternate config-directory profiles.
  The single-profile rule dates from 2026-07-29, but removing the switcher scripts did
  not remove the mechanism: on `Fantastico` a second profile at
  `~/.claude-accounts/personal/` survived until 2026-09-04 and still received session
  writes while carrying **no `settings.json` at all** — no `permissions.deny` for `.env`,
  no git-guard, no memory hook. Deleting a launcher is not deleting a profile.
  Cause established, so do not re-investigate: the user launched it by hand from another
  window with an explicit `CLAUDE_CONFIG_DIR`, no automation recreated it, and that
  profile was never logged in — its only transcript reads `Not logged in`, and the one
  session id it held also exists in full under `~/.claude`. Nothing was lost with it.
  What the episode proves is the shape of the hazard, not a breach. `ai-doctor`
  now warns when `CLAUDE_CONFIG_DIR` points away from `~/.claude`, when the active
  profile has no `settings.json`, and when `~/.claude-accounts` reappears.
  The other devices cannot be inspected from here, so the cleanup is carried by the
  repository rather than by hand: `install.sh` and `install-macos.sh` run
  `retire_claude_account_profiles` (deleting the `claude-kerja`/`claude-personal`
  stubs and the `/akun` command, reporting but never deleting a surviving profile
  directory, since it holds session transcripts), and `device-register` records a
  **Profil Claude Code** table so each committed `devices/<host>.md` answers
  "is this machine clean?" on its own. A device is only verified once it has
  re-run the installer and `device-register`.

## AI CLI availability
- CLI installation and login state are machine-local. Check `command -v` and
  each runtime's native status before use. Pi is optional; its absence does not
  affect OMP.
- **Gemini CLI: DELIBERATELY REMOVED** — user decision: the Gemini stack is used via **Antigravity (`agy`)**, not the `gemini` CLI. The `@google/gemini-cli` package has been `npm uninstall -g`'d. **DO NOT reinstall it.**
- ⚠️ **`~/.gemini/` IS STILL KEPT** even though the `gemini` CLI was removed — it holds `GEMINI.md` (symlink → `~/.config/ai/context/antigravity.md`, created by `ai-memory-link`), the global rules file agy reads (`adapters/antigravity.md`; `~/.antigravity/AGENTS.md` and `~/.gemini/antigravity-cli/*.md` are never read). **Deleting `~/.gemini` = breaking agy.**
- **Devin CLI: RETIRED** (owner decision 2026-12-24). **Do not reinstall or wire it.** Nothing removes it automatically; clean each device by hand, from another AI CLI, when the owner asks:
  1. Check: `command -v devin; ls -d ~/.config/devin ~/.local/share/devin ~/.devin`. No output means the device is clean.
  2. Uninstall: `devin uninstall --clean` (deletes login, settings, and session history for good). On a Mac with the Homebrew cask, also run `brew uninstall --cask devin-cli`.
  3. Repeat the check. Remove leftovers only after showing them to the owner; `~/.config/devin/skills` is a link, so unlink it and never delete its target.
  4. Run `device-register` to refresh `devices/<host>.md`.
  Until then a leftover Devin blocks every shell command it runs, because the Git guard no longer answers its old hook. Devin Desktop shares `~/.local/share/devin`. Seen earlier on `dot`, `rich`, and `ongkis-MacBook-Air`; `teman` is clean.
- **agy**: a flat native binary from the official installer, at `~/.local/bin/agy` on every registered device that has it. Check: `command -v agy && agy --version`.
- **9Router status:** verify the device-configured endpoint for Pi or OMP; do not infer its host or service state from shared memory.
- Optional Pi provider metadata, credentials, and sync status are independent
  from OMP. Inspect them only while troubleshooting a direct Pi session.
- In Pi, `generate_image` comes from the tracked filtered `pi-antigravity`
  package (`src/features/generate-image.ts`, official `agy acp`) when `agy` is
  logged in; elsewhere use the active runtime's available capability or report
  a missing capability instead of installing an unreviewed gateway.
- **Claude Code**: `web-perf` can use `chrome-devtools` MCP. Browser paths and permission settings are device-local. Verify the active runtime's available tools and browser before claiming coverage; do not infer either from a different machine.
- **Supabase CLI**: the house DB stack = PostgreSQL + Drizzle ORM + better-auth, self-hosted via Coolify. Don't adopt Supabase for new projects unless explicitly requested. The `~/.supabase/` folder **DOES NOT EXIST on Mac** (the old note saying "EXISTS but leftover/empty" is wrong for this machine). The `supabase-stack` skill is kept for reference and explicit Supabase projects.

## Pi catalog sync, psql via mise, `cuan` hardware
- `pi-9router-sync.service` is an optional Pi catalog adapter. Its endpoint comes
  from Pi's existing provider config; it does not start or configure the gateway.
- **PostgreSQL client via mise:** `psql` resolves to a mise shim and requires an active PostgreSQL version configured in mise before `psql`/`pg_dump`/`pg_restore` can run; verify with `psql --version` rather than `which psql`. Other tools in this section must be rechecked individually before use.
- **Hardware `cuan`**: full specs in [environment-devices-git.md](environment-devices-git.md) — don't duplicate. What matters for AI decisions: 4GB swap unused (no OOM), and **the MX150 2GB GPU is too small for a local LLM** → the AI load stays in the cloud.

## 9Router credential and restore boundary

- Pi and OMP authenticate through their own native mechanisms. Neither runtime
  imports the other's credential store; native Claude and Antigravity
  credentials must not be replaced with gateway credentials. Codex follows the
  9Router rule above.
- Pi's local `models.json` and OMP's local `models.yml` are not symlinks into
  dotfiles. Adapt the endpoint per device; do not hard-code another machine's
  tunnel into a synchronization helper.
- Catalog synchronization is metadata-only. A protected or unavailable catalog
  must fail without changing the last working file, exposing credentials or
  silently switching endpoints. An available catalog is not inference proof.
- Use the current OMP reference for role/model IDs; historical TASK-091 selectors
  do not override it. Preserve runtime sessions and local gateway data during
  configuration repair.

## Antigravity (`agy`) — the OFFICIAL install method
- **Official installer**: `curl -fsSL https://antigravity.google/cli/install.sh | bash` → then `agy install` (configures PATH + shell). Docs: https://antigravity.google/docs/cli-getting-started
- Verified directly: the URL returns **HTTP 200**, its content is a genuine bash script ("Antigravity CLI - Unix Bootstrapper Script"), `TARGET_DIR="$HOME/.local/bin"`, `BINARY_PATH="$TARGET_DIR/agy"`.
- **Not an npm package**, needs no Node. A flat native binary, directly named `agy`.
- Subcommands (verified `agy 1.6.1`): `agy install` · `agy update` · `agy login` · `agy logout` · `agy usage` · `agy models` · `agy acp` · `agy agents` · `agy plugin` · `agy changelog`.
- ✅ **The `cuan` machine uses the official installer**: `~/.local/bin/agy` = the real ELF binary, NOT a symlink anymore. The old binary `~/.local/bin/antigravity` has been DELETED. The "agy symlink silently disappears" problem can't recur.
- ⚠️ **The `agy` installer POLLUTES `~/.profile` + `~/.bashrc`**: it adds `export PATH="/home/ongki/.local/bin:$PATH"` (hardcoded home path). `~/.profile` is a SYMLINK to `dotfiles/home/profile` → that line gets committed & is BROKEN on Mac (`/Users/...`). Dotfiles already handles `~/.local/bin` portably (idempotent guard in `.bashrc`). **After every agy install/update: `git checkout home/profile` + remove the `# Added by Antigravity CLI installer` line from the shell rc.**
- Antigravity **replaces the Gemini CLI** (deliberately removed; do not reinstall, see above).
