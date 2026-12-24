## Runtime adapter — OMP

- Runtime facts: OMP owns config, profiles, models, providers, fallbacks, bundled agents, auth, sessions, and updates. Dotfiles never wraps `omp`, sets `PI_CONFIG_FILES`, or installs OMP config; the tracked `config/omp/config.yml` is an intentionally empty reference (no role graph). Native defaults impose no required model/provider/reasoning level; named models in older docs are examples.
- Orchestration is yours to choose; CORE boundaries, evidence rules, and `ui-validation` still apply. New surfaces, material redesigns, reference-driven UI, or unsettled UX require `designer`/`vision` first (surface failure if unavailable); pure data/API wiring is exempt.
- OMP native memory stays off; verified lessons return only via `ai-learn`.
- No dotfiles hooks or `bash.patterns` backstop exist in OMP: CORE Git and approval rules rely on behavior alone.

### OMP autonomous repository goals

For an explicit OMP goal in a repository with `TASKS.md`, read `~/dotfiles/config/omp/GOAL-ORCHESTRATION.md` before dispatch. The goal is the destination; `TASKS.md` is the canonical execution queue, and repository evidence decides completion. Route by capability: discovery/research, implementation, visual design, correctness review, and sensitive/security review. Use any available capable model/provider in each lane. Material/reference UI requires the designer/vision capability before editing; small accepted-system fixes stay local with `ui-validation`. R0-R2 routine work uses the fast lane without ledger or review; R3/R4 or sensitive work (strict lane) requires review by a separate actual agent plus applicable delivery-ledger approval. Reviewer and implementer may use the same model/provider; record truthful provenance and never relabel self-review as independent. Product, scope, secrets and live-operation approvals remain. Committing and pushing remain explicit user actions.
