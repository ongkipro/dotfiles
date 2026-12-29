---
name: omp-pi-9router-runbook
description: How OMP and Pi connect to a device-local 9Router; OMP needs only a five-line provider on upstream defaults, how 9Router reports rate limits, account rotation, and the check that separates a client problem from a quota problem
metadata:
  node_type: memory
  type: project
---

# OMP and Pi through 9Router: configuration runbook

Device-local facts (URL, key, accounts) stay in each runtime's own files and in
`secrets-env`. This records the shape that works and why, so a future device or
upgrade does not rediscover it.

## How 9Router reports a rate limit (observed 0.5.112)

When Anthropic answers **429**, 9Router locks that account for the model for a
short, doubling window (2 s → 4 s → 8 s → 16 s observed), tries the next
account, and when every account is locked returns **HTTP 503** with the body
`[claude/<model>] [429]: …` and a `retry-after` header equal to the lock. It
also passes the hint in prose: `reset after Ns`. Over seven days of logs the
longest lock was 16 s; 41% of locks were longer than 5 s.

Diagnostic rule: a `503 … [429]` from 9Router is **not** a gateway fault and
not a client bug; it is the upstream rate limit surfacing through the gateway.
`401 Invalid API key` is a different problem (gateway key or expired upstream
token). No 403 appeared in the period reviewed.

## OMP (verified 2026-10-31, OMP 18.13.3): upstream defaults plus one provider

Lesson: do not tune OMP. An earlier `~/.omp/agent/config.yml` carried 21 model
roles, 19 fallback chains, `retry.maxDelayMs: 5000` and per-model transport
overrides, each a guess added after a symptom. The drops that prompted them came
from one of those guesses. Upstream defaults are `retry.maxRetries: 10` and
`retry.maxDelayMs: 300000`, and `retry.rateLimitWalksChain: false`.

`retry.maxDelayMs` is a **give-up ceiling**, not a sleep cap. OMP honours the
gateway's `retry-after` and, when the requested wait exceeds the ceiling, fails the
request at once. With the custom 5000 ms every 9Router lock longer than 5 s read
as a dropped session, and 41% of locks were longer than 5 s (longest seen: 16 s).
The default 300 000 ms covers all of them. A synthetic gateway mirroring 9Router's
503/`retry-after` shape confirmed the rule: a 70 s lock failed in 2 s at 5 000 and
60 000 ms and completed at 73 s with 120 000 ms. Dotfiles therefore tracks **no**
OMP override: a device's `~/.omp/agent/config.yml` is OMP-owned (model roles and
fallbacks chosen on that device) and must never carry a `retry.maxDelayMs`.

The whole provider declaration, in `~/.omp/agent/models.yml` (device-local, mode
0600, never linked):

```yaml
providers:
  9router:
    baseUrl: <device 9Router /v1 URL>
    authHeader: true
    discovery:
      type: proxy
```

Next to `baseUrl`, `apiKey` holds the string `!secrets-env get NINEROUTER_REMOTE_KEY`, in
quotes. It is described here because `ai-recall` leaves out notes that show a key with a value.

This follows OMP's documented custom-provider shape: `discovery: proxy` lists the
gateway's models and derives each one's API from its advertised endpoint types.
Verified with default settings and `retry.modelFallback: false` (so success cannot
come from native Anthropic): `omp models 9router` listed all 14 gateway models; a
file-read tool roundtrip passed on Sonnet 5.5, Opus 5.5, Fable 5.1, Haiku 4.5, Sol
6.1 and Terra 6.1; `:off`, `:minimal` and `:high` efforts all completed; six
parallel Sonnet and Opus requests passed 6/6 in about 5 s. The earlier
`modelOverrides`, `api: openai-completions` per model, `disableStrictTools` and
`supportsStrictMode: false` were not needed (they survive as history in
`config/omp/9router-compat.yml`). `omp-9router-claude-test` stays as a
credential-free wire regression and skips with PARTIAL where `omp` or PyYAML is
absent.

History (merged from the former wire-fix record, Codex run
`RUN-20261028T203549Z-2e1c5b55`): OMP's Claude path first failed against 9Router
while Pi worked on the same gateway, which pointed at the request transport, not
the models; the fix then was the chat-compatible endpoint. `omp-9router-claude-test`
runs the real `omp` binary against a synthetic chat-compatible gateway and asserts
wire shape, reasoning effort and tool-history replay; it does **not** reproduce a
live result, so re-test live before relying on one.

