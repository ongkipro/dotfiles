---
name: pi-9router-setup
description: Pointer: Pi and 9Router ownership lives in shared memory and the tracked Pi adapter contract; credential-safe troubleshooting boundary
metadata:
  node_type: memory
  type: project
---

# Optional Pi and 9Router Reference

Ownership, restore behaviour and the credential boundary are owned by
[`environment-ai-runtimes.md`](../memory/environment-ai-runtimes.md) and the
tracked [Pi adapter contract](../../pi/README.md) (its ownership table says what
`pi-9router-restore` overwrites and what each device keeps). Dotfiles does not
install or start a gateway; catalogs, quotas, accounts and tunnel state are
device-local and are never restored from a remembered list.

A missing provider/model or a quota error is not permission to change services,
reconnect accounts, expose a listener, or re-enable a public tunnel. Credentials
are read only through `secrets-env`.

Compaction semantics: [[pi-9router-models-compaction]]. OMP and Pi wiring:
[[omp-pi-9router-runbook]]. Exposure lesson: [[pi-9router-autostart-incident]].
