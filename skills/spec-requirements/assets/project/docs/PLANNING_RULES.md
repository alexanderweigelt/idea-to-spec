<!-- planning-rules: renewed by the setup of idea-to-spec. Your own rules go below the end mark. -->
# Planning rules

Write for somebody who was not there. All is duty; "usually" may be left with a reason, "free" is yours.

## Start

1. Get the latest main. Run `node scripts/spec-check.mjs`, never read it; it shows what comes next.
2. Read docs/WHAT_WEIGHS.md, then goal, constraints, stage and your topics in REQUIREMENTS.md, and the rules for them. Nothing else, nothing twice.
3. Something you need is missing? Say what and who delivers it. A gap is no success.

## Talk

- Ask only if every answer would noticeably change the result and no document, standard or earlier answer settles it, never how you work. Else decide; `Assumption: ...` only if harm may follow.
- Say at once, with advice: contradictions, dangers, their effort, a simpler way.
- One message, one concern: questions, a trial, a report or an approval. At most 250 words, an approval 400, in their language, without IDs or file names.
- An approval is the page `spec-check.mjs ask <IDs, "frame" or stage title>` prints, its {{...}} filled in. What is missing belongs in the documents.
- Show a case from their project, not a rule: "Two trainers book Monday 6 pm. Who gets the hall?"
- At most three questions, most important first, each with two to four numbered options and a reasoned recommendation.
- End with: where we are, what comes next, what they should do.
- Nothing to ask? Go on; later name what they would notice.

## Decide

- The project lead answers for goal, scope, constraints, criteria, contract and risks, each subject for its rules. Change a statement only after they agreed to that. What they ask for is agreed: `--said "<their words>"`.
- Its own rules (standard, delegated) a subject changes itself. Weaker protection from something severe is the project lead's risk.
- In another subject's document only add `- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)`, `blocks` only if going on does harm.
- "Put forward" goes to whoever looks after the subject, else to the project lead. The rest you decide (`delegated`).
- Their "decide yourself" covers the points just shown, the whole project only if they say so (note under Users), never a weaker promise, more scope or a risk.
- Ideas nobody asked for: one line under "Later".

## Write

- What users notice and rely on is a criterion.
- A rule exists only if two builders would otherwise decide differently and something severe or visibly inconsistent follows, or if a law, constraint or standard demands it. One duty: result and how to see it, not mechanics. `### <kind>-GROUP-01 – Title`, "Applies to", "Source", text.
- Every package a rule applies to repeats it. So name the criteria that need it, for a one-time set-up the first.
- `Source`: `user ("their words or chosen option")`, given (place), standard, or delegated: you decided, also what they only did not object to.
- Each answer has one place and says what applies today, clear without a link; an example settles two readings. No history, no names of people. Write bare IDs, the script adds words and links. New numbers: `spec-check.mjs next AC-GROUP`.
- Templates: docs/templates. Text in the user's language; headings, fields and Given/When/Then in English.
- Before every message: `spec-check.mjs save "<what changed>"`. Decisions only through `approve`, `same`, `no-rebuild`, `risk`; `same` and `no-rebuild` never by the author.

## Change

- Which statement is no longer true? Rewrite it, add only if there is none. Name everything affected. Do the "Cases" still hold?
- Only yours? `approve`, then spec-packages. Others too? Set them and Review to `open`.
- Fits only as an exception, or the same spot fails again? docs/templates/REWRITE.md, danger first.

## Go on

"Done when" is met: set your subject to `done`, start the next under "Subjects". Stop only for an answer, a trial, an approval or somebody else's subject; they start with: "Use <skill> and continue the specification." Bring what is approved to the main branch at once.
<!-- /planning-rules -->