Repeat the live check after an OMP or 9Router upgrade:

```bash
printf 'retry:\n  modelFallback: false\n' > /tmp/nofb.yml
omp -p --model 9router/cc/claude-sonnet-5-6 --config /tmp/nofb.yml \
  'Read marker.txt with your read tool and reply with only its exact line.'
```

Related hazard: `~/.omp` must live on the SSD. It was a symlink to `/data/ai/omp`
and OMP failed to start (`mkdir ~/.omp/natives: ENOENT`) whenever the HDD was not
mounted. Task isolation (`task.isolation.enabled`) copied whole projects into
`~/.omp/wt`, about 1.3 GB each; it is off by default.

## Pi (verified 2026-10-30, Pi 1.4.0)

Pi needed no change. Its provider in `~/.pi/agent/models.json` uses the same
`openai-completions` surface on `<9router>/v1`; its default
`retry.provider.maxRetryDelayMs` is 60 000 and `retry.maxAgentDelayMs` 60 000,
so every observed lock fits. Pi still records the same 429/503 events in its
sessions; it simply waits them out. Catalog sync is the tracked
`bin/pi-9router-sync.js` (hourly `pi-9router-sync.timer`); the tracked seeds are
`config/pi/settings.json`, `models.template.json` and `pi-fff.json`, restored by
the optional `pi-9router-restore`.

## Gateway side

- Keep at least **two active Claude accounts** so a lock on one rotates to the
  other; with one account every 429 becomes a client-visible wait. Account
  status lives in the 9Router UI/DB, not in dotfiles. A deactivated account
  shows no error in the gateway log; check `isActive` before blaming clients.
- `providerStrategies.claude.fallbackStrategy: round-robin` with
  `stickyRoundRobinLimit: 1` was in force during the verified runs.
- Local listener `127.0.0.1:20128`, tailnet exposure via `tailscale serve`
  only; never a public tunnel ([[pi-9router-autostart-incident]]).
- Upgrade (verified 0.5.131 → 0.6.1 → 0.6.2, 2026-12-12/13): `npm pack` the new version
  and diff it against the installed one first. The `systemd --user` unit runs
  `app/custom-server.js` with `NODE_PATH` on `~/.9router/runtime`, so a renamed
  entry point or changed `app/src/lib/db` needs a unit or backup plan. Back up
  with `sqlite3 ~/.9router/db/data.sqlite ".backup …/db/backups/pre-<ver>/data.sqlite"`,
  then `npm i -g 9router@<ver>` under the node that owns the unit's path.
  npm `allow-scripts` blocks the postinstall hook; that is fine when
  `~/.9router/runtime` already holds the SQLite deps, and it also keeps the tray
  runtime off. Restart the unit, because the old process otherwise keeps
  serving deleted files. Then check the listeners (loopback + tailnet only),
  `/v1/models`, one `cc/` and one `cx/` completion, `pi-9router-sync.service`,
  and the OMP live check below.
- Codex client-version gate (2026-12-13): the ChatGPT Codex backend serves
  `gpt-6.3-astra` only to Codex clients ≥ 0.177.1; older ones get `400 … not
  supported when using Codex with a ChatGPT account`
  (`model_not_in_accessible_catalog`). 9Router sends a hard-coded
  `codex_cli_rs/<version>` (0.6.1: `0.167.1`; 0.6.2: `0.177.1`, and it lists
  `cx/gpt-6.3-astra` and `[1m]` natively). When a newer GPT row is refused this
  way, compare `grep -rhoE 'let [a-z]="0\.1[0-9]{2}\.[0-9]+"'` in
  `app/.next-cli-build/server/chunks` with the required client version before
  blaming accounts. A local stopgap (sed the version in the chunks, back them up
  first, plus a kv `customModels` row such as `cx|gpt-6.3-astra|llm`) bridged
  0.6.1 for a day and was removed on the 0.6.2 upgrade, because `npm i -g` drops
  the sed and the custom row duplicates a built-in one. Consumers of 6.3 Astra:
  Pi `oracle` and the cycling list (`config/pi/settings.json`), the OMP
  `advisor` role (fallback `cx/gpt-6.2-astra` first), and a row in Codex's
  `~/.codex/9router-fantastico-model-catalog.json`. After the gateway gains a
  row, run `omp models refresh 9router` with a normal stdin: under `</dev/null`
  the `!secrets-env` key command fails, and OMP reports "No models available".
