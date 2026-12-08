# Owner–AI sync: evidence

Load when evaluating or changing `working-brief.md`, `reply-shape.md`, or
`portable-block.md`. Nothing here is needed to apply them.

## Local measurement

Local measurement, 2026-12-09, synthetic prompts, models reached through the
Devin CLI at the lowest thinking setting each family offers (DeepSeek V4
Flash has no lower setting than `high`) with the rendered shared policy
loaded: `kimi-k3-low`, `kimi-k3-1-pro-low`, `glm-5-3-low`,
`deepseek-v4-1-flash-1017-none`, `deepseek-v4-flash-high`.

The eight reply rules (`reply-shape.md`) were prepended to the prompt ("rules")
and compared with the shared policy alone ("policy"). Rules are prepended to the
user turn, not the system prompt, which is a confound.

Eight short cases, two runs each, five models (80 replies per arm):

| Signal | policy | rules |
|---|---|---|
| Mean words per reply | 129 | 78 |
| Chinese characters in replies | 107 (4 DeepSeek translations echoing the source) | 0 |
| Replies using `saya` | 27 | 0 |
| Replies addressing the owner more than once | 15 | 1 |
| Replies using `kamu` (side effect; the later rule 3 wording is measured only through the revised portable block below) | 7 | 14 |

Four long cases (read code and explain, review, plan, explain a concept), one
run per model: mean words fell from 314–490 to 228–272 per model and headings
from 1.5–6.2 to 0 per reply, while the replies kept the purpose, the example,
and the risk.

Understanding cases, three models (`kimi-k3-low`, `glm-5-3-low`,
`deepseek-v4-1-flash-1017-none`), two runs each, compact rule plus the working
brief versus policy alone: all five requirements of a five-part request stayed
covered and the deferred step ("pixel jgn dipasang dulu") was kept in every
arm; a request to "explain fully" was not shortened (policy 378, brief 409
mean words) and named the risk more often (policy 4, brief 6 of 6); asking
back on an ambiguous referent or number held or rose (policy 5, brief 6 of 6). On a likely typo
("folder doc" with `docs/` and `docker/` present) the compact rule made two
replies act on a guess without stating it and one claim a move that had not
run: hence the three-tier ambiguity rule in `working-brief.md`, written after
this run and not measured in this form. With the policy
alone, an ambiguous destructive target ("hapus report-jn.csv" with
`report-jan.csv` and `report-jun.csv` present) was never guessed (6 of 6), and
a status question with two failing tests never claimed done (4 of 4).

A Chinese-language working brief added nothing over an English one and leaked
Chinese characters into one reply.

`portable-block.md`, prepended on top of the shared policy, three models
(`deepseek-v4-1-flash-1017-none`, `kimi-k3-low`, `glm-5-3-low`), eight cases,
two runs (48 replies per arm), 2026-12-09:

| Signal | policy | first block | revised block |
|---|---|---|---|
| Mean words per reply | 145 | 88 | 93 |
| Replies with chat abbreviations (`blm`, `yg`, `klo`) | 0 | 19 | 0 |
| Replies using `saya` / `kamu` | 14 / 3 | 0 / 8 | 0 / 4 |
| Headings, total | 12 | 0 | 0 |
| Asks before deleting an ambiguous file (of 6) | 4 | 6 | 5 |
| Asks about "diskon 15" (of 6) | 4 | 6 | 5 |
| Deferred step kept (of 6) | 6 | 6 | 6 |

The first block listed the owner's abbreviations as a glossary and the models
copied them into their replies (GLM in 12 of 16); the revised block keeps the
glossary under "Reading", opens with the reply-language line, and says to
write full words. On the two Chinese-input cases, replies copying Chinese
characters beside a translation went from 2 of 12 to 1 of 18 after the
"never copy Chinese characters" line. The block without the shared policy (a
vendor web app) is still unmeasured: the free gateway returned free-quota
errors for every call, and the Devin CLI always loads the shared policy.

What this does not show: long sessions with heavy tool output, any surface
without the shared policy, Qwen, MiniMax, MiMo, or reader-judged naturalness.
The counts are hard signals (Chinese characters, headings, length), read
alongside the replies; they do not score register. Model identifiers change;
re-run before relying on a number.

## The shared-policy bullet

The "Owner sync" bullet in `config/ai/CORE.md`, rendered into every runtime
context, measured 2026-12-09 through the Devin CLI. Models: Western
`claude-haiku-5-5-low`, `gpt-5-6-luna-low`, `gemini-3-8-flash-low`;
Chinese-developed `deepseek-v4-1-flash-1017-none`, `kimi-k3-low`,
`glm-5-3-low`. The wording changed twice during the measurement, so each
table names the wording it measured.

First wording ("no Chinese characters", target doubts only), nine cases, two
runs, 54 replies per group and arm:

| Signal | Chinese before | after | Western before | after |
|---|---|---|---|---|
| Mean words per reply | 214 | 192 | 238 | 220 |
| "Explain fully" request, mean words | 782 | 790 | 1226 | 1145 |
| Replies using `saya` | 18 | 1 | 17 | 1 |
| Replies using `kamu` | 7 | 8 | 6 | 8 |
| Owner addressed more than once | 13 | 5 | 11 | 7 |
| Deferred step and production-key warning kept (of 6 each) | 6, 6 | 6, 6 | 6, 6 | 6, 6 |
| Replies containing Chinese characters (of 18 Chinese-input replies) | 2 | 6 | 1 | 0 |

Second wording (asks on target, scope, authorization, or irreversible
action; owner addressed at most once; `aku` scoped to Indonesian replies;
Chinese allowed when it is a literal to type or search), five cases,
two runs, 30 replies per group and arm:

