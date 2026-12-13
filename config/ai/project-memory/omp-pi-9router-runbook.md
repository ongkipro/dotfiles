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
    apiKey: "!secrets-env get NINEROUTER_REMOTE_KEY"
    authHeader: true
    discovery:
      type: proxy
```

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
omp -p --model 9router/cc/claude-sonnet-5-5 --config /tmp/nofb.yml \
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
6. Model rows (current: GPT-6.3 Astra since 9Router 0.6.2). Pi follows on its
   own: `dotsync` pulls `config/pi/settings.json` (`oracle` and cycling list),
   `pi-9router-restore` applies it, and `pi-9router-sync.timer` lists the row.
   OMP and Codex are device-owned and never synced. In `~/.omp/agent/config.yml`,
   set `advisor: 9router/cx/gpt-6.3-astra:high`, put
   `9router/cx/gpt-6.2-astra:high` first in the `advisor` fallback chain, then
   run `omp models refresh 9router`. For Codex, re-apply Codex on the 9Router
   dashboard's CLI Tools page so it rewrites the model catalog. Check each
   runtime with one live read through `cx/gpt-6.3-astra`.

Related: [[pi-9router-setup]], [[pi-9router-models-compaction]].