- `token_revoked` / "refresh token already used" on every `codex` connection
  means re-login in the 9Router dashboard; it began 2026-12-06, before the 0.6.1
  upgrade, so the upgrade did not cause it.

## What a future device needs

1. 9Router running and reachable; `curl …/v1/models` returns 200.
2. OMP: leave settings at upstream defaults; add only the `9router` provider above
   to its own `models.yml`; run `omp models 9router`.
3. Pi: provider entry on `/v1` with `openai-completions`; defaults are fine.
4. Two or more upstream accounts connected in 9Router.
5. Run the live check above with fallback disabled, then `omp-9router-claude-test`
   and `omp-runtime-report`.
6. **Per-device sync (9Router 0.6.5 / Claude 5.6 / 29-model catalog, 2026-12-22)**:
   - Active 9Router rows (`29`): `cc/` (5) `claude-{opus,sonnet}-5-6`, `claude-fable-5-2`, `claude-haiku-5-5`, `claude-opus-4-8`; `cx/` (14) `gpt-6.3-astra` (`272K`), `gpt-6.2-sol` (`500K`), `gpt-6.2-astra` (`272K`), `gpt-6.1-terra` (`500K`), `gpt-6-luna` (`272K`), `[1m]` variants (`1.05M` Astra/Sol, `872K` Luna), and 5 `*-review` rows; `oc/` (10 free rows). Disabled: `cc/claude-{opus,sonnet}-5-5`, older `cc/` 4.x/5.x, `cx/gpt-6.1-sol`, `cx/gpt-6-astra*`.
   - **Dotfiles**: `git -C ~/dotfiles pull --ff-only && ai-memory-link && skill-update`; confirm `<9Router /v1 URL>/models` returns HTTP `200` (`29` rows).
   - **Pi (`1.11.0`, `pi-subagents@0.91.0`)**: back up `~/.pi/agent/{settings,models}.json`; run `pi-update-safe --all`, `pi-9router-restore` (retires `5-5`/`6.1-sol`, drops stale `750000` reserve on 272K Astra, sets `200000` on 500K Sol/Terra & `700000` on 1M `cc/*`, repins `pi-subagents@0.91.0`), `pi install npm:pi-subagents@0.91.0`, `node ~/dotfiles/bin/pi-9router-sync.js` (`official: pi catalog`, 14 `cx/` with full compat). Update local `defaultModel` if it still names `5-5` (e.g. `cc/claude-opus-5-6`); on Linux (`dot`), verify `pi-9router-sync.timer`.
   - **OMP (`19.8.9`)**: back up `~/.omp/agent/config.yml`; swap `cc/claude-{opus,sonnet}-5-5` → `5-6` and replace disabled `cx/gpt-6.1-sol`/`6-astra*`; run `omp update && omp update --plugins` (or `bun add -g @oh-my-pi/pi-coding-agent@latest` with mise `bun >= 1.4.4` ahead of `~/.bun/bin`); refresh under PTY (`script -qec "omp models refresh && omp models 9router" /dev/null` on Linux; `script -q /dev/null omp models refresh` on macOS).
   - **Codex (`0.179.0`)**: back up `model_catalog_json` (`~/.codex/backups/`, `0600`); keep the 9 active non-review `cx/` slugs with 0.6.5 `context_window`/`max_context_window` (`272000` Astra/Luna, `500000` Sol/Terra, `1050000`/`872000` `[1m]`); verify `model` & `default_subagent_model` in `~/.codex/config.toml` are active. If `codex exec` logs `Failed to refresh token` while `model_provider = "9router"`, archive stale `~/.codex/auth.json` to `~/.codex/backups/` (`0600`).
   - **Other CLIs & checks**: add `5-6` `modelSettings` (drop disabled `cc/*-5-5`) in `~/.claude/settings.json`; update `agy` (`1.6.2`), `mise up` (keep Node `24` & `actionlint` pinned), global npm (keep `typescript@6` for `pi-lsp`), then run `device-register`. Verify live read-tool roundtrips (`cc/claude-opus-5-6` in Pi & OMP with `modelFallback: false`), `codex exec` (0 refresh errors; `-s danger-full-access` on Linux), `pi-9router-restore-test`, `ai-policy-lint`, `ai-doctor`, `secrets-env check`.

Related: [[pi-9router-setup]], [[pi-9router-models-compaction]].
