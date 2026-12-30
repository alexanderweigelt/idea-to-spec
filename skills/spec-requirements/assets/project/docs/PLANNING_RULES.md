<!-- planning-rules: renewed by spec-requirements; put rules of this project below the end mark -->
# Planning rules

For planning only; whoever builds follows AGENTS.md.

## Start

1. Run `node scripts/spec-check.mjs`. `OUTDATED`: resolve that first. `PLANNING BLOCKED`: pass the reason on and stop without a proposal; only `spec-requirements` resolves it. A needed document is missing: name the skill that creates it and stop.
2. Read the overview documents and decisions of all disciplines. What they settle holds.

## Talk

- Use the human's language, also in the documents; headings, fields and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability: per stage at most 9 questions in `spec-requirements`, 3 in any other skill.
- A round: the open topics as a numbered list, most important first, then at most 3 questions, each with 2–4 numbered options, one recommended with a reason. Explain technical terms. Save the answers each time.
- All else, also what you infer, becomes a line `Assumption: …`. Name those with noticeable effects, the rest as number and place, for joint confirmation.
- Check each wish and solution: feasibility, cost, setup and upkeep by the human, failures in real use, law, third-party terms, contradictions, a simpler way. Report noticeable effects with a recommendation; a risk to feasibility or scope at once.
- More scope, a loosened constraint or another goal needs its own confirmation. So does weakening or delaying what a contract owes. Until then new scope is a line under `Later`.
- "Decide yourself" covers the points just presented, source `delegated`, never the line above. Only if the human explicitly says so for everything, write `Whole project delegated (source: user).` under `Constraints`; from then on ask only about risks to feasibility or scope.

## Write

- For a reader who was not there: short sentences, nothing that needs an ID looked up. The script turns a bare ID into a link with its title.
- One place per statement, the document of the discipline responsible. In other disciplines' documents add only `- OQ-GROUP-01 – question. Recommendation: …`; `spec-review` answers it.
- What design, architecture and security demand from the builder stands under `### short title` with exact values and wording; packages choose it by title.
- Missing or unclear after the approval: a small thing becomes an `Assumption: …` in the document responsible, and work goes on. What changes scope, cost, feasibility or direction goes to `spec-review`.
- Only what this stage needs and what holds now: no code, history, logs, commit hashes. Sources are roles, never names.

## Change

1. Search subject and ID everywhere and say in words what is affected.
2. What the human asked for is approved. Consequences they did not mention keep the requirement `draft` until they agree.
3. Only your discipline is affected: change document and packages yourself. Otherwise `spec-review` resolves just this. Constraint or biggest risk affected: `spec-requirements` first.
4. Something new during a stage: recommend now or `Later`, and what must give way.
5. Open packages take over new wording by themselves; take removed criteria out of `covers`. A change to finished work is a new package in the current stage.
6. Something built is dropped or postponed: its criterion now demands that it is gone and says what happens to its data. Only when that is built, delete the requirement or move it to `Later`.
7. The script names changed rules that something built uses. Add a package with the rule in `covers`, the criteria to check again and what happens to existing data.
8. The package removes a danger: add `urgent: <danger>` to its head.

## End

Run the script and fix the errors in your own documents. Never raise a limit: shorten, or move scope to `Later`. Report briefly, with the next skill.
<!-- /planning-rules -->
