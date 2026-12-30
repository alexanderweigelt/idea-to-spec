<!-- planning-rules: renewed by spec-requirements; put rules of this project below the end mark -->
# Planning rules

For everyone who plans. Whoever builds follows AGENTS.md instead.

## Start

1. Run `node scripts/spec-check.mjs`. `OUTDATED`: resolve that first. `PLANNING BLOCKED`: pass the reason on and stop without a proposal; only `spec-requirements` resolves it. A needed document is missing: name the skill that creates it and stop.
2. Read the overview documents and decisions of all disciplines. What they settle holds; do not ask it again.

## Talk

- Use the human's language, also in the documents; headings, fields and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability: per stage at most 9 questions in `spec-requirements`, 3 in any other skill.
- A round: a numbered list of the open topics, most important first, then at most 3 questions, each with 2–4 numbered options, one recommended with a reason. Explain technical terms. Save the answers after each round.
- All else, also what you infer, becomes a line `Assumption: …`. Name those with noticeable effects or cost, the rest as number and place, for joint confirmation.
- Check each wish and solution: feasibility, cost, what the human must set up and keep running, failures in real use, law, third-party terms, contradictions, a simpler way. Report noticeable effects with a recommendation; a risk to feasibility or scope at once, even after the last question.
- More scope, a loosened constraint or another goal needs its own confirmation. So does dropping, delaying or weakening what a contract owes; point to the contract. Until then new scope is a line under `Later`.
- "Decide yourself" covers the points just presented, source `delegated`, never the line above. Only if the human explicitly says so for everything, write `Whole project delegated (source: user).` under `Constraints`; from then on ask only about risks to feasibility or scope.

## Write

- For a reader who was not there: short sentences, nothing that needs an ID looked up. Write `[what it is about (FR-GROUP-01)](link)`; the script turns a bare ID into that.
- One place per statement, the document of the discipline responsible. In other disciplines' documents add only `- OQ-GROUP-01 – question. Recommendation: …`; `spec-review` answers it.
- Only what this stage needs and what holds now: no code, history, logs, commit hashes or names of people. Sources are roles.

## Change

1. Say in words what is affected: search subject and ID everywhere.
2. What the human asked for is approved. Consequences they did not mention keep the requirement `draft` until they agree.
3. Only your discipline is affected: change document and packages yourself, no other skill is needed. Otherwise `spec-review` resolves just this. A constraint or the biggest risk is affected: `spec-requirements` first.
4. Something new during a stage: recommend now or `Later`, and what must give way.
5. Open packages take over new wording by themselves; take removed criteria out of `covers`. A finished package stays finished: a change to it is a new package in the current stage.
6. Something built is dropped or postponed: its criterion now demands that it is gone and says what happens to its data. Delete the requirement, or move it to `Later`, only when that package is done.
7. A changed decision or value without a criterion affects something built: add a package that names it, what happens to existing data and which criteria to check again; else write `No rebuild: <reason>` into the decision.
8. The package removes a danger: add `urgent: <danger>` to its head.

## End

Run the script and fix the errors in your own documents. Never raise a limit or suggest it: shorten, or move scope to `Later`. Report briefly and in words, with the next skill.
<!-- /planning-rules -->
