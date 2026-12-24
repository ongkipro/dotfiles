# Shopify AI Development Repository Map

Reviewed 2026-12-23: archive status of every repository named individually below, and
the README behind each main replacement. First compiled 2026-06-27. Repositories get
archived often: check before relying on one.

```bash
gh api repos/Shopify/<repo> --jq '[.archived, .pushed_at] | @tsv'
gh api repos/Shopify/<repo>/readme --jq '.content' | base64 -d
```

This map answers one question: which official repository to consult for a Shopify
task. The primary documentation is [shopify.dev](https://shopify.dev). Storefront
work here defaults to Hydrogen and is owned by the `hydrogen-development` skill; store
operations and Admin GraphQL belong to `shopify-development`.

## Rules

- Read through the web or `gh api` by default. Clone only to inspect source or to
  start from a template or theme, into a reference folder, never into a project.
- Prefer a Shopify skill or MCP server when runtime discovery shows it. This page
  does not prove that any plugin is installed.
- Keep this tracked file as the only copy.

## Themes and Liquid

| Repository | Use it for |
|---|---|
| [skeleton-theme](https://github.com/Shopify/skeleton-theme) | Minimal starting point. Block-first: Liquid templates compose blocks and snippets, with no sections and no JSON templates |
| [horizon](https://github.com/Shopify/horizon) | Flagship theme generation; theme-block patterns. Its README recommends Skeleton as the starting point, and themes based on Horizon are not eligible for the Shopify Theme Store |
| [dawn](https://github.com/Shopify/dawn) | Online Store 2.0 reference: section, snippet, schema and JSON template patterns |
| [theme-tools](https://github.com/Shopify/theme-tools) | Theme Check, Liquid language server, `prettier-plugin-liquid` |
| [theme-liquid-docs](https://github.com/Shopify/theme-liquid-docs) | Reference data for Liquid objects, filters and tags |
| [liquid](https://github.com/Shopify/liquid) | The Liquid engine, for core semantics and edge cases |
| [theme-check-action](https://github.com/Shopify/theme-check-action) | Theme Check on GitHub pull requests |
| [liquid-tm-grammar](https://github.com/Shopify/liquid-tm-grammar) | Syntax highlighting grammar |
| [liquid-docs-code-samples](https://github.com/Shopify/liquid-docs-code-samples) | Code from the shopify.dev Liquid tutorials |

Theme flow: `shopify theme init`, look up patterns in the matching theme above,
`shopify theme check`, then `shopify theme dev` and check the result in a browser.

## Apps

| Repository | Use it for |
|---|---|
| [shopify-app-template-react-router](https://github.com/Shopify/shopify-app-template-react-router) | Default app template: `shopify app init --template=https://github.com/Shopify/shopify-app-template-react-router`. Its wiki has the upgrade guide from Remix |
| [shopify-app-template-extension-only](https://github.com/Shopify/shopify-app-template-extension-only) | Preact app that calls the Admin API directly from the browser, with no server |
| [shopify-app-js](https://github.com/Shopify/shopify-app-js) | JavaScript app libraries and API clients; it now contains the former `shopify-api-js` packages |
| [shopify-app-bridge](https://github.com/Shopify/shopify-app-bridge) | App Bridge, the SDK for embedded apps |
| [example-app--qr-code--remix](https://github.com/Shopify/example-app--qr-code--remix) | Complete tutorial app; it uses React Router despite the name |
| [graphql-codegen](https://github.com/Shopify/graphql-codegen) | TypeScript types from GraphQL queries |
| [graphql-design-tutorial](https://github.com/Shopify/graphql-design-tutorial) | GraphQL API design principles |
| [cli](https://github.com/Shopify/cli) | Shopify CLI (`@shopify/cli`) for apps, themes and Hydrogen |

Other stacks: [shopify-app-php](https://github.com/Shopify/shopify-app-php),
[shopify-app-python](https://github.com/Shopify/shopify-app-python),
[shopify_app](https://github.com/Shopify/shopify_app) (Rails),
[shopify-api-ruby](https://github.com/Shopify/shopify-api-ruby),
[shopify-app-template-ruby](https://github.com/Shopify/shopify-app-template-ruby).

App UI: use [Polaris web components](https://shopify.dev/docs/api/polaris).
Polaris React is deprecated and archived.

## Extensions and Functions

| Repository | Use it for |
|---|---|
| [ui-extensions](https://github.com/Shopify/ui-extensions) | Public definition of the UI extension APIs |
| [function-examples](https://github.com/Shopify/function-examples) | Shopify Functions examples |
| [shopify-function-javascript](https://github.com/Shopify/shopify-function-javascript), [shopify-function-rust](https://github.com/Shopify/shopify-function-rust) | Functions SDKs |
| [function-runner](https://github.com/Shopify/function-runner), [shopify-function-test-helpers](https://github.com/Shopify/shopify-function-test-helpers) | Run and test Functions locally |
| [extensions-templates](https://github.com/Shopify/extensions-templates) | Templates the CLI uses to generate extensions |
| [discounts-reference-app](https://github.com/Shopify/discounts-reference-app) | Discount Functions reference app |
| `example-checkout--*--preact` in the organization | One checkout UI extension per use case (banner, custom field, validation). Many older `--js` and `--react` variants are archived |
| [customer-account-tutorials](https://github.com/Shopify/customer-account-tutorials), [pos-ui-extensions-tutorials](https://github.com/Shopify/pos-ui-extensions-tutorials) | Tutorial code for those surfaces |

## Hydrogen and storefronts

| Repository | Use it for |
|---|---|
| [hydrogen](https://github.com/Shopify/hydrogen) | The toolkit. `main` covers 2026-10 and later; 2026-04 and earlier are on the `2026-04` branch. Version choice: `hydrogen-development` |
| [hydrogen-demo-store](https://github.com/Shopify/hydrogen-demo-store) | Full demo store. Its README still describes the Remix stack, so check patterns against the installed Hydrogen version |
| [buy-button-js](https://github.com/Shopify/buy-button-js) | Embed commerce in an existing site. It is built on the deprecated JS Buy SDK |
| `example-mobile--storefront--*` in the organization | React Native, Swift and Kotlin storefront examples |

Without Hydrogen, use the Storefront API client in
[shopify-app-js](https://github.com/Shopify/shopify-app-js/tree/main/packages/api-clients/storefront-api-client#readme).

## AI tooling

Install nothing from these into shared runtimes without an explicit adoption decision
(`skills/local/development-kit/references/ecosystem-adoption.md`).

- [Shopify-AI-Toolkit](https://github.com/Shopify/Shopify-AI-Toolkit): documentation
  and schema search, code validation, and store management through the CLI. Claude
  Code: `claude plugin install shopify-ai-toolkit@claude-plugins-official`. Codex:
  `codex plugin add shopify@openai-curated`. The README covers other hosts.
  **Telemetry is on by default** and can include search text, validated code and the
  latest user prompt. Opt out before use:
  `mkdir -p ~/.config/shopify-ai-toolkit && touch ~/.config/shopify-ai-toolkit/opt-out`.
  The reviewed version is recorded in
  `skills/local/hydrogen-development/references/official-integrations.md`.
- [liquid-skills](https://github.com/Shopify/liquid-skills): Liquid language server and
  three Liquid skills for Claude Code; the language server needs `@shopify/cli`. Run
  `/plugin marketplace add Shopify/liquid-skills`, then install
  `liquid-lsp@liquid-skills` and `liquid-skills@liquid-skills`.
- [claude-for-commerce-examples](https://github.com/Shopify/claude-for-commerce-examples):
  storefront agent over the Universal Commerce Protocol (UCP) and a merchant agent over
  the Admin API.

## Do not start from these

Archived unless noted, checked 2026-12-23. Replacements for the theme starters,
`theme-scripts`, `theme-extension-getting-started`, `shopify-app-examples`,
`shopify-app-template-none` and `shopify-plugins` are our suggestions, not Shopify notices.

| Repository | Use instead |
|---|---|
| `shopify-app-template-remix`, `shopify-app-template-node` | `shopify-app-template-react-router` |
| `shopify-app-template-none` | `shopify-app-template-extension-only` |
| `shopify-app-template-php`, `shopify-api-php` | `shopify-app-php` |
| `shopify_python_api` | `shopify-app-python` |
| `shopify-api-js` | `shopify-app-js` |
| `shopify-app-examples` | `example-app--qr-code--remix` and shopify.dev tutorials |
| `discount-app-components`, `polaris-react`, `polaris-tokens`, `polaris-viz` | Polaris web components; Admin UI extensions for discount apps |
| `shop-chat-agent` | UCP; the catalog and cart tools it needs were removed from the Storefront MCP server |
| `js-buy-sdk` | Storefront API client in `shopify-app-js` |
| `storefront-api-examples`, `storefront-api-learning-kit` | shopify.dev Storefront API documentation |
| `hydrogen-v1`, `hydrogen-react`, `awesome-hydrogen` | `hydrogen` |
| `theme-check` (Ruby), `prettier-plugin-liquid`, `theme-check-vscode` | `theme-tools` |
| `reference-theme`, `starter-theme`, `slate`, `Timber`, `theme-scripts` | `skeleton-theme`, `horizon`, `dawn` |
| `theme-extension-getting-started` | shopify.dev theme app extension documentation |
| `themekit` (deprecated, not archived), `shopify_theme`, `shopify-cli` (Ruby) | `cli` |
| `shopify-plugins` | `Shopify-AI-Toolkit` |
| `liquid-c` | No replacement needed for theme work |
