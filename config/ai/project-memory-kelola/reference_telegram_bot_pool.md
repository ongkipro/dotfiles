---
name: reference_telegram_bot_pool
description: Telegram bot token stock (pool) feature — instant claim + Telegram limits
metadata: 
  node_type: memory
  type: reference
  originSessionId: 870b6145-c08c-4c8e-977c-8b5e01adcffd
---

Telegram bot stock (live ~2026-06-27): table `telegram_bot_pool` (token encrypted with AES-256-GCM via lib/crypto, status free/assigned). Superadmin adds tokens via `/app/superadmin`, tab **Telegram** (routes `/api/superadmin/telegram-pool` GET/POST/DELETE in superadmin.ts). An agent claims via `POST /api/workspaces/:ws/telegram/claim-pool` (telegram.ts) → takes 1 free → `tgSetMyName(agent name)` + setMyDescription + setWebhook → writes the telegram_bot row (copies the pool ciphertext). Agent disconnect → pool entry returns to free.

Important Telegram limits: **a bot's @username CANNOT be changed** (permanent) — only the **display name** can, via Bot API `setMyName` (6.7+). Bots can ONLY be created by a human via @BotFather (no auto-create API). ~20 bots per Telegram account. Helpers in lib/telegram.ts: tgGetMe/tgSetWebhook/tgSetMyName/tgSetMyDescription. UI button "Pakai bot instan" in TelegramSection (settings-sections.tsx).
