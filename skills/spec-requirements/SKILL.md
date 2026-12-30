---
name: spec-requirements
description: Turn a web project idea into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also for changes, after a failed trial or for the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea. Uses: briefs, documents, code. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, check script. No product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README if needed).
2. Run `node scripts/spec-check.mjs`. If it says `OUTDATED`, resolve that first. Next stage wanted, this one unfinished: name what is open and stop.
3. Read the overview documents of all disciplines; they hold.

## Talk

- Use the human's language; headings, fields and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability and nothing has settled yet. At most 9 questions per stage.
- A round: short numbered list of open topics, most important first, then at most 3 questions, each with 2–4 numbered options, one recommended with a reason. Explain technical terms. Then save the answers in their files.
- All else, also what you infer, becomes a line `Assumption: …`. Name those with noticeable effects or cost, the rest as number and place, for joint confirmation.
- Check each wish: feasibility, cost, setup and upkeep by the human, failures in real use, law, third-party terms, contradictions, simpler way. Report noticeable effects only; risks to feasibility or scope at once.
- More scope, a loosened constraint or another goal needs its own confirmation.
- "Decide yourself" covers the points just presented, within the constraints, `source: delegated`. Only if the human explicitly says so for everything, write `Whole project delegated (source: user).` under `Constraints` and ask only about risks to feasibility or scope.

## 1. Frame

Fill `REQUIREMENTS.md` briefly, no requirement files yet: goal with central benefit, users, constraints, core functions. Other wishes are one line under `Later`: `- FR-GROUP-01 – title`.

Check the constraints together. Clarify ambiguous ones now: does "no account" also bind the provider? If hardly any way remains, show which single loosening opens which way. Never reinterpret one.

## 2. Biggest risk

Name it with a difficult everyday case and your countermeasure. If that fails, does anything in this stage still bring the agreed benefit? Another goal does not count. End with one line:

- `Evidence: proven: <link>`: shown to work in that case, not just a documented problem.
- `Evidence: fallback: FR-GROUP-01`: this requirement remains. Ask at once, always: "If it fails, you would still have X. Is that enough?"
- `Evidence: trial: WP-GROUP-01`: nothing remains. First look for an allowed way without a trial and offer it. Otherwise write a `kind: trial` package from `docs/WORK_PACKAGE_TEMPLATE.md` and stop until its `Result` says `Passed: …`. After `Failed: …`, agree with the project lead how goal or solution changes and redo this step.
- `Evidence: none: <reason>`

## 3. Stage

The smallest part someone can sensibly use, at most 5 things to try out: `Current stage: 1 – <name>`. One file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. Omit the obvious; name what does not apply.

Next stage: raise the number, turn `Later` lines into files with the same ID, redo step 2.

## Change

Edit only the affected requirement; search its ID and subject everywhere. Other disciplines' documents get only a question: `- OQ-GROUP-01 – question. Recommendation: …`. A change the human asked for is approved; unmentioned consequences keep it `draft` until agreed.

## End

Run the script and fix errors by shortening or moving scope to `Later`; never raise a limit or suggest it. Requirements stay `draft` until `spec-review`. Report what the stage delivers and omits, the risk, the next step: the trial and who does it, `spec-design` (user interface) or `spec-architecture`.
