---
name: spec-requirements
description: Turn a web project idea into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also for changes, after a failed trial or for the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, check script. No product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README if needed).
2. Run `node scripts/spec-check.mjs`. If it says `OUTDATED`, resolve that first. For a next stage or a change, follow [references/change.md](references/change.md).
3. Read the overview documents of all disciplines; they hold.

## Talk

- Use the human's language; headings, fields and Gherkin keywords stay English.
- Ask only what changes scope, cost, feasibility or testability and nothing has settled yet. At most 9 questions per stage.
- A round: numbered open topics, most important first, then at most 3 questions, each with 2–4 numbered options, one recommended with a reason. Explain technical terms. Then save the answers.
- All else, also what you infer, becomes a line `Assumption: …`. Name those with noticeable effects or cost, the rest as number and place, for joint confirmation.
- Check each wish: feasibility, cost, setup and upkeep by the human, failures in real use, law, third-party terms, contradictions, simpler way. Report noticeable effects only, risks to feasibility or scope at once.
- More scope, a loosened constraint or another goal needs its own confirmation.
- "Decide yourself" covers the points just presented, within the constraints, `source: delegated`: people say it to skip details, not to give up their wishes. Only if the human explicitly says so for everything, write `Whole project delegated (source: user).` under `Constraints` and ask only about risks to feasibility or scope.

## 1. Frame

Fill `REQUIREMENTS.md` briefly, no requirement files yet: goal with central benefit, users, constraints, core functions. Other wishes are one line under `Later`: `- FR-GROUP-01 – title`.

Check the constraints together. Clarify ambiguous ones: does "no account" also bind the provider? If hardly any way remains, show which single loosening opens which way. Never reinterpret one, not even as an assumption: the human would notice only in the finished product.

## 2. Biggest risk

Name it with a difficult everyday case and your countermeasure. If that fails, does this stage still bring the agreed benefit? Another goal does not count. End with one line:

- `Evidence: proven: <link>`: the countermeasure was shown to work in that case. A documented problem proves only the problem.
- `Evidence: fallback: FR-GROUP-01`: this requirement remains. Ask at once, always: "If it fails, you would still have X. Is that enough?" Until answered, that is an `Assumption: …`; after a no, nothing remains.
- `Evidence: trial: WP-GROUP-01`: nothing remains. First seek and offer an allowed way without a trial. Otherwise write a `kind: trial` package from `docs/WORK_PACKAGE_TEMPLATE.md` and stop until it is `done` with `Passed: …`. An implementing agent carries it out or prepares it for the human. After `Failed: …`, agree with the project lead how goal or solution changes and redo this step.
- `Evidence: none: <reason>`

## 3. Stage

The smallest part someone can sensibly use, at most 5 things to try out: `Current stage: 1 – <name>`. One file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. Omit the obvious; name what does not apply.

## End

Run the script; fix errors by shortening or moving scope to `Later`, never raise a limit or suggest it. Requirements stay `draft` until `spec-review`. Report what the stage delivers and omits, the risk, next step: for a trial the sentence to give an agent, "Carry out docs/work-packages/WP-….md", else `spec-design` (user interface) or `spec-architecture`.
