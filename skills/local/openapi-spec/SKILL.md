---
name: openapi-spec
description: >-
  Write, review, or validate OpenAPI 3.1/3.2 specs from routes, code, or descriptions (Redoc/Swagger/codegen). Not API implementation, auth, or diagrams (mermaid-diagram). Triggers: buat openapi, api spec, swagger.
---

# OpenAPI Spec

Generate and validate an OpenAPI spec from a description or an existing codebase. The spec describes behavior the code has or will have; never invent endpoints, fields, status codes, or auth schemes that the routes or the user did not state.

## Version choice (verified 2026-12-07)

- Published lines: OAS **3.2** (3.2.0 on 2025-09-19, patch 3.2.1 on 2026-09-10) and **3.1** (latest patch 3.1.2, 2025-09-19). Patch releases only clarify text; tooling treats `3.1.0` and `3.1.2` alike, so write the `openapi` field as the patch you validated against.
- **Existing spec:** keep its version. Do not upgrade 3.0 → 3.1 or 3.1 → 3.2 as a side effect of `expand` or `review`.
- **New spec:** default to `3.1.x`, the line most generators, mock servers, and validators support. Choose `3.2.1` (`3.2.x`) only when it is needed and the project's toolchain (linter, docs renderer, code generator) is confirmed to support it.
- 3.2 additions worth choosing it for: the `query` HTTP method and `additionalOperations` for other methods; `itemSchema` for streaming sequential media (SSE, JSON Lines); reusable `components.mediaTypes`; Example Object `dataValue` (structured) and `serializedValue` (wire-formatted; `externalValue` is serialized); Discriminator `defaultMapping` and optional `propertyName`; hierarchical tags (`summary`, `parent`, `kind`); a top-level `$self` base URI; a `querystring` parameter location; Server Object `name`; OAuth 2.0 device authorization flow plus `oauth2MetadataUrl`, `deprecated`, and URI references on security schemes; and optional `description` plus `summary` on Response Objects. `3.2.1` also clarifies `prefixEncoding`/`itemEncoding` for arrays, path matching when variables contain `/`, `encoding/<name>/contentType` ABNF, and explicitly prohibits `in: cookie, style: form, explode: false` with arrays/objects and `style: form, explode: true` with arrays/objects in `application/x-www-form-urlencoded` / `multipart/*` encoding objects. Using any 3.2 feature makes the document 3.2-only.

Read only this file up front; open a reference when a step names it.

**Pick the path first:**
- `review` an existing spec → Rules for Good Schemas → Validation.
- `expand` → Endpoint Generation Guide → Validation.
- `generate` / `from-code` → Version choice → Base template → Endpoint
  Generation Guide → Rules → Validation → Stack Integration.

## Modes

- **`generate`** — create a new spec from an endpoint description or from structured `api-surface` Evidence extracted from a `.har`/`.saz` capture or web bundle via `black-magic`
- **`review`** — analyze and fix an existing spec
- **`expand`** — add new endpoints to an existing spec
- **`from-code`** — read route files and generate a spec from the code

## Base template

Start from `references/base-template.md` (info, servers, security scheme,
shared `Error`/`BadRequest`, one paginated list and one create endpoint as
shapes). Set `openapi:` to the patch you validated against.

## Endpoint Generation Guide

For every endpoint, make sure it has:
- `operationId` — camelCase, unique (used by code-gen)
- `tags` — group related endpoints
- `summary` — one short sentence
- `requestBody` with a full schema (if POST/PUT/PATCH)
- Responses: the success response plus every error the code can actually return (OAS: "expected to cover a successful operation response and any known errors"). Do not pad with codes the route never emits; use `default` for an undocumented error shape.
- `security: []` on operations that are intentionally public, so the global scheme does not imply auth that the route does not enforce
- Query/path parameters with type and default; list `limit` bounded by `maximum`
- Errors as RFC 9457 `application/problem+json`, `429` with `Retry-After` where the route is rate-limited, and `Idempotency-Key` on retried non-idempotent `POST` — see `references/http-api-design.md` (pagination, null vs absent, compatibility rules)

## Rules for Good Schemas

```yaml
# Use $ref for schemas that are reused
# Use required[] for mandatory fields
# Optional and nullable are independent in OpenAPI 3.1:
# omit a property from required[] when it may be absent
# include "null" in the JSON Schema type when an explicit JSON null is valid
# Use enum for limited values
# Use format: date-time, email, uuid for special strings

User:
  type: object
  required: [id, email, created_at]
  properties:
    id:
      type: string
      format: uuid
    email:
      type: string
      format: email
    role:
      type: string
      enum: [admin, user, viewer]
    created_at:
      type: string
      format: date-time
    deleted_at:
      type: [string, "null"]
      format: date-time
```

## Validation

