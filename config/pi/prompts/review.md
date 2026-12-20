---
description: Independent cross-family review via AGY Neon or Claude Sonnet
argument-hint: "[target: staged | <ref> | <path> | plan] [focus]"
---
Review only. Target and focus: ${@:-uncommitted changes; correctness, edge cases, security and missing tests}.

1. Read `cross-cli`. Resolve the actual implementer family, not the current Pi host. Ask if unknown or mixed. Claude → `claude` (AGY Neon High); Gemini → `gemini` (Claude Sonnet); GPT/Codex → `gpt` (Sonnet) or `gpt-neon` if Neon requested. Never self-review or use a fixed subagent for this command.
2. Inspect `git status --short` and `git diff HEAD` by default; use `git diff --cached` for staged, `git diff <ref-or-range>` for a ref/range, narrow by path when requested, or use the requested plan. Include relevant untracked files explicitly. Exclude unrelated changes and secrets. Stop on empty target. Prepare one private temporary text packet under 61,440 bytes; ask to narrow if larger.
3. Run `ai-ask review FAMILY --attach PATCH -- "requirement, invariants, focus; give P0/P1/P2 findings and verdict"` once with resolved values. Remove only your temporary packet afterward. Stop and report any error, quota issue or incomplete review; never switch silently.
4. Verify findings against the code and reproduce when cheap. Report in casual Bahasa Indonesia: route, target, confirmed/rejected/unverified findings with file:line, and verdict. Propose fixes without editing the target.
