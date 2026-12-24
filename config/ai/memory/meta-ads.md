# Meta Ads — shared knowledge and reviewed learning

<!-- locked:dotads-name -->
Naming (owner rule, locked): "dotads" always means the standalone companion repository `ongkipro/dotads` (synced from dotfiles by `dot-eco` into `~/.local/share/dot/repos/dotads`) and its ads CLI family, one command per ad platform named `dotads-<platform>`: `dotads-meta` is the one built now; `dotads-google`, `dotads-tiktok`, `dotads-pinterest` and others come later. Its code, skills and learning corpus live in that repository, not in dotfiles.
<!-- /locked:dotads-name -->

The old commerce-engine repo that used the name was deleted on 2026-11-01 and
backed up as `/data/backups/platform-iklan-commerce-2026-11-01/`
(`/data/backups` is the vault on `rich`, not present on other devices).

The standalone `dotads` companion repository (`ongkipro/dotads`, synced via `dot-eco`, exposed to AI runtimes via the unified skill farm) owns the reusable Meta Ads CLI (`dotads-meta`, `dotads-meta-mcp`), primary-sourced platform algorithm ledger (`dotads changelog`), anti-bias collective empirical corpus (`dotads learn`), and operating skills (`dotads`, `meta-ads-cli`, `meta-ads-scout`). Start with skill `meta-ads-cli`, then load only the reference needed for the task (under `dotads/skills/meta-ads-cli/references/`):

- `api-and-evidence.md`: documented delivery components, dated sources and API limits; recheck changing claims against Meta.
- `rules-and-tutorial.md`: objective, structure, audience, budget, creative and controlled experiments.
- `roas-cpr-profit-intelligence.md`: measurement scope, order basis, contribution economics and uncertainty.
- `cpas-shopee-id-ui-playbook.md`: read first for Shopee CPAS or affiliate-link campaigns; reference-campaign configs (omnichannel vs pixel-only), checklist, official CLI limits. Never build CPAS from a template.
- `cpas-collaborative-ads.md`: marketplace catalog segment, `catalog_segment_*` purchase columns with `7d_click` beside `1d_view`, three non-additive ledgers, and the observed `1-1-1` direct-to-app defaults (labelled as one dated audit); read before any campaign that sends traffic to Shopee.
- `algorithm-and-learning.md`: Andromeda/GenRecs/GEM facts, learning phase, evidence-to-hypothesis checks.
- `indonesia-market.md`: general province/city context for an explicitly selected ID market, not product demand or a spending prescription. Indonesian customer copy applies to that market only.
- `terminal-control.md`, `account-workspace-runtime.md`, and `../GUIDE.id.md` (Indonesian, beside `SKILL.md`): operator boundaries, private account records and executable capabilities.
Private account snapshots, reports, media and campaign observations belong under
`~/Documents/dotads-meta-report/act_<id>--<slug>/`, with brand learning in
`memory/ads-memory.json` and `memory/MEMORY.md`. Dotfiles synchronization does not
transfer these private files or credentials. Inspect the selected account's
records before planning; never borrow another account's results implicitly.

Record each experiment's hypothesis, market, dates, objective, attribution,
budget, creative/landing-page changes, evidence and limitations in that private
workspace. Separate observations from hypotheses and repeatable findings.
Reconcile conversions/value with backend outcomes and allow conversion lag;
high attributed ROAS alone does not establish profit or causal lift.

After review, improve the existing skill with a de-identified, reusable method
and its supporting evidence. Engineering lessons follow `continuous-learning`;
campaign findings need campaign evidence and are not automatically promoted by
an engineering PASS. Keep contradictory results and retest conditions. No
account-specific winner, fixed ad count or demographic default is universal.

Reviewed campaign lessons (CPAS columns and creative swap, website-conversion
liquidity and scaling, CPAS hybrid `1-1-2`) live in [meta-ads-lessons.md](meta-ads-lessons.md).

Repository documentation and executable checks own current truth. This card is
an on-demand navigation reference, not account state or an automatic learner.


---


## Operating rules (owner rules; moved verbatim from preferences.md on 2026-11-07 to keep that file inside the router budget)