OpenAPI 3.1 uses JSON Schema semantics: `nullable` is not an OpenAPI 3.1 Schema Object keyword. Use a type union such as `type: [string, "null"]` for explicit JSON null, and omit a property from `required` when it may be absent. See the current [OpenAPI 3.1 Schema Object specification](https://spec.openapis.org/oas/v3.1.2.html#schema-object).

Use a validator that actually exposes a CLI. Redocly CLI's documented `lint` command validates structure and applies configured API rules:

```bash
# Prefer the repository's installed dependency through its package manager.
npx @redocly/cli lint openapi.yaml

# Bundle a multi-file spec into one document for tools that need it.
npx @redocly/cli bundle openapi.yaml -o dist/openapi.yaml
```

Redocly CLI v2 (npm `latest` `2.87.0` on 2026-12-07) lints, bundles, and builds docs for OpenAPI 3.0, 3.1, and 3.2; basic 3.2 support landed in 2.3.0. Its old `preview-docs` command is gone; `preview` now previews a Redocly project, and `build-docs` still renders a single HTML file. Retrieve the current [Redocly lint command documentation](https://redocly.com/docs/cli/commands/lint) before adding CI flags. Spectral (`@stoplight/spectral-cli >= 6.17.0`, e.g., `6.17.1`) and Scalar (`@scalar/openapi-parser` / renderer) also validate and render OAS 3.2 if the project already uses them. The `@apidevtools/swagger-parser` library does not ship the `swagger-parser` executable previously shown here; use its programmatic API only if the project already depends on it.

## Stack Integration

### TypeScript types (Hono, Workers, any TS client)
**Maintenance-mode warning:** `openapi-typescript` entered maintenance mode on 2026-11-29 (`openapi-ts/openapi-typescript` PR #2888, no future updates) and does **not** support OpenAPI 3.2 features such as `query` or `itemSchema`. Keep it only in existing 3.0/3.1 repos; for new codegen setups or 3.2 specs, verify an actively maintained generator supports the target OAS version before adopting it.

```bash
# Existing 3.0/3.1 repos already using openapi-typescript only:
npx --no-install openapi-typescript openapi.yaml -o src/types/api.d.ts
```

### Next.js / Astro API routes
Use the spec as the contract — the endpoint implementation follows the spec, not the other way around.

### Redoc static docs
```bash
npx @redocly/cli build-docs openapi.yaml -o docs/api/index.html
```

## Output

- Save to `docs/openapi.yaml` or `openapi.yaml` at the root
- Include all schemas under `components/schemas`
- Group with consistent `tags`
- If large, split per domain: `openapi/users.yaml`, `openapi/orders.yaml`, merge with `$ref`

For **`review`** mode, check in this order and stop at real findings:

1. Lint passes (structural validity first).
2. Spec matches code: every route exists in the spec and vice versa; methods, path params, required fields, and status codes agree with the handlers.
3. Security: each operation's effective `security` matches what the route enforces.
4. Breaking-change risk when editing a published contract: removed paths or fields, newly required request fields, narrowed enums, or changed types. Call these out instead of folding them into a cleanup.

If the spec is already valid, consistent, and complete — say so and stop. Don't invent findings or demote style preferences into "problems" to make the review look useful. Zero changes is a valid review outcome.

## Sources (accessed 2026-12-07)

- OpenAPI Specification releases: <https://github.com/OAI/OpenAPI-Specification/releases> and version index <https://spec.openapis.org/oas/>
- OAS 3.2.1 text (Path Item `query`, `additionalOperations`, `itemSchema`, `components.mediaTypes`, Example `dataValue`/`serializedValue`, Discriminator `defaultMapping`, Response `summary`/optional `description`, `3.2.1` encoding/cookie/path clarifications, patch-version rule): <https://spec.openapis.org/oas/v3.2.1.html>
- OAS 3.1.2 Schema Object (no `nullable`): <https://spec.openapis.org/oas/v3.1.2.html#schema-object>
- RFC 9457 Problem Details: <https://www.rfc-editor.org/rfc/rfc9457>; RFC 6585 (429): <https://www.rfc-editor.org/rfc/rfc6585>
- Zalando RESTful API Guidelines (CC BY 4.0; rules #106, #107, #123, #153, #160, #176, #230, #254, checked 2026-10-08): <https://opensource.zalando.com/restful-api-guidelines/>
- Tooling status (verified 2026-12-07): Redocly CLI (`2.87.0`) <https://redocly.com/docs/cli/commands>, <https://redocly.com/docs/cli/changelog>; Spectral (`>= 6.17.0`, OAS 3.2 validation) <https://github.com/stoplightio/spectral>; Scalar <https://github.com/scalar/scalar>; `openapi-typescript` maintenance notice <https://github.com/openapi-ts/openapi-typescript>
