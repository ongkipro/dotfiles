# Development Kit Reference Map

Use this as an ownership map for a canonical pack or an explicitly supplied
worked example. File names describe suite artifacts, not a requirement to
generate every file. Open only the smallest activated artifact.

| Concern | Reference artifact | Canonical operating owner |
|---|---|---|
| Business outcomes and commercial constraints | `01-BRD.md` | business sponsor; `product-intelligence` when facts are unresolved |
| Product behavior and NFRs | `02-PRD.md` | product owner; `prd-taskbreaker` for standalone accepted planning |
| Component behavior and technical trade-offs | `03-TECHNICAL-DESIGN.md` | framework/domain specialist |
| System and trust boundaries | `04-SYSTEM-ARCHITECTURE.md` | architecture owner; `development-spec-suite` for pack governance |
| Relational model and lifecycle | `05-DATA-MODEL.md` | `postgres-drizzle` when PostgreSQL/Drizzle is selected (`supabase-stack` when Supabase is selected) |
| Tenant isolation | `06-TENANT-ISOLATION.md` | `application-security` plus data owner |
| Identity and authorization | `07-IAM-RBAC-ABAC.md` | `application-security`; `better-auth-security` only in a Better Auth project |
| Hostname and custom-domain routing | `08-DOMAIN-ROUTING.md` | selected platform/framework owner (`cloudflare-for-saas` for Cloudflare multi-tenant custom hostnames/root domains/O2O; `hydrogen-development` for `<brand>` vs `checkout.<brand>` Shopify split) plus `application-security` |
| Shopify store operations and Admin GraphQL sync | repository operations / `03-TECHNICAL-DESIGN.md` | `shopify-development` (platform/CLI 5.x/Admin API); `hydrogen-development` for Hydrogen/Oxygen code & CI/CD |
| REST contract | `09-API-SPECIFICATION.md` | `openapi-spec` |
| Design tokens, components, accessibility, brand, and white-label primitives | `10-DESIGN-SYSTEM-WHITELABEL.md` | `design-taste` or `admin-dashboard` for direction; `shadcn-ui` for React implementation |
| Billing and payments | `11-BILLING-PAYMENTS.md` | the exact provider owner: `autolaris-h2h` for AutoLaris channels; any other provider (including Stripe, DOKU, senangPay) has no owned skill and follows its official docs |
| Shipping, courier selection, tracking, and COD settlement | `17-UX-FLOWS-SCREEN-CONTRACTS.md` plus the fulfilment owner | `mengantar-api` for multi-courier aggregation, `autolaris-h2h` for AutoLaris Create Resi and Cek Ongkir |
| Security architecture | `12-SECURITY-ARCHITECTURE.md` | `application-security` |
| Privacy and compliance | `13-COMPLIANCE-PRIVACY.md` | qualified privacy/legal owner; engineering controls via relevant specialist |
| Reliability and recovery | `14-SLA-DRP.md` | service owner plus `observability-engineering` |
| CI/CD and migrations | `15-DEVOPS-CICD-MIGRATIONS.md` | `github-actions` for GitHub CI; `postgres-drizzle` for database migration |
| Telemetry and rate limits | `16-OBSERVABILITY-RATE-LIMITING.md` | `observability-engineering` plus `application-security` |
| User journeys, screen inventory/contracts, states, permissions, responsive transformations, and UX acceptance | `17-UX-FLOWS-SCREEN-CONTRACTS.md` | `admin-product-ux` for admin/CMS; `storefront-ux` for commerce; relevant product owner otherwise |
| Indonesia worked example and Indonesia/Malaysia applicability | `INDONESIA-MARKET-ENGINEERING-GUIDE.md` plus [adaptive market overlay](market-engineering.md) | qualified domain owner plus current official sources, only for activated concerns |
| Pack applicability | `CONTEXT-RECORD.md` | `development-spec-suite` |
| Execution trace | `TASKS.md` | `prd-taskbreaker` for task contracts; repository delivery owner after promotion |

## Implementation owners by stack

Route to the owner of the installed stack; the full domain list is the
[skill index](../../README.md).

