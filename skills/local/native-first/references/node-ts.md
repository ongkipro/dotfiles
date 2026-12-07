# Node + TypeScript — native-first

Modern Node absorbed most of the classic dependency list. If a tutorial tells you to install it, check the year.

## Don't install it; Node already has it

Supported LTS lines (late 2026): **Node 26** Active LTS, **Node 24** and **Node 22** Maintenance LTS (Node 18 and Node 20 are EOL).

| Reaching for… | Use instead (Node 22 / 24 / 26 LTS) |
|---|---|
| ts-node, tsx *(scripts & `node --test`)* | native TypeScript type stripping (default in Node 22.18+/24/26 for erasable TS; still run `tsc --noEmit` for type checking) |
| axios, node-fetch, got | global `fetch`, `Request`, `Response`, `Headers`, `FormData` |
| request-timeout wrappers | `AbortSignal.timeout(ms)` — pass as `{ signal }` |
| jest, mocha, chai | `node:test` + `node:assert` (`node --test`) |
| nodemon | `node --watch` |
| dotenv | `node --env-file=.env` |
| npm-run-all / script runner wrapper *(single script)* | `node --run <script>` |
| minimist, yargs *(simple CLI flags)* | `util.parseArgs` |
| chalk, kleur, picocolors | `util.styleText` |
| better-sqlite3, sqlite3 *(lightweight local DB/cache/tests)* | `node:sqlite` (`DatabaseSync`) |
| path-matching libs *(simple routes)* | global `URLPattern` (Node 24+) |
| uuid | `crypto.randomUUID()` |
| bcrypt *for hashing tokens* | `node:crypto` `scrypt`/`timingSafeEqual`. (For **user passwords**, a real KDF lib is fine — but if you're on better-auth, it already handles this. See `data.md`.) |
| lodash.clonedeep | `structuredClone()` |
| lodash groupBy / chunk | `Object.groupBy`, `Array.prototype.at/flat/toSorted/toReversed` |
| moment, date-fns | `Intl.DateTimeFormat` (timezone-aware, e.g. `Asia/Jakarta`); Node 26 Active LTS also enables global `Temporal` (server/Node only — Safari still lacks browser Baseline support) |
| glob | `fs.promises.glob` (stable across Node 22/24/26 LTS) or `fd` in a script |
| rimraf | `fs.promises.rm(p, { recursive: true, force: true })` |
| p-limit for simple cases | `Promise.all` / `Promise.allSettled`; batch by slicing |
| an event emitter class | `node:events` `EventEmitter`, or `AbortController` for cancellation |
| a queue for one background job | `setTimeout` / a durable job in the DB. A queue is infra — don't add it for one task. |

## Still worth installing (don't be dogmatic)

`zod` (runtime validation at trust boundaries — this is rung 1 "explicitly needed", not bloat), a real DB driver, `sharp` for image processing. **House ownership:** [`cloudflare.md`](cloudflare.md) is the single owner of the Hono recommendation and threshold; apply that entry to web-standard Node handlers too.

## TypeScript discipline

- `strict: true`. No `any` — use `unknown` and narrow.
- Enable `erasableSyntaxOnly: true` (TS 5.8+) when running `.ts` natively in Node/Bun/Deno — it blocks runtime-emitting `enum`, namespaces, and parameter properties. (TypeScript 6.0 is the bridge release toward native Go TypeScript 7.0.)
- Don't hand-write types the source already exports: `z.infer<typeof schema>`, Drizzle's `$inferSelect`/`$inferInsert`, `typeof x[number]`.
- No barrel `index.ts` re-exporting everything — it wrecks tree-shaking and creates cycles.
- Types are free at runtime; **validation is not**. A TS type does not validate an API response. Parse it.

## Validation

`tsc --noEmit` → `node --test` (executes erasable `.ts` directly on Node 22.18+/24/26). One runnable check per non-trivial function (a branch, a parser, a money/auth path) — an `assert`-based test file, no framework, no fixtures.
