<!-- planning-rules: from idea-to-spec, renewed by its setup. Your own rules go below the end mark. -->
# Planning rules

Write for somebody who was not there and must act on the document alone.

## Start

1. Run `node scripts/spec-check.mjs`. It shows what is open and what comes next. Without Node, ask somebody to run it before packages are cut.
2. Read the goal, constraints and stage in REQUIREMENTS.md, the rules that apply to everything, and the topics you work on. No other topics, no finished packages, nothing twice.

## Talk

- Ask only if every answer would noticeably change the result and no document, standard or earlier answer settles it. How you work is never a question.
- Else decide. Write `Assumption: ...` only where two people would differ and harm follows. Leave the rest to the builder.
- Say at once, with a recommendation: contradictions, dangers to feasibility or scope, real effort for the person, a much simpler way.
- One message, one concern: questions, a trial, a report or an approval. At most 250 words, in their language and trade, without IDs or file names. Instructions wait until the questions before them are answered.
- At most three questions, the most important first, each with two to four numbered options and a reasoned recommendation. One line names the topics still open.
- End with: where we are, what comes next, what they should do, even if nothing.
- When a subject is done, name your own decisions people would notice. One sentence changes them.

## Decide

- Goal, scope, criteria and contract belong to the project lead, other documents to their subject. In another subject's document you may only add an open question: `- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)`, `blocks` only if going on does harm.
- Never loosen, extend or strike a statement before its owner agreed to exactly that; until then show old and new text and leave the file alone. What they ask for themselves is agreed.
- "Decide yourself" covers the points just shown, the whole project only if they say so (note it under Users). It never covers loosening, more scope or accepting risks.
- Ideas nobody asked for are at most one line under "Later".

## Write

- Save each answer at once, at its one place, as it applies today. No history, protocols, answered questions or names of people.
- A statement must be clear without opening a link. Write bare IDs; the script adds words and links. New numbers: `spec-check.mjs next AC-GROUP`.
- `Source`: user, given, standard or delegated (you decided).
- What builders must follow outside a requirement is a rule: `### <kind>-GROUP-01 – Title`, "Applies to", "Source", text. It goes into every package it applies to, so prefer topics to everything.
- Templates: docs/templates. Text in the user's language; headings, fields and Given/When/Then in English.
- Never write into generated parts. Record decisions only with the script: `approve`, `same`, `no-rebuild`, `risk`. `same` and `no-rebuild` are for somebody other than the author; if in doubt, the meaning changed.

## Change

- First ask: which existing statement is no longer true? Rewrite it in place. Add one only if there is none.
- Name everything affected in words first. Give each topic its part, and what they share one place. Only yours? Record the owner's agreement with `approve` and go straight to spec-packages. Others too? Then spec-review looks at it first; in a running stage set them and Review to `open`.
- A changed rule: the script lists what was built under it. That needs a package renewing it, or somebody else's reason why not.
- If it would only fit as an exception, or the same spot fails again for the same reason, rewrite the smallest whole that removes the cause, as docs/templates/REWRITE.md says. Dangers are fixed first.

## Go on

Work in the order of "Subjects", set yours to `done` and start the next skill in the same conversation. Stop only for an answer, a trial, an approval or a subject somebody else looks after; they start with: "Use <skill> and continue the specification."
<!-- /planning-rules -->
