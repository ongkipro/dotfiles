---
name: geraicuan-repo-layout
description: GeraiCuan (ongkipro/geraicuan) local layout after the 2026-12-07 consolidation; where unfinished work lives (wip/* branches).
metadata:
  node_type: memory
  type: project
---

# GeraiCuan — repo layout (consolidated 2026-12-07)

- One local folder: `~/Projects/geraicuan` on `main` (`github.com/ongkipro/geraicuan`). No sibling worktrees.
- Project is parked (not in active use). `main` CI runs on push; check deploy wiring before pushing.
- Unfinished, untested work from the old worktrees is archived on GitHub as `wip/<name>` branches, each a snapshot commit on an older base:
  - backend features: `wip/w-t281` (shipment cancel), `wip/w-t282` (Mengantar live reconciliation), `wip/w-t286` (auth hardening), `wip/w-t278` (metrics fixes);
  - UI redesign iterations: `wip/t144-numbers` is the latest (contains t143/numbers work); `blue-ui`, `settings`, `timezone`, `phase12-admin-patterns` are older overlapping iterations;
  - `wip/brand`, `wip/integrate-20261029`: delivery notes only.
- To resume: branch from `main`, then cherry-pick or port from the `wip/*` branch; expect conflicts and rerun tests.
- `landing-page` remote branch diverged from `main`; do not merge.
