---
name: reference_agent_space_scope
description: AI Agent space access scope model (single/multiple/all) + chokepoint
metadata: 
  node_type: memory
  type: reference
  originSessionId: 870b6145-c08c-4c8e-977c-8b5e01adcffd
---

Agent space access scope (live 2026-06-26): column `agentDefinition.accessScope` ("single"|"multiple"|"all", **nullable=legacy**) + `scopeSpaceIds` (JSON string array). SINGLE chokepoint `scopedSpaceIds(ctx)` in `backend/src/lib/agent/tools.ts` — used by all agent read tools (chat & scheduler via runner). Logic: all→every space in the ws; multiple→scopeSpaceIds; single→[homeSpaceId|scopeSpaceIds[0]]; null(legacy)→homeSpaceId?[it]:user-access.

The scope is **AUTHORITATIVE** (the agent reads across spaces even when the chatting user has no access). Creating/changing to multiple/all is **GATED to admin** (agent.ts create+patch). Old agents (accessScope null) are deliberately not backfilled → old behavior is kept. `homeSpaceId` remains the "home" where the agent writes/works autonomously.

UI: "Single/Beberapa/Semua" picker in `create-agent-dialog.tsx`. Note: the claude.ai MCP connector = a separate token surface, it does not follow this scope.
