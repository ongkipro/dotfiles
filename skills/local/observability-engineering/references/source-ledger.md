# Primary-Source Ledger

Last checked: 2026-12-26

Use this ledger as a retrieval index, not a frozen API reference. Before implementation, recheck the installed runtime, SDK, instrumentation packages, exporter/collector versions, semantic-convention stability, and current official documentation. Numeric limits, environment variables, package APIs, defaults, schema stability, sampling behavior, and provider capabilities are volatile.

## Open standards and OpenTelemetry

| Topic | Primary source | Status/use |
|---|---|---|
| OpenTelemetry specification index | [OpenTelemetry Specification](https://opentelemetry.io/docs/specs/otel/) | Normative cross-language API/SDK/data-model entry point; check each component’s status |
| Semantic conventions | [Semantic conventions index](https://opentelemetry.io/docs/specs/semconv/) and [General semantic conventions](https://opentelemetry.io/docs/specs/semconv/general/) | Release **`v1.46.0`** (2026-12-14, stabilizes `http.request.method` `QUERY`; prior **`v1.45.0`**, 2026-11-02; verified 2026-12-26); stability varies by convention group. `v1.45.0` promoted RPC spans & call duration metrics to Stable (gRPC, Apache Dubbo), RPC headers/trailers + K8s/container + JVM FD + hostmetrics attributes to RC, and renamed `db.client.connection.max` → `db.client.connection.limit`, `faas.time` → `faas.invocation.start_time`, `faas.invocation_id` → `faas.invocation.id`, `rpc.{request,response}.metadata.<key>` → `rpc.request.header.<key>` / `rpc.response.header.<key>` / `rpc.response.trailer.<key>` |
| Event format and naming | [Semantic conventions for events](https://opentelemetry.io/docs/specs/semconv/general/events/) | Event-name and event-structure guidance |
| Error recording | [Recording errors](https://opentelemetry.io/docs/specs/semconv/general/recording-errors/) | Cross-signal error conventions; recheck relevant protocol/database conventions too |
| Logs and severity | [Logs Data Model](https://opentelemetry.io/docs/specs/otel/logs/data-model/) | Stable logical fields, trace correlation, and normalized severity ranges when checked |
| Metrics data | [Metrics Data Model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/) | Metric streams, temporality, aggregation, and exemplars |
| Tracing and sampling | [Tracing SDK — Sampling](https://opentelemetry.io/docs/specs/otel/trace/sdk/#sampling) | Normative SDK sampling behavior and propagation implications |
| Resource identity | [Resource semantic conventions](https://opentelemetry.io/docs/specs/semconv/resource/) | Service, deployment, cloud, host, and process resource attributes; use only applicable stable groups |
| HTTP conventions | [HTTP semantic conventions](https://opentelemetry.io/docs/specs/semconv/http/), [HTTP spans](https://opentelemetry.io/docs/specs/semconv/http/http-spans/) | HTTP spans Stable (some size/`url.template` attributes still Development); index shows Mixed; pre-1.21 instrumentations migrate via `OTEL_SEMCONV_STABILITY_OPT_IN=http` / `http/dup` (accessed 2026-10-02) |
| Database conventions | [Database semantic conventions](https://opentelemetry.io/docs/specs/semconv/database/), [Database client spans](https://opentelemetry.io/docs/specs/semconv/database/database-spans/) | Client spans Stable (`db.system.name`, `db.namespace`, `db.operation.name`, `db.query.text`, `db.query.summary`); `db.query.parameter.<key>` and `db.response.returned_rows` Development/opt-in; `v1.45.0` renamed `db.client.connection.max` → `db.client.connection.limit`; migration via `OTEL_SEMCONV_STABILITY_OPT_IN=database` / `database/dup` (verified 2026-12-07) |
| RPC conventions | [RPC semantic conventions](https://opentelemetry.io/docs/specs/semconv/rpc/) | Spans & call duration metrics **Stable** in `v1.45.0` (gRPC, Apache Dubbo); headers/trailers RC (`rpc.request.header.<key>`, `rpc.response.header.<key>`, `rpc.response.trailer.<key>` replacing `*.metadata.<key>`) |
| GenAI conventions | [semantic-conventions-genai repository](https://github.com/open-telemetry/semantic-conventions-genai) (moved from [semconv/gen-ai](https://opentelemetry.io/docs/specs/semconv/gen-ai/)) | Standalone **`v0.1.0`** (2026-11-21, depends on semconv `v1.45.0`; `main` targeting `0.2.0`; status Development — recheck before pinning). Key changes: split `gen_ai.client.token.usage` into `gen_ai.client.inference.operation.input_tokens` and `gen_ai.client.inference.operation.output_tokens` (with `error.type` on failures); renamed `gen_ai.usage.cache_creation.input_tokens` → `gen_ai.usage.cache_write.input_tokens`; merged `invoke_workflow` into `gen_ai.invoke_agent.internal` (split from out-of-process `gen_ai.client.invoke_agent`, where `gen_ai.provider.name` is Conditionally Required) + new `gen_ai.agent.invocation.root` + inference span kind always `CLIENT`; `gen_ai.tool.definitions` is opt-in (sensitive); `gen_ai.tool.call.{arguments,result}`, `gen_ai.retrieval.documents`, `gen_ai.memory.records` marked unbounded in size; never synthesize fallback `gen_ai.conversation.id`; `gen_ai.usage.*` span attributes are non-additive across span types (aggregate via metrics); `gen_ai.client.inference.operation.details` event severity = DEBUG (`5`); added `gen_ai.{request,response}.service_tier`; MCP uses unprefixed `params._meta` (`traceparent`/`tracestate`/`baggage`) and `rpc.status_code`; pre-1.36 GenAI `OTEL_SEMCONV_STABILITY_OPT_IN` guidance removed (verified 2026-12-07) |
| OpenTelemetry JavaScript | [JS status](https://opentelemetry.io/docs/languages/js/) and [releases](https://github.com/open-telemetry/opentelemetry-js/releases) | **`v3.2.0`** / experimental **`v0.303.0`** (2026-12-16; prior `v3.1.2` / `v0.302.0`; `3.2.0` caps nested attribute depth at 64 and tightens traceparent/tracestate/baggage limits): **Traces, metrics, AND logs are Stable.** `@opentelemetry/api-logs` was **removed** and folded into `@opentelemetry/api@1.10.0` (`import { logs, SeverityNumber } from '@opentelemetry/api'`); `@opentelemetry/sdk-logs` is stable **`3.x`** (OTLP log exporters and `@opentelemetry/sdk-node` remain `0.3xx`). Minimum Node.js is **`>=22.15.0`** (Node 18/20 dropped; tested on Node 22/24/26). SDK `2.x` (maintenance to Oct 2027) **cannot coexist** with `@opentelemetry/api@1.10.0`. Unified `@opentelemetry/sdk-trace` replaced removed `@opentelemetry/sdk-trace-{base,node,web}`; Jaeger propagator/exporter, OpenTracing shim, and `AsyncHooksContextManager` were removed. Strict dual CJS/ESM `exports` maps break all deep imports (`@opentelemetry/*/build/...`, `<pkg>/package.json` → `ERR_PACKAGE_PATH_NOT_EXPORTED`). Check the lockfile before assuming v2 vs v3 (verified 2026-12-26) |
| Messaging conventions | [Messaging semantic conventions](https://opentelemetry.io/docs/specs/semconv/messaging/) | Producer/consumer/process spans, message attributes, and metrics; Development status when checked 2026-10-02 |
| OTLP transport | [OpenTelemetry Protocol](https://opentelemetry.io/docs/specs/otlp/) | Interoperable export protocol; implementation support still depends on installed components |
| Collector resilience | [OpenTelemetry Collector resiliency](https://opentelemetry.io/docs/collector/resiliency/) | Official guidance for queues, retries, backpressure, and delivery caveats; verify deployed Collector version |
| Distributed trace headers | [W3C Trace Context](https://www.w3.org/TR/trace-context/) | W3C Recommendation defining `traceparent` and `tracestate`; not an authentication mechanism |
| Distributed baggage | [W3C Baggage](https://www.w3.org/TR/baggage/) | Working Draft when checked; treat format/status as volatile and baggage as untrusted propagated metadata |

OpenTelemetry semantic conventions publish per-group stability and migration guidance. Do not cite the overall project as proof that a particular attribute or metric is stable.

## Reliability engineering

| Topic | Primary source | Use |
|---|---|---|
| SLI/SLO design | [Google SRE Workbook: Implementing SLOs](https://sre.google/workbook/implementing-slos/) | User-oriented SLI specifications, implementations, targets, and error budgets |
| SLO alerting | [Google SRE Workbook: Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) | Burn-rate and multi-window alert design; derive values for the project rather than copy examples blindly |
| Monitoring philosophy | [Google SRE Workbook: Monitoring](https://sre.google/workbook/monitoring/) | Signal usefulness, symptoms versus causes, and operational design |
| Error-budget policy | [Google SRE Workbook: Example Error Budget Policy](https://sre.google/workbook/error-budget-policy/) | Example decision policy, not a universal organizational contract |
| SLI/SLO terminology | [Google SRE Book: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) | Foundational distinction among indicators, objectives, and agreements |

Google SRE publications are official practitioner guidance, not formal standards. Adapt them to the product’s users, risk, ownership, and measurement quality.

## Security and privacy

| Topic | Primary source | Use |
|---|---|---|
| Application logging security | [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) | Data exclusion, sanitization, injection, protection, monitoring, and verification guidance |
| Sensitive-data handling in telemetry | [OpenTelemetry Handling Sensitive Data](https://opentelemetry.io/docs/security/handling-sensitive-data/) | Official project guidance for attribute processors, filtering, and data minimization; confirm component support |
| Trace-header threats | [W3C Trace Context — Security Considerations](https://www.w3.org/TR/trace-context/#security-considerations) | Risks from accepting and propagating trace metadata across trust boundaries |
| Baggage threats | [W3C Baggage — Security Considerations](https://www.w3.org/TR/baggage/#security-considerations) | Privacy/security considerations for arbitrary propagated baggage; specification remains a Working Draft when checked |

These sources inform engineering controls but do not establish legal applicability, retention periods, or compliance. Route security policy to `application-security` and specification/jurisdiction traceability to `development-spec-suite`.

## Platform handoff starting points

These sources are intentionally not a product catalog. Load them only after the installed platform has been identified; the corresponding specialist owns implementation details.

| Platform | Official source | Canonical skill owner |
|---|---|---|
| Next.js App Router | [Next.js OpenTelemetry guide](https://nextjs.org/docs/app/guides/open-telemetry) and [Instrumentation guide](https://nextjs.org/docs/app/guides/instrumentation) | `nextjs-development`; baseline Next.js `16.5.1` (verified 2026-12-07) |
| Cloudflare Workers | [Workers Observability](https://developers.cloudflare.com/workers/observability/) | `cloudflare` and `workers-best-practices`; page updated 2026-08-03 when checked |
| Cloudflare Agents SDK | [Agents observability](https://developers.cloudflare.com/agents/runtime/observability/) | no owned skill (`cloudflare` routes product choice); current index links tracing and diagnostics channels and was updated 2026-08-04 when checked |
| Browser experience | [web.dev Web Vitals](https://web.dev/articles/vitals) | `web-perf`; it owns browser performance diagnosis and current thresholds |

Astro, database, authentication, queue, webhook, and other runtime hooks must be retrieved from their current official documentation through their canonical platform skill. Absence from this ledger is not permission to improvise an API.