- **Anti-Boncos & Profit-First Scaling (owner rule 2026-11-05)**:
  - **Lowest Cost Ceiling (Rp 300K–400K)**: Never scale Lowest Cost campaigns (`LOWEST_COST_WITHOUT_CAP`) to Rp 1 Juta+/day. Pacing rush causes Meta to bid into unqualified auctions and spikes CPR. Keep Lowest Cost capped at **Rp 300.000 – Rp 400.000/hari** for tight, profitable delivery.
  - **Scale via Bid Cap & Min ROAS**: Budgets of Rp 1 Jt – Rp 2 Jt+ belong strictly to **Bid Cap** (`LOWEST_COST_WITH_BID_CAP`) or **Target ROAS** (`LOWEST_COST_WITH_MIN_ROAS`). Hard cost constraints (for the owner's lead/COD products, for example a bid cap of Rp 34K–46.5K or a min ROAS of 4.0x; not CPAS targets) act as automated algorithmic brakes that prevent boncos while capturing volume.
  - **Hard Stop-Loss Rule (Content Ad Level — Owner Rule 2026-11-06; decision rule, applying a pause follows *Leak response* below)**:
    - Konten iklan (ad-level) di semua produk lead/COD kita non-CPAS (daftar produk per akun ada di NOTES.md akun; kampanye Shopee CPAS memakai gate di skill `cpas-collaborative-ads.md` §7.5): Batas toleransi testing adalah **Rp 50.000 per konten ad**.
    - Jika satu konten ad sudah menghabiskan budget **≥ Rp 50.000 dengan 0 lead / 0 purchase** ➔ **rekomendasikan PAUSE kontennya**.
    - Jika spend masih **< Rp 50.000**, jangan dimatikan terlalu dini; berikan ruang bagi algoritma untuk menjemput lead hingga menyentuh batas 50K.
    - Jika konten menghasilkan lead/purchase sebelum atau di sekitar 50K (konten pemenang dicatat di NOTES.md akun), biarkan tetap ON.
    - Usulkan prune adset duplikat di CBO yang menyedot budget tanpa hasil (konsolidasi ke adset single broad pemenang); ini testing/isolasi, bukan aturan struktur untuk CPAS.
  - **Comment hygiene (decision rule; applying it is a live mutation under *Leak response*)**: negative comment or complaint → propose hide (`is_hidden: true`); positive inquiry → draft the warm reply pointing to the product landing page with COD and promo wording. The owner approves before anything is posted.
  - **Leak response (owner goal: zero boncos, maximum profit)**: when a leak is detected (inflated budget, bleeding ad set, choked spend cap, negative comment), read fresh data, name the exact entity and the rule it breaks, and propose the fix with its expected effect. Changing a live ad account follows the live-mutation clause in the `meta-ads-cli` skill (`SKILL.md` §1: owner approval per action, or the owner's own dated standing approval in that account's `NOTES.md`); this line grants none.
  - **Shopee Collaborative Ads (CPAS `1-1-1` Direct-to-App, owner rule 2026-11-07; the full rules live in the skill, not here)**: read `meta-ads-cli` → `references/cpas-collaborative-ads.md` §7 before planning, reading or judging any campaign that sends traffic to Shopee. Defaults for every niche and price tier (skill §7: defaults to test until the account's own read contradicts them, not law): read purchases from `catalog_segment_actions` / `catalog_segment_value` (ordinary `actions` are usually empty) and always split `7d_click` from `1d_view`; one campaign, one ad set, one ad; exclude Instagram and Audience Network; deep link with `applink_treatment: "deeplink_with_web_fallback"`; verify true app arrival with `InApp_VC` instead of `app_site_visit`. Budgets, stop-loss gates and product sets adapt to each niche's unit economics (§7.5).
  - **Website/COD post-ID campaigns (owner rule 2026-12-09; checklist lives in `meta-ads-cli` → `references/rules-and-tutorial.md` Recipe 6)**: never forget on every new `OUTCOME_SALES` ad set/ad: (1) **Customer lifecycle strategy** (`ad_set_goal`): always pass `"ad_set_goal": {"type": 0}` (*All audiences* default; or `type: 2` + `existing_customers_exclusions` for *Acquire new customers* once a delivered-buyer custom audience exists) — omitting `ad_set_goal` leaves the Ads Manager UI radio unselected because upstream `meta` CLI lacks `--ad-set-goal`, whereas `dotads-meta deploy` writes `ad_set_goal` via the Python SDK; (2) attribution `7d_click + 1d_ev`, no `1d_view` — exception: during a pixel migration keep the legacy winners' `7d_click + 1d_view + 1d_ev` for like-for-like comparison (BJ4 Pixel PJTS 2026-12-09; measured view-through ≈2% of purchases, 1d≈7d≈28d click); (3) **no catalog at ad level**: no `product_set_id`, `product_extensions`/`site_extensions`/`contextual_multi_ads` off, and `conversion_domain` matched to the final post-redirect domain where the pixel actually fires; (4) region exclusions only from backend COD/RTS evidence, because Meta region breakdowns carry no pixel purchases.
  - **Shopee CPAS operating rules (owner, 2026-12-12/13; evidence and IDs in the account's `NOTES.md`, mechanisms in `cpas-collaborative-ads.md` §7.7 and `algorithm-and-learning.md` §8)**: cold = single video deep link to the PDP (original post / `creative_id` before any rebuild); collection only on warm shop/RMK pools under a fixed budget labelled `FIX COST` in the campaign name; carousel DPA / single dynamic image not used; minimum 1 campaign – 1 ad set – 2 ads (overrides the one-ad default in the CPAS line above); **no duplicate ads** (one video per active ad); do not stack campaigns on the winner's exact custom audience; winners untouched, weak or learning-limited units re-adjusted by **daily decisions**; new ad sets start **23:45 local** the evening before; Customer lifecycle = all audiences (`ad_set_goal {type: 0}`); spend cap handled by finance. One account's placement breakdown contradicts the "exclude Instagram" default (Instagram Reels relatively best) — read the account before excluding.
