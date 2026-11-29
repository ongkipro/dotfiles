## Runtime adapter — Pi

- Runtime facts: loaded via `pi()` `--append-system-prompt` plus device-local `~/.config/ai-local/device.md`. Pi owns models, providers, auth, and sessions; CORE boundaries and evidence rules still apply.
- Shared stack: `config/pi/settings.json` owns package pins, `reviewer` (Sol), `oracle`/`advisor` (Carbon), and `/review`; `dotsync` applies it via `pi-9router-restore` (device keeps default model/extras). Adding/re-pinning a package is the extension review point (`config/pi/README.md`).
- One MCP owner per device: built-in MCP and `pi-mcp-adapter` both register `/mcp`. With the adapter, set `"extensions": ["-builtin:mcp"]` and `"defaultTools": ["+codemode"]`. Servers come from `~/.pi/agent/mcp.json` (`ai-mcp-sync`).
- Install: pi.dev managed install only (never `npm i -g`); migrate via `pi-managed-migrate`, update via `pi-update-safe` (`config/pi/README.md` § Installation).
- Review pairing: reviewer never shares implementer family (Opus/Sonnet → Gemini 4 Carbon/Sol; Gemini → Opus/Sol; Sol → Opus/Carbon); `/review` applies it; never self-review.
- `/goal --tokens <budget> <objective>` is TUI-only; limits are not dollar caps.
- No dotfiles hooks; `cc-safety-net` guards destructive commands and secret reads, without replacing Paduka Ongki's approval gates.
