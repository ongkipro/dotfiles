---
name: formalinads-malaysia-gateway
description: "FormalinADS Malaysia payment gateway is senangPay, a DOKU company (DOKU Malaysia), distinct from the Indonesian DOKU gateway"
metadata:
  node_type: memory
  type: project
  originSessionId: 8c9edae4-bad9-4d9d-9eac-6601e1efc57b
  modified: 2026-08-31T16:17:25.582Z
---

When Paduka Ongki says "doku" in the context of FormalinADS Malaysia payment, he means **DOKU/SenangPay** — re-verified 2026-12-06 against DOKU's own announcement and Apis Partners (both 14 July 2022): DOKU (Indonesia) acquired SenangPay (Malaysia) in July 2022 for US$7.5M, and SenangPay now operates as "senangPay — a DOKU company". So "DOKU Malaysia" is a real, correct identity, not a mix-up with the Indonesian entity — they are now the same corporate group. SenangPay itself: founded 2015, based in Shah Alam Malaysia, registered with **Bank Negara Malaysia** as a Merchant Acquiring Services provider, PCI DSS certified, 15,000+ merchants served, supports FPX/cards/e-wallets/BNPL/instalments. Sources: doku.com/blog/doku-lakukan-ekspansi-ke-malaysia-melalui-akuisisi-senangpay, apis.pe/news/doku-expands-into-malaysia-through-the-senangpay-acquisition, techinasia.com (retrieved 2026-12-06).

**Why this matters for the project:** `STATUS.md` in the formalinads repo lists "Verified Malaysia-capable gateway selection" as a blocker before Malaysia online payment can be implemented (DEC-005: "Malaysia online payment remains unselected"). SenangPay/DOKU is a BNM-regulated, PCI-DSS-certified Malaysia-native gateway, so the vendor-identity and market-capability half of that blocker is credibly resolved. What remains is Ongki's own merchant account setup/API credentials and the integration work itself — not further doubt about whether the gateway is legitimate for Malaysia.

**How to apply:** Never conflate "doku" with the Indonesian DOKU gateway in this project's context — check which market is being discussed.

*Relocated 2026-09-01 from `~/.claude/projects/-home-ongki/memory/`, unedited apart
from this note. That directory is the device-local read-only bootstrap — one
mode-400 file in a mode-500 directory, which `ai-doctor` enforces — so a second
file there broke the check and would never have reached another device. Cross-device
project memory belongs here. See [[formalin]] for the repo itself.*
