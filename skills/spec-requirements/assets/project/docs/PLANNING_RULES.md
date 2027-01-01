<!-- planning-rules: renewed by idea-to-spec. Your own rules go below the end mark. -->
# Planning rules

Write for somebody who was not there. "Usually" may be left with a reason, the rest is duty.

## Start

1. Get the latest main, run `node scripts/spec-check.mjs`, never read it; it shows what comes next.
2. `spec-check.mjs read <subject>` gives all you need, of others' rules the titles: `read <ID>` what touches your work. Nothing else, nothing twice.
3. Something missing? Say what and who delivers it.

## Talk

- Ask only if each answer would change the result and no document, standard or earlier answer settles it, never how you work. Else decide.
- Say at once with advice: contradictions, dangers, a simpler way.
- **Less than they asked for?** First look for what saves it in what they already do, measure or own, and ask. The rest stands at the promise: `Less than asked: what, why. Would take: ...`.
- One message, one concern: questions, trial, report, approval. In their language, without IDs or file names, at most 250 words, except an approval.
- A stage is approved once, in spec-review; until then answers suffice. The page is what `spec-check.mjs ask <stage title, IDs or "frame">` prints, its {{...}} filled in. Never shorten it.
- Show a case of theirs, not a rule: "Two trainers book Monday 6 pm. Who gets the hall?"
- At most three questions, first where a real day breaks off, then by harm, with numbered options and a reasoned recommendation. Only one sensible answer? Show it as your proposal.
- End with where we are, what comes next, what to do. No question? Go on silently.

## Decide

- The project lead answers for goal, scope, constraints, criteria, contract and risks (also weaker protection from something severe); each subject changes its own rules. Something approved changes only after they agreed. What they ask for or choose is agreed: `--said "<their words>"`.
- In another subject's document only add `- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)`, `blocks` only if going on does harm.
- "Put forward" goes to whoever looks after the subject, else to the project lead.
- Their "decide yourself" covers what was just shown, the whole project only if they say so, never a weaker promise, more scope or a risk.

## Write

- What users notice and rely on is a criterion.
- A rule exists only if two builders would otherwise decide differently with severe or visible harm, or a law or constraint demands it. One duty: result and how to see it. `### <kind>-GROUP-01 – Title`, "Applies to", "Source", text.
- "Applies to" names the criteria that need the rule, for a one-time set-up the one that makes it possible.
- `Source`: `user ("their words or chosen option")`, given (place), standard, or delegated: you decided. What nobody said but changes their words: a line `Assumption: ...` if an error harms or costs, else `Added: ...`.
- Each answer has one place and says what applies today. What it measures against stands there or as an ID, never "as usual". No history, no people's names. Write bare IDs, the script links them. New numbers: `spec-check.mjs next AC-GROUP`.
- What they hand over or a trial yields: into docs/assets at once, without personal data.
- Templates: docs/templates. Text in the user's language; headings, fields and Given/When/Then in English.
- Before every message: `spec-check.mjs save "<what changed>"`. Decisions only through `approve`, `same`, `no-rebuild`, `risk`; `same` and `no-rebuild` never by the author.

## Change

- Which statement is no longer true? Rewrite it, add only if there is none. Name all it affects, the real days too.
- Only yours? `approve`, then spec-packages. Others too? Set them and Review to `open`.
- Fits only as an exception, or the same spot fails again? docs/templates/REWRITE.md.

## Go on

"Done when" is met: set your subject to `done`, start the next under "Subjects". Stop only for an answer, trial, approval or somebody else's subject, started with: "Use <skill> and continue the specification." Bring what is approved to main at once.
<!-- /planning-rules -->
