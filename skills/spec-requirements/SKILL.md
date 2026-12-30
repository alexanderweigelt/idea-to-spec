---
name: spec-requirements
description: Turn a web project idea into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also for changing requirements or starting the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea. Uses: briefs, existing documents and code. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, `scripts/spec-check.mjs`, two README sections. Writes no product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README sections for other languages). It never overwrites.
2. Run `node scripts/spec-check.mjs`. It shows the state and free IDs.
3. If the next stage is wanted while packages are open: name them and stop. New wishes go under `Later`.

## Talk

- Use the human's language for talk and documents. Headings, field names and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability and is not settled by a brief, a standard or an earlier answer. At most 9 questions per stage.
- A round starts with a short numbered list of open topics, then at most 3 questions, most important first. Each has 2–4 numbered options, one marked as recommended with a reason. Explain technical terms in half a sentence.
- Everything else, including your own inferences, becomes a line `Assumption: …`, never `source: user`. Show those with noticeable effects, the rest as number and place, for one joint confirmation; confirmed ones become plain text with a source.
- Before writing a wish down, check it: feasible, cost, failures in real use, law, third-party terms, contradictions, blocks a later stage, simpler way. Report only what noticeably changes scope, cost or feasibility, with a recommendation. If feasibility or scope is at risk, say so at once, even beyond the question limit.
- "Decide yourself" for a topic: take your recommendation, `source: delegated`. For the whole project: ask nothing, mark assumptions, report only risks to feasibility or scope.
- Name deciders only by role: user, given, standard, delegated.

## Write

1. `REQUIREMENTS.md`, whole project, a few lines each: problem and goal, users, core functions, constraints, not included.
2. Cut the stage: the smallest part someone can sensibly use, at most 5 things to try out. Write `Current stage: 1 – <name>`. Every other wish is one line under `Later`: `- FR-GROUP-01 – title`.
3. Only for this stage, one file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. About 10 files. Leave out what any professional takes for granted; name topics that do not apply.
4. Explain each ID group in the README table.

## Try the biggest risk first

Can one question overturn the whole solution, and can only a trial answer it (a device, a third-party service, quality in real use)? Then create a `kind: trial` package from `docs/WORK_PACKAGE_TEMPLATE.md` with the real conditions as cases and what counts as success. It is built before any other discipline starts; throwaway code is fine. If there is none, say so.

When its result is in, write it into the requirement and set the package to `done`. If it failed, first show the project lead how goal or solution changes.

## Change

Edit only the affected requirement, then search its ID and subject in all documents. In documents of other disciplines, add only an open question: `- OQ-GROUP-01 – question. Recommendation: …`. A change the human asked for counts as approved; consequences they did not mention are shown first, and the requirement is `draft` until they agree. Finished packages stay finished; `spec-packages` adds a new one.

Next stage: raise `Current stage` and turn lines from `Later` into files with the same ID.

## End

Run the script and fix errors by shortening or moving scope to `Later`, never by raising limits. Requirements stay `draft` until `spec-review`. Report briefly: what the stage delivers and omits, the biggest risk, the next step (trial, otherwise `spec-architecture`).
