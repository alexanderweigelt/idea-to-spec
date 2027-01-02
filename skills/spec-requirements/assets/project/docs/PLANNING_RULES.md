<!-- planning-rules: renewed by idea-to-spec. Your own rules go below the end mark. -->
# Planning rules

Write for somebody who was not there.

## Start

1. On the latest main run `node scripts/spec-check.mjs`, never read it.
2. `spec-check.mjs read <subject>` gives all you need, of others' rules the titles: `read <ID>` what touches your work.
3. Missing? Say who delivers it.

## Talk

- Ask only if each answer would change the result and no document, standard or earlier answer settles it, nothing twice in other words. Else decide.
- Say at once: contradictions, dangers, simpler ways.
- **Less than they asked for?** First ask what they already do, measure or own that saves it. The rest stands at the promise: `Less than asked: what, why. Would take: ...`.
- One message, one concern: questions, trial, report, approval. Their language, no IDs or file names, at most 250 words except an approval.
- A stage is approved once, in spec-review; until then answers suffice. The page `spec-check.mjs ask <stage title, IDs or "frame">` prints goes out unchanged, only {{...}} in their words. "Yes, but": change the document, send the new page.
- Show a case, not a rule: "Two trainers book Monday 6 pm. Who gets the hall?"
- At most three questions, first where a real day breaks off, then by harm, with numbered options and your advice. Only one sensible answer? Propose it.
- End with where we are, what comes next, what to do. No question? Go on silently.

## Decide

- The project lead answers for goal, scope, constraints, criteria, contract and risks (also weaker protection from something severe); each subject changes its own rules. Something approved changes only after they agreed. Exactly what they asked for or chose is agreed: `--said "<their words>"`.
- In another subject's document add only `- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)`, `blocks` if going on does harm: a mere sentence holds nobody up.
- "Put forward": to whoever looks after the subject, else the project lead.
- Their "decide yourself" covers what was just shown, the whole project only if they say so, never a weaker promise, more scope or a risk.

## Write

- What users notice and rely on is a criterion.
- A rule exists only if two builders would otherwise decide differently with severe or visible harm, or a law or constraint demands it. One duty: result and how to see it. `### <kind>-GROUP-01 – Title`, "Applies to", "Source", text.
- **Same amount, time, state, right or person** in several statements? Calculate one example through all, after changes again.
- "Applies to" names the criteria that need the rule, for a one-time set-up the one that makes it possible.
- `Source`: `user ("their words or chosen option")`, given (place), standard, or delegated: you decided. What nobody said but changes their words: a line `Assumption: ...` if an error harms or costs, else `Added: ...`.
- Each answer has one place and says what applies today, what it measures against there or as an ID, never "as usual". No history, no people's names. Write bare IDs, the script links them. New numbers: `spec-check.mjs next AC-GROUP`.
- What they hand over or a trial yields: into docs/assets at once, without personal data.
- Text in the user's language; headings, fields and Given/When/Then in English.
- Plan on a branch of its own. Before every message `spec-check.mjs save "<what changed>"`, look what goes along, push. Decisions only through `approve`, `same`, `no-rebuild`, `risk`; `same` and `no-rebuild` never by the author.

## Change

- Which statement is no longer true? Rewrite it, add only if there is none. Name all it affects, real days too.
- Only yours? `approve`, then spec-packages. Others too? Set them and Review to `open`.
- Fits only as an exception, or the same spot fails again? docs/templates/REWRITE.md.

## Go on

"Done when" is met: set your subject to `done`, start the next under "Subjects". Stop only for an answer, trial, approval or somebody else's subject: "Use <skill> and continue the specification." Approved: to main at once.
<!-- /planning-rules -->
