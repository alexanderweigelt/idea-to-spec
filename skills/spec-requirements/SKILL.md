---
name: spec-requirements
description: Turn a web project idea into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also for changing requirements or starting the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea. Uses: briefs, documents, code. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, check script, README sections. No product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README sections if needed). It never overwrites.
2. Run `node scripts/spec-check.mjs`. If it says `OUTDATED`, resolve that first.
3. Read the overview documents of all disciplines. What they settle holds.
4. Next stage wanted, but the current one is not finished: name what is open and stop.

## Talk

- Use the human's language for talk and documents; headings, field names and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability and no brief, standard or earlier answer settles. At most 9 questions per stage.
- A round starts with a short numbered list of open topics, most important first, then at most 3 questions, each with 2–4 numbered options, one marked as recommended with a reason. Explain technical terms. Write answers into their files after each round.
- All else, also your own inferences, becomes a line `Assumption: …`, never `source: user`. Name those with noticeable effects or cost, the rest as number and place, for joint confirmation; confirmed ones become plain text with a source.
- Check each wish first: feasible, cost, work the human must do to set up and run it, failures in real use, law, third-party terms, contradictions, blocks a later stage, simpler way. Report noticeable effects only, with a recommendation; risks to feasibility or scope at once, even beyond the limit.
- An answer about a detail never approves more scope. Name an extension as such and have it confirmed.
- "Decide yourself" for a topic: `source: delegated`. For the whole project: ask nothing, report only such risks.
- Name deciders by role only: user, given, standard, delegated.

## Write

1. `REQUIREMENTS.md`, whole project, a few lines per section.
2. Cut the stage: the smallest part someone can sensibly use, at most 5 things to try out. `Current stage: 1 – <name>`. Other wishes are one line under `Later`: `- FR-GROUP-01 – title`.
3. Only for this stage, one file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. About 10. Omit the obvious; name topics that do not apply.
4. Explain each ID group in the README table.

## Biggest risk

Always fill this section: what could overturn the solution, with a difficult everyday case, or why nothing. Add a line `Evidence: …`: what proves that the countermeasure works in that case. Documentation of the problem is no proof. Without proof, name the criterion a human will check or, if the whole solution depends on it, create a `kind: trial` package from `docs/WORK_PACKAGE_TEMPLATE.md`: real conditions as cases, what counts as success. An implementing agent carries it out before any other discipline starts, writes `Passed: …` or `Failed: …` under `Result` and sets `done`. Then put the answer into the requirement; if it failed, first agree with the project lead how goal or solution changes.

## Change

Edit only the affected requirement; search its ID and subject everywhere. Other disciplines' documents get only an open question: `- OQ-GROUP-01 – question. Recommendation: …`. A change the human asked for is approved; unmentioned consequences keep it `draft` until agreed. Finished packages stay finished.

Next stage: raise `Current stage`, turn `Later` lines into files with the same ID.

## End

Run the script and fix errors by shortening or moving scope to `Later`; never raise a limit or suggest it. Requirements stay `draft` until `spec-review`. Report what the stage delivers and omits, the risk, next step: trial, `spec-design` (with a user interface) or `spec-architecture`.
