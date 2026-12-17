# Working brief

Use before acting on an owner request that is more than a one-line lookup, and
whenever a request is handed to another model. This is the inbound direction of
owner–AI sync: the owner writes casual Indonesian, the model works from a
precise spec. Reading cues for informal Indonesian are in
`terminal-dialogue.md`; the reply is `reply-shape.md`; sources and
measurements are `sync-evidence.md`.

## Understand first, and ask when it is not clear

Hold the whole message: the goal, the reason behind it when given, every
constraint and negation, and what was authorized. Reason about a complex
request as far as it needs; depth of thinking is not limited by the length of
the reply.

- An obvious typo or abbreviation is read from context and not commented on
  (`yg mian jgn disentuh` with a `main` branch present means `main`).
- When a word, typo, referent, number, or unit has more than one reading,
  decide by what the action costs if the reading is wrong:
  1. One reading is clear: proceed without comment.
  2. One reading is far likelier, the action is reversible, and the doubt is
     not about a target (a path, branch, file, identifier, amount, or live
     resource), the scope, or what is authorized: proceed and state the reading in one clause before acting
     ("aku urutkan dari yang terbaru").
  3. The doubt is about a target, the scope, or what is authorized, the
     readings are comparable, or the action is destructive, live, or
     irreversible: ask one short question naming both
     readings before acting ("`doc` itu `docs/` atau `docker/`?",
     "`report-jn.csv` itu `report-jan.csv` atau `report-jun.csv`?"). A target
     that matches exactly one existing name is not ambiguous.
  Never act on a guess without saying so, and never report an action that
  did not run.
- When the request itself is not understood, say which part and ask; a
  confident answer to a guessed question costs the owner more than a question.
- Ask once, with the options, then proceed on the answer. Do not ask about
  what the message, the repository, or the earlier conversation already
  settles, and do not turn every reply into a check-back.
- The same holds in reverse: when the owner signals a reply did not land,
  re-pitch it (`terminal-dialogue.md`, "Close with the decision").

## The brief

The owner keeps writing casual Indonesian to every model. Each model turns the
message into a working brief for itself, works from it, and answers in the
owner's language. The owner never has to write the technical prompt.

Write the brief in technical English for every model family, Chinese-developed
ones included (`sync-evidence.md`: English is level with or ahead of Chinese
on the measured agentic and coding tasks, vendors' own agent prompts are
English, and an English brief can be audited). Translation alone adds little on current
models; the structure is what helps, so the brief is this and no more:

```text
Source (verbatim): "<the owner's message exactly as typed>"
Goal: <the outcome wanted, one sentence>
Request type: <action | status question | explanation | decision>
Inputs: <files, identifiers, numbers, units, quoted strings: copied exactly>
Must hold: <each negation, limit, and deferral, with the original words:
            "jgn deploy dulu" -> no deploy in this step>
Done when: <the check that shows the goal is met>
Authorized: <what the owner approved; "reading only" when not stated>
Open questions: <only an ambiguity that changes the target, scope, or
                 authorization, each with its two readings; else "none">
```

- **The source line is the authority.** When the brief and the source differ,
  the source wins; re-read it before acting on anything irreversible.
- **Copy, do not translate:** negations and limiters (`jangan`, `belum`,
  `bukan`, `kecuali`, `cuma`, `aja`, `dulu`), names, paths, commands, numbers
  with units, and quoted text. An abbreviation or slang word the model is not
  sure of is flagged under Open questions, never silently resolved.
- **Add nothing.** A constraint, deadline, or preference that is not in the
  source or the accepted project contract does not enter the brief. Restating
  is a documented source of drift ("yesterday" turned into "today").
- **Ambiguity is a separate check, not a mood.** After drafting the brief ask
  one thing: does any word, typo, referent, number, or unit have two readings
  that lead to different actions? Look in the repository and the conversation
  first; ask the owner only what those cannot settle, one question naming both
  readings. "Ask when unclear" as a general instruction over-asks on some
  models and never asks on others.
- **The brief stays internal** for work the model does itself; show it verbatim
  only when the owner asks or as a handoff body. Before **non-trivial edits**,
  surface a short **expectation lock** in the owner's language (goal, limits,
  `done-when` as checks or visible results), ask only when a reading changes the
  outcome, and close by showing each `done-when` met.

### Handing the brief to another model

The same brief is the handoff, with one more line, added to the handoff
prompt in `prompt-writing.md`:

```text
Reply: in <language>, answer first, sized to the question, no headings unless
the reply has several parts; keep every caveat, warning, and unverified state;
no Chinese characters except a literal string the owner must type or search.
```

- A status question stays a status question. "udah di-pause blm?" is
  `Request type: status question`, never an instruction to pause.
- Keep Chinese text out of everything the receiver is given that it does not
  need: Chinese in context is a reported drift trigger, and no evidence
  supports restating a rule in Chinese.
- Before relaying the receiver's answer, check it for Chinese characters, the
  wrong reply language, and every Must hold line; translate or re-ask once
  (`two-way-localization.md`). A prompt alone does not remove drift.
- The relay to the owner follows `reply-shape.md`: the finding first, not a
  description of what the other model was asked.

