# Source ledger

Reviewed 2026-08-17; release and policy facts rechecked 2026-12-07. Prefer these primary sources over remembered syntax or third-party tutorials. GitHub documentation routes, Actions syntax, action inputs/releases, runner images, plan limits, billing, and security features are volatile: recheck the installed tool/action version and current official documentation before implementation. A source's example is not automatically appropriate for a repository's trust model.

## GitHub platform documentation

| Primary source | Use | Boundary |
|---|---|---|
| [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) | `on`, filters, permissions, jobs, `needs`, matrices, conditions, environments, defaults, timeouts | Recheck expression/context availability at the exact key and event |
| [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) | Event activity, ref/SHA behavior, default-branch restrictions, `pull_request`, `pull_request_target`, `workflow_run` | Event semantics are security-critical; do not infer ref behavior |
| [Contexts reference](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts) | Context fields and where expressions are allowed | Event/context values can be attacker-controlled even when documented |
| [Use `GITHUB_TOKEN` for authentication](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token) | Token behavior and job/workflow permissions | Repository/org defaults and fork policy affect effective authority |
| [Workflow commands](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands) | `GITHUB_ENV`, `GITHUB_OUTPUT`, multiline delimiter syntax, masking | Arbitrary values can inject through a colliding delimiter; use a file |
| [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) | Least privilege, full-SHA action pinning, script injection, secrets, third-party action review, self-hosted runner risks | Security baseline; repository-specific threat model still required |
| [Reusing workflow configurations](https://docs.github.com/en/actions/concepts/workflows-and-actions/reusing-workflow-configurations) | Reusable workflows, composite actions, templates, duplication choices | Follow current linked how-to pages for detailed syntax |
| [Reuse workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) | `workflow_call`, inputs, secrets, outputs, matrices, nesting, caller/callee permissions | Trace all callers and nested permission/secret flow |
| [Create a composite action](https://docs.github.com/en/actions/tutorials/create-actions/create-a-composite-action) | Composite metadata and step contract | Composite actions run in caller job authority/workspace |
| [Control workflow concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) | Group behavior, pending replacement, cancellation expressions | Concurrency is not approval, authorization, ordering, or rollback |
| [Dependency caching reference](https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching) | Cache matching, keys, restore keys, access restrictions | Cache is an optimization and poisoning boundary, not artifact transfer |
| [Store and share data with workflow artifacts](https://docs.github.com/en/actions/tutorials/store-and-share-data) | Upload/download, job handoff, retention, artifact digest behavior | Artifacts from untrusted producers remain untrusted |
| [Use secrets in GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) | Repository/org/environment secrets, fork behavior, masking | Redaction is not guaranteed for all transformed values |
| [OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect) | OIDC model and short-lived cloud authentication | Recheck provider-specific claims/audience and provider trust policy |
| [OIDC reference](https://docs.github.com/en/actions/reference/security/oidc) | Token claims, subject customization, request environment variables | Never construct claim conditions from memory |
| [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) | Protection rules, reviewers, branch/tag policy, secrets | Available rules depend on plan/repository; YAML name alone proves nothing |
| [Managing environments for deployment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) | Configuration and approvals | Repository settings are authoritative evidence |
| [Artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) | Provenance model and permission boundary | Attestation establishes provenance/integrity claims, not benign source |
| [Use artifact attestations](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations) | Current generation/verification workflow | Recheck current action inputs, permissions, and plan/public availability |
| [GitHub-hosted runners reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) | Labels, images, privileges, networking, limits, manifests | Images/specifications are moving platform facts |
| [Approving workflow runs from public forks](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks) | Fork approval queue and maintainer risk | Approval allows untrusted code to run; inspect changes first |
| [Monitoring and troubleshooting workflows](https://docs.github.com/en/actions/how-tos/monitor-workflows) | Run history, graph, logs, reruns, status | Distinguish no run, never-started job, cancellation, and step failure |
| [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | Current usage, storage, budgets, and blocking behavior | Never copy plan amounts/prices into durable guidance; they change |
| [GitHub Status](https://www.githubstatus.com/) | Current Actions/service incidents | Correlate incident window/component with observed run timestamps |
| [Dependabot options reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference) | `github-actions` package ecosystem and update proposals for pinned action references | Automation proposes updates; human review establishes trust |

## Official GitHub-maintained action and runner repositories

Always inspect the repository's current release and documentation before using an input. Pin workflow references to a verified full commit SHA even when the action is GitHub-maintained.

| Repository | Use |
|---|---|
| [actions/checkout](https://github.com/actions/checkout) | Checkout behavior, credential persistence, fetch depth, ref inputs |
| [actions/setup-node](https://github.com/actions/setup-node) | Node setup and built-in dependency caching behavior |
| [actions/setup-python](https://github.com/actions/setup-python) | Python setup and cache behavior |
| [actions/cache](https://github.com/actions/cache) | Cache action releases, inputs, outputs, and backend migrations |
| [actions/upload-artifact](https://github.com/actions/upload-artifact) | Artifact upload behavior, digest output, hidden files, release compatibility |
| [actions/download-artifact](https://github.com/actions/download-artifact) | Download/extraction behavior and artifact selection |
| [actions/attest](https://github.com/actions/attest) (replaces [actions/attest-build-provenance](https://github.com/actions/attest-build-provenance) for new workflows) | Build provenance and generic artifact attestation action (`actions/attest-build-provenance@v4.2.2` is now a wrapper) |
| [actions/runner-images](https://github.com/actions/runner-images) | Hosted image software manifests and rollout notices |
| [actions/runner](https://github.com/actions/runner) | Runner releases and issue evidence; platform docs remain the behavioral contract |

### Release snapshot (rechecked 2026-12-07 via `gh api repos/<repo>/releases/latest` and each `action.yml`)

Point-in-time only. Resolve the tag to a full commit SHA from upstream at pin time.

| Action | Latest release | `runs.using` | Behavior change worth knowing |
|---|---|---|---|
| [actions/checkout](https://github.com/actions/checkout/releases) | v7.0.1 | node24 | `v7.0.0+` (and backported to `v5.1.0`/`v6.1.0` on 2026-07-20): refuses fork-PR checkout under `pull_request_target`/`workflow_run` unless `allow-unsafe-pr-checkout: true`. v6: persisted credentials moved to a file under `$RUNNER_TEMP`. |
| [actions/setup-node](https://github.com/actions/setup-node/releases) | v7.2.0 | node24 | `v7.2.0` avoids GitHub API rate limits; `v7.1.0` added `mise.toml` support; `v7.0.0` added `cache-primary-key`/`cache-matched-key` outputs and cache-poisoning guidance. v6: automatic caching limited to npm. |
| [actions/setup-python](https://github.com/actions/setup-python/releases) | v7.1.0 | node24 | `v7.1.0` added `mirror`/`mirror-token` inputs; `v7.0.0` ESM migration. |
| [actions/cache](https://github.com/actions/cache/releases) | v6.1.0 | node24 | v6: ESM/package update; no input change noted in release notes. |
| [actions/upload-artifact](https://github.com/actions/upload-artifact/releases) | v7.0.2 | node24 | `v7.0.2` adds HTTP 429 `retry-after` handling; `v7.0.0` `archive: false` uploads one file unzipped. v6: Node 24, runner ≥ 2.327.1. |
| [actions/download-artifact](https://github.com/actions/download-artifact/releases) | v8.0.2 | node24 | `v8.0.2` adds HTTP 429 `retry-after` handling; `v8.0.0` digest mismatch errors by default (`digest-mismatch`), `skip-decompress`. |
| [actions/attest](https://github.com/actions/attest/releases) | v4.2.2 | node24 | Preferred for new workflows (`actions/attest-build-provenance@v4.2.2` is now a wrapper); supports SHA-2 subject digests and `GITHUB_ARTIFACTS_LIST`. Recheck permissions/inputs at use. |

## Platform changes (rechecked 2026-12-07)

| Source | Fact |
|---|---|
| [Node 20 is no longer available in GitHub Actions (2026-09-23)](https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/) | JavaScript actions run on Node 24; `ACTIONS_ALLOW_USE_UNSECURE_NODE_VERSION` opt-out removed; Node 24 unsupported on macOS ≤ 13.4 and ARM32 self-hosted runners. |
| Workflow Dependency Lockfiles (GA; preview 2026-10-14) | `gh actions-lock` writes `.github/workflows/actions.lock` pinning **direct and transitive** action dependencies to commit SHAs; Dependabot updates lockfile entries; enterprise/org/repo policy can enforce **Require lockfile**, complementing inline full-SHA pinning and immutable GitHub Releases. |
| Self-Repository Action Syntax (`$/`, 2026-07, runner `>= 2.336.0`) | `uses: $/path/to/action` and `uses: $/.github/workflows/ci.yml` resolve local actions and reusable workflows at the exact running commit without requiring `actions/checkout` (replaces workspace-relative `./`). |
| Immutable OIDC `sub` Claims | Default OIDC `sub` claims now include immutable numeric owner/repo IDs (`repo:owner@123456/repo@456789:...`) to prevent renamed/squatted org/repo token forgery. |
| Runner image lifecycle (`actions/runner-images`) | `ubuntu-22.04` / `ubuntu-22.04-arm` deprecated **2026-09-17** (brownouts Mar 23, Mar 30, Apr 6, Apr 13, 2027; full retirement **2027-04-17**). `ubuntu-26.04` / `ubuntu-26.04-arm64` manifests live; `macos-26` / `macos-26-intel` GA (`macos-13` retired Dec 2025). |
| [Actions policy: blocking and SHA pinning (2025-08-15)](https://github.blog/changelog/2025-08-15-github-actions-policy-now-supports-blocking-and-sha-pinning-actions/) | Allowed-actions policy can require full-SHA pinning; `!` entries block an action/version and are evaluated last. |
| [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) | Full-SHA pinning and workflow dependency lockfiles establish immutable action resolution; set default `GITHUB_TOKEN` to read-only contents; `pull_request_target` shares the default-branch cache; CodeQL can scan workflows. |

## Official GitHub CLI documentation

| Source | Use |
|---|---|
| [`gh workflow view`](https://cli.github.com/manual/gh_workflow_view) | Inspect the registered remote workflow |
| [`gh workflow run`](https://cli.github.com/manual/gh_workflow_run) | Deliberately dispatch a safe manual workflow |
| [`gh run list`](https://cli.github.com/manual/gh_run_list) | Find runs by workflow/event/ref/status |
| [`gh run view`](https://cli.github.com/manual/gh_run_view) | Inspect graph, fields, jobs, attempts, and failed logs |
| [`gh run watch`](https://cli.github.com/manual/gh_run_watch) | Observe a selected run and return its status |

The installed `gh ... --help` wins for flags supported by that local version.

## Third-party primary tooling

| Source | Use | Boundary |
|---|---|---|
| [rhysd/actionlint](https://github.com/rhysd/actionlint) (`v1.7.12`, checked 2026-12-07) | Actions-aware local/static workflow validation (`on.schedule[].timezone`, `environment.deployment`, `macos-26-intel`, YAML anchors, 25 `workflow_dispatch` inputs, `artifact-metadata`, `node24`) | Not GitHub-maintained and not hosted-behavior proof; use only if installed or accepted by project |
| [zizmorcore/zizmor](https://github.com/zizmorcore/zizmor) (MIT, `v1.33.1`, checked 2026-12-07) | Static security audit of workflows and actions (`v1.30` `self-repository` `$/` audit; `v1.31` `cache-mode` in `cache-poisoning` + `issue_comment` in `dangerous-triggers`; `v1.32` workflow lockfile support + root-aware collection ignoring vendored workflows; `v1.33` `dangerous-checkout`, lockfile-aware `impostor-commit`/`ref-confusion`, semver `dependabot-cooldown`; `main` post-`1.33.1` adds Git SHA-2 / 64-char SHA-256 OID support) | Not GitHub-maintained; findings need triage; use only if installed or accepted by project |

## Local examples inspected

These are point-in-time repository examples, not universal recommendations:

| File | Observed pattern | Do not infer |
|---|---|---|
| `.github/workflows/core-runtime.yml` | Narrow path triggers, read-only contents, SHA-pinned checkout with persisted credentials disabled, OS matrix | That every repository needs the same paths, OS set, action version, or no concurrency |
| `.github/workflows/development-spec-suite.yml` | Path triggers, read-only contents, ref-scoped cancellation, OS/runtime matrix, SHA-pinned official actions | That every job is safely cancellable, every matrix needs all combinations, or these versions remain current |

Project scripts, supported platforms, repository Actions settings, rulesets, environments, runner inventory, and observed hosted runs remain the source of truth.