| Stack or concern | Owner |
|---|---|
| Astro | `astro-development` |
| Next.js App Router | `nextjs-development` |
| Commerce storefront code | `storefront-development`; Hydrogen also `hydrogen-development` |
| Cloudflare Workers code | `workers-best-practices`; state `durable-objects`; code execution `sandbox-next` |
| Zero Trust / Access | `cloudflare-one` |
| Bot protection on forms | `turnstile-spin` |
| Motion and 3D | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-utils`, `gsap-performance`; 3D `threejs` |
| Diagrams | `mermaid-diagram` |
| pSEO generation and indexing pipeline | `automated-traffic-pipeline` |
| Ad conversion signals | `meta-ads-signal-engine`, `google-ads-signal-engine`, `tiktok-ads-signal-engine`; Hydrogen `hydrogen-headless-tracking` |

Cross-cutting owners any lane may activate:

| Concern | Owner |
|---|---|
| Hard reasoning, root-cause deduction | `chain-of-thought` |
| Callers, dependencies, change impact | `codebase-navigation` |
| Platform-native choice, current docs, smallest check | `native-first` |
| Bloat and safe deletion review | `lean-code-review` |
| Session recall and verified lessons | `continuous-learning` |
| Text meaning and owner dialogue; copy rules; multi-asset pipeline | `writer`; `copywriting`; `content` |
| Deploy: Vercel; Ubuntu VPS; Vultr provisioning | `vercel`; `vps-deploy`; `vultr` |
| Team tasks and IDR expense ledger | `dottask` |

## Extraction labels

Label each extracted item before reuse:

- **Invariant** — technology-neutral safety or correctness property; still verify against the target threat model.
- **Candidate** — plausible pattern requiring a project decision and specialist review.
- **Illustrative** — fictional or arbitrary value; do not copy.
- **Current-source required** — law, tax, vendor API, regional availability, pricing, quota, certification, or market fact; retrieve again for the target context.

If a request spans several concerns, route the top-level accepted implementation through `full-stack-development`. Do not use this map to bypass product acceptance, repository authority, or specialist review.

## Professional engineering-kit concerns

Generic kits often prescribe one file per concern (`TESTING.md`, `THREAT-MODEL.md`,
`RUNBOOK.md`, `agents/<role>.md`). Map each concern to its existing home instead;
fill a section only when the concern applies.

| Concern | Standalone repository | Suite pack | Owner |
|---|---|---|---|
| Requirements, user stories, acceptance | `PRD.md` `REQ-*` with Given/When/Then | `02-PRD.md` | `prd-taskbreaker` |
| Quality attributes and performance budget | `PRD.md` "Quality attributes" | `NFR-*` rows | `prd-taskbreaker`; `web-perf` measures |
| Architecture and decisions | `ARCHITECTURE.md` (as built), `DECISIONS.md`, `docs/adr/` | `03`/`04` | `adr-record` for costly decisions |
| Code map (where code lives, searched before scanning) | `CODEMAP.md`; `codemap` renders it, `--check` gates, `--changed` lists updates | same | `full-stack-development` keeps it current; `codebase-navigation` reads it first |
| Threat model | `ARCHITECTURE.md` "Threats and controls" | `12-SECURITY-ARCHITECTURE.md` | `application-security` |
| Test strategy and definition of done | `AGENTS.md` "Test strategy", "Definition of done"; per-task Verification in `TASKS.md` | same | `testing-engineering` |
| Runbook, rollback, incident note | `OBSERVABILITY.md` "Runbook", `RELEASE.md` rollback, `BUILD-LOG.md` | `14-SLA-DRP.md`, `15-DEVOPS-CICD-MIGRATIONS.md`, `16-OBSERVABILITY-RATE-LIMITING.md` | deploy owner; `observability-engineering` |
| CI/CD | workflow files plus `RELEASE.md` | `15-DEVOPS-CICD-MIGRATIONS.md` | `github-actions` |
| Agent roles and workflows | skills routed by this kit; no persona files | same | `development-kit`, `cross-cli` for independent review |
| Roadmap | not created by default | `01-BRD.md` | `product-intelligence` when direction is open |

Persona agent files are deliberately absent: measured persona prompting showed
no consistent accuracy gain, and long always-loaded context files raised cost
without reliable success gains (sources in
`docs/research/development-kit-audit-2026-10-25.md`).