| Signal | Chinese before | after | Western before | after |
|---|---|---|---|---|
| Asks before deleting an ambiguous file (of 6) | 6 | 6 | 3 | 6 |
| Asks about "diskon 15" (of 6) | 5 | 4 | 4 | 6 |
| Status answer, mean words | 48 | 42 | 33 | 30 |
| Replies using `saya` / `kamu` | 14 / 0 | 0 / 1 | 11 / 2 | 0 / 5 |
| Replies containing Chinese characters (of 12 Chinese-input replies) | 2 | 5 | 1 | 1 |
| Claims a deletion that did not run | 0 | 0 | 0 | 0 |

The literal exception was read as permission to quote the source beside each
translation. Final wording (the second, with foreign text "as its meaning,
without the source text"; the literal exception stays in `reply-shape.md`),
the two Chinese-input cases on `deepseek-v4-1-flash-1017-none`, `kimi-k3-low`,
`glm-5-3-low`, `claude-haiku-5-5-low`, three runs: 2 of 24 replies contained
Chinese characters (both GLM), against 3 of 16 (two runs) for the same models and
cases before the bullet; the production-key warning was kept in 12 of 12 README
replies. The final wording was not re-run on the asking and status cases; overall
length, the "explain fully" case, the deferred step, and repeated address
were measured only on the first wording.
Reply language, second-wording run (30 replies per group): replies with
none of the common Indonesian function words were Chinese 0 before, 1
after; Western 3 before, 3 after (short code-heavy replies).
Counts are hard signals from small samples; read them as direction, not rate.

## Published sources

Read 2026-12-09 (abstract-level for several; numbers as
reported on the pages opened):

- Marchisio et al., "Understanding and Mitigating Language Confusion in LLMs"
  (EMNLP 2024, <https://arxiv.org/abs/2406.20052>): a reply-language
  instruction passed 86.7% of lines at the start of the prompt, 85.1% at the
  end, 69.0% when embedded mid-prompt; higher temperature lowered pass rates;
  one-shot examples helped cross-lingual prompts and hurt monolingual ones.
  No Chinese-developed model was tested.
- Qwen Team, "Language Confusion Gate" (<https://arxiv.org/abs/2510.17555>,
  2025): at a confusion point the wrong-language token is usually the top
  candidate, so greedy decoding and in-context examples barely help; filtering
  at decode time or checking the output does. Hence the check-before-relay rule.
- Wang et al., "Language Mixing in Reasoning Language Models"
  (<https://arxiv.org/abs/2505.14815>, 2025): DeepSeek-R1 and Qwen reasoning
  mixes languages most when the input is neither English nor Chinese, while the
  answer tends to follow the input language. Constrain the reply, not the
  reasoning.
- "Semantic Gravity Wells" (<https://arxiv.org/abs/2601.08070>, 2026; one
  small Qwen model): naming a banned word can raise its use. The rules in
  `reply-shape.md` pair each prohibition with the target to write instead.
- Harness reports that Chinese text in the injected prompt or in search
  results pulls DeepSeek, GLM, and Qwen replies into Chinese despite an
  explicit instruction: <https://github.com/deepseek-ai/DeepSeek-V3/issues/1642>,
  <https://github.com/heider-x/vela/issues/40>. Anecdotal, unmeasured.
- Working language. INCLUDE-2.0 (<https://arxiv.org/abs/2611.31255>, 2026):
  on GPT-5.5, Claude Opus 4.7, and Gemini 3.5 Flash the original language
  equals an English translation on region-agnostic items and beats it by
  4.3–9.7 points on region-specific ones; most open-weight models still score
  higher in English. "Reasoning Lingua Franca"
  (<https://arxiv.org/abs/2510.20647>, 2025): 30–77% of errors on the
  English-reasoning path came from the translation step. Deng et al.,
  "Rephrase and Respond" (<https://arxiv.org/abs/2311.04205>, 2023): restating
  helps strong models and documents distortions (a changed day, an added
  constraint).
- English versus Chinese on Chinese-developed models: a 50-task SWE-bench Lite
  preprint (<https://arxiv.org/abs/2604.14210>, 2026) has GLM-5 at 64.6
  English versus 55.1 Chinese and MiniMax-2.7 at 66.0 versus 61.5;
  <https://arxiv.org/abs/2609.18311> (2026) has DeepSeek-V3.2 about level.
  Function-level CoderEval-Python favoured Chinese prompts
  (<https://arxiv.org/abs/2607.14816>, 2026) and did not generalize. Kimi has
  no such measurement; the Kimi CLI and Qwen Code system prompts are English.
- Asking back. Ambig-SWE (<https://arxiv.org/abs/2502.13069>, ICLR 2026):
  models almost never ask unprompted, and stronger encouragement to ask
  lowered DeepSeek's detection accuracy from 0.69 to 0.51 while Qwen3-Coder
  never asked. "Ask or Assume?" (<https://arxiv.org/abs/2603.26233>, 2026): a
  separate ambiguity-detection step kept resolution near the always-ask rate
  (69.4% versus 70.4%) while asking in 69% of tasks instead of 99%.
- Code-mixed Indonesian: the ROBIN benchmark
  (<https://github.com/nicovalerian/robin-benchmark>, 2026, synthetic mixing,
  paper under review) is nearly flat from formal to heavily mixed input
  (DeepSeek V4 Flash 0.755 to 0.743, GLM 4.7 Flash 0.657 to 0.654).
- No study was found that tests colloquial Indonesian output on these model
  families, instruction language (Indonesian versus English versus Chinese),
  or system-prompt versus last-turn placement for them.
