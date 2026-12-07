# Agent Access

AI agents are now visitors that act: they open a page in a real browser, read it, click and submit forms for a person. They are not crawlers. Three decisions, kept separate: **can you tell who it is**, **do you allow it**, and **can it use the page**.

Evidence read 2026-11-21. Everything here is vendor documentation or an IETF draft; the drafts can change.

## 1. Who is it

| Agent | How it identifies | Verify | Source |
| --- | --- | --- | --- |
| ChatGPT cloud browser | Web Bot Auth: `Signature`, `Signature-Input`, `Signature-Agent: "https://chatgpt.com"` (quotes included) | Fetch the key from `https://chatgpt.com/.well-known/http-message-signatures-directory`, verify per RFC 9421. Akamai, Cloudflare, HUMAN and Vercel verify automatically | [OpenAI: agent access](https://developers.openai.com/commerce/agent-access) |
| Claude (hosted browser) | A real browser User-Agent plus the token `Claude-Agent` | IPs listed under `Claude-Agent` in `claude.com/.well-known/sail` (hourly `expires_after`); the UA alone proves nothing | [Anthropic: hosted browsers](https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf) |
| Google agents | `Google-Agent` in the User-Agent; a **subset** of requests is signed (`Signature-Agent: g="https://agent.bot.goog"`) | `user-triggered-agents.json`; fall back to IPs because not all requests are signed; Web Bot Auth is experimental | [Google: Web Bot Auth](https://developers.google.com/crawling/docs/crawlers-fetchers/web-bot-auth), [fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) |
| Meta | `Meta-ExternalFetcher` (may bypass robots.txt; agentic navigation) | No IP list found | [Meta](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) |

`node scripts/ai-bots.mjs --verify-ip <ip> --bot Claude-Agent` (or `Google-Agent`) checks an address. A signature check needs a library; use your CDN's verifier or an RFC 9421 implementation rather than writing one. OpenAI and Google both point to signature verification first, with Google telling you to keep the address check as a fallback. Web Bot Auth is `draft-ietf-webbotauth-httpsig-protocol` and the sail format is `draft-kelley-webbotauth-sail-00`, both drafts.

## 2. Do you allow it

These agents work on behalf of a user and are mostly outside `robots.txt` (see the [matrix](CRAWLER_MATRIX_2026.md): `partial` or `n/a`). The decision is a WAF decision.

1. Decide per site section. A public catalog and a checkout are different risks; a blanket allow is rarely the answer.
2. Allow by verified identity, not by User-Agent: a signature check, or the vendor IP list combined with the UA. A User-Agent alone is spoofable, and a rule keyed on it is an open door.
3. Keep every existing control on: rate limits, authentication, payment verification, CSRF. OpenAI states that an allowlist exception can apply site-wide while page-level access controls stay in force, and that it requires human review before consequential actions across all users; **OpenAI also says it has no feature yet for a site to require human confirmation of specific actions, including checkout.** Build your own step-up (re-authentication, an order confirmation page, a one-time code) for anything irreversible.
4. Blocking has a cost, in the vendors' words: OpenAI says a firewall "may block or interrupt the visit", which "can prevent the person from completing what they came to do, such as making a purchase"; Anthropic says allowing or disallowing its agent traffic "will control whether your users can ask their Claude services" to complete tasks on your site. Block deliberately.
5. Cloudflare's Bot Fight Mode cannot be skipped by a custom rule (Perplexity's page); if it is on, it may challenge a verified agent anyway.
6. Log agent requests separately (verified identity, path, outcome) so a conversion drop can be tied to agent blocking.

Agent traffic is not search traffic: it does not appear in the AI referral channel as a referrer, and some of it arrives with an ordinary browser User-Agent. Count only what is verified.

## 3. Can it use the page

Google, via web.dev ([How agents view your site](https://web.dev/articles/ai-agent-site-ux)): agents read a page as screenshots, raw HTML and the accessibility tree, often combined. Practices that help and that also help people:

- Real `<button>` and `<a>`; if impossible, `role` and `tabindex`. Labels tied with `for` and `id`.
- No transparent overlays over controls; stable layout (the same Add to cart position across product pages); targets large enough to survive visual filtering (web.dev: larger than 8 square pixels).
- `cursor: pointer` on clickable non-links.

Audit with Chrome DevTools' accessibility tree (and optionally Chrome DevTools MCP's `lighthouse_audit` **Agentic Browsing** checks, which inspect the accessibility tree, optional `llms.txt`, and WebMCP exposure). This is accessibility work first; it needs no AI-specific markup. **WebMCP** (Chrome, origin trial) and Google's **Universal Commerce Protocol** are proposals "in active development and may change": evaluate them for a concrete task, do not add them to every site. OpenAI's own page tells commerce sites that a feed and a plugin are optional and complementary to the cloud browser.

A page that works only with hover, drag or a canvas is broken for agents and for keyboard users alike; fix it as accessibility.

## 4. Do not

- Do not serve search crawlers a different page than people see: that is Google's cloaking policy. No vendor rule covers agents either way, but a page that differs for agents makes your own testing, support and measurement unreliable. Serve the same page; use verified identity only to decide access.
- Do not hide instructions for AI in the page (white text, off-screen text, comments). That is hidden-text abuse for Search, and an invisible instruction to a model is a prompt-injection channel, not a feature.
- Do not treat "agent-friendly" as a ranking or citation lever. Google's guide has a short "Explore agentic experiences" section ("if this is something that's relevant to your business and you have extra time") and sets no markup requirement.

## Pair with

[Crawler matrix](CRAWLER_MATRIX_2026.md), `storefront-ux` (checkout and COD edge states), `application-security` (rate limits, webhook and session boundaries), `cloudflare` (bot management rules), `ui-validation` (keyboard and state proof).
