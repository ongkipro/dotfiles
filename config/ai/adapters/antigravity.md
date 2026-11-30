## Runtime adapter — Antigravity (`agy`)

- Runtime facts: agy reads this from `~/.gemini/GEMINI.md` and owned skills from `~/.gemini/config/skills/`; its native rules, plugins, and MCP (`~/.gemini/config/mcp_config.json`) stay device-owned. `~/.gemini/` belongs to agy; never install `@google/gemini-cli`. How you work the task is yours to choose; the core's boundaries and evidence rules still apply.
- Hooks: `ai-hooks-install --runtime agy` wires `~/.gemini/config/hooks.json` with `config/ai/hooks/git-guard.sh` (`PreToolUse` on `run_command`: denies force-push and `--amend`, and force-prompts destructive refspecs); every other Git and approval rule in the core is enforced by your own behavior here.
