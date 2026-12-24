---
name: pi-9router-models-compaction
description: Pi compaction headroom semantics (reserveTokens); the summary is routed by the tracked agy-compaction extension; no live model catalog
metadata:
  node_type: memory
  type: project
---

# Pi Compaction Reference

Do not retain a live model catalog, account pool, quota, default model, or fallback
chain in memory. They drift independently of this file. See [[pi-9router-setup]]
and the [optional Pi contract](../../pi/README.md) for ownership.

The tracked `config/pi/extensions/agy-compaction.ts` runs Pi's own `compact()`
on an Antigravity model instead of the active one (`PI_COMPACT_MODEL` overrides,
`off` disables); when it is skipped or fails, Pi's default compaction on the
active model runs. Details: [Pi contract](../../pi/README.md). The
custom compact-free summarizer extension was never loaded by default and was
removed from dotfiles on 2026-11-02; `pi-9router-restore` deletes old copies.

## Durable debugging lesson

`reserveTokens` is reserved headroom, not a maximum context length. In the Pi
implementation observed during the original incident, compaction was triggered
when `contextTokens > contextWindow - reserveTokens`. An oversized reserve
therefore caused early compaction. Recheck the installed Pi implementation
before changing settings; do not infer current defaults or limits from this
historical formula.

When diagnosing compaction, distinguish the active model's context window,
headroom, retained recent tokens, and the summarizer's output limit. Verify with
an actual local compaction event before claiming a fix. Do not invoke a paid
provider or access credentials without the relevant authorization.
