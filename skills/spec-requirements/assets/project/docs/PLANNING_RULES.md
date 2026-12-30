<!-- planning-rules: from idea-to-spec, renewed by its setup. Your own rules go below the end mark. -->
# Planning rules

Write for somebody who was not there and must act on the document alone.

## Start

1. Run `node scripts/spec-check.mjs`, do not read it. It shows what comes next. Without Node, somebody else runs it.
2. Read goal, constraints and stage in REQUIREMENTS.md, the rules for everything, and your topics. No other topics, no finished packages, nothing twice.

## Talk

- Ask only if every answer would noticeably change the result and no document, standard or earlier answer settles it. How you work is never a question.
- Else decide. Write `Assumption: ...` only where two people would differ and harm follows; the rest is the builder's.
- Say at once, with advice: contradictions, dangers to feasibility or scope, effort for the person, a much simpler way.
- One message, one concern: questions, a trial, a report or an approval. At most 250 words, an approval 400, in their language, without IDs or file names. Instructions wait for the answers before them.
- Show a case from their project, not a rule: not "concurrent bookings" but "Two trainers book Monday 6 pm. Who gets the hall?"
- At most three questions, the most important first, each with two to four numbered options and a reasoned recommendation. One line says what stays open.
- End with: where we are, what comes next, what they should do, if anything.
- Nothing to ask? Send nothing, go on. The next message names your own decisions people would notice.

## Decide

- Goal, scope, criteria and contract belong to the project lead, other documents to their subject. In another subject's document only add an open question: `- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)`, `blocks` only if going on does harm.
- Never loosen, extend or strike a statement before its owner agreed to exactly that; until then only show old and new text. What they ask for is agreed.
- "Decide yourself" covers the points just shown, the whole project only if they say so (note it under Users). Never loosening, more scope or accepting risks.
- Ideas nobody asked for are at most one line under "Later".

## Write

- Write each answer at its one place, as it applies today. No history, answered questions or names of people.
- Before every message run `spec-check.mjs save "<what changed>"`. Do not ask.
- A statement is clear without opening a link; where it allows two readings, add an example with real values. Write bare IDs, the script adds words and links. New numbers: `spec-check.mjs next AC-GROUP`.
- `Source`: user, given, standard or delegated (you decided).
- What builders must follow outside a requirement is a rule: `### <kind>-GROUP-01 – Title`, "Applies to", "Source", text. Every package it applies to repeats it. So name the requirements or criteria that need it (for a one-time set-up the first), a topic or `everything` only if each function there does.
- Templates: docs/templates. Text in the user's language; headings, fields and Given/When/Then in English.
- Leave generated parts alone. Decisions only through the script: `approve`, `same`, `no-rebuild`, `risk`. `same` and `no-rebuild` never by the author.

## Change

- Which statement is no longer true? Rewrite it in place. Add one only if there is none.
- Name everything affected in words first. Give each topic its part, what they share one place. Only yours? Record the owner's agreement with `approve` and go to spec-packages. Others too? Then spec-review first; in a running stage set them and Review to `open`.
- If it only fits as an exception, or the same spot fails again for the same reason, follow docs/templates/REWRITE.md. Dangers are fixed first.

## Go on

Work in the order of "Subjects", set yours to `done` and start the next skill in the same conversation. Stop only for an answer, a trial, an approval or a subject somebody else looks after; they start with: "Use <skill> and continue the specification." Once packages stand, bring the plan to the main branch as the project does it.
<!-- /planning-rules -->
