---
name: spec-requirements
description: Turn a web project idea or a signed contract into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also to continue planning, for changes, after a failed trial or for the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea, or a contract. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, planning rules, check script. No product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README if needed).
2. Read `docs/PLANNING_RULES.md` and follow it throughout.
3. A contract or specification from a client: follow [references/contract.md](references/contract.md) as well.
4. The next stage: only if the script calls the current one finished, otherwise name what is open and stop. Raise the number, turn the `Later` lines you need into files with the same ID, empty `Evidence:` and redo step 2. A single change needs no new stage and skips the steps below.

## 1. Frame

Begin by saying what the person could use first and what later, then ask. Fill `REQUIREMENTS.md` briefly, no requirement files yet: goal with central benefit, users, who else looks after a discipline, constraints, core functions, exclusions. Constraints include the devices the human has for trying things out. Every other wish is a line under `Later`: `- FR-GROUP-01 – title`. The README begins with one or two sentences on what the product does.

Check the constraints together. Clarify ambiguous ones: does "no account" also bind the provider? If hardly any way remains, show which single loosening opens which way. Never reinterpret one, not even as an assumption: the human would notice only in the finished product.

## 2. Biggest risk

Name it with a difficult everyday case and your countermeasure. If that fails, does this stage still bring the agreed benefit? Another goal does not count. End with one line:

- `Evidence: proven: <link>`: the countermeasure was shown to work in that case. A documented problem proves only the problem.
- `Evidence: fallback: FR-GROUP-01`: this requirement remains. Ask at once, always: "If it fails, you would still have X. Is that enough?" Until answered, that is an `Assumption: …`; after a no, nothing remains.
- `Evidence: trial: WP-GROUP-01`: nothing remains. First seek and offer an allowed way without a trial, and ask for the real conditions of use. Then write a `kind: trial` package from `docs/WORK_PACKAGE_TEMPLATE.md` with these conditions as cases, and stop until it is `done` with `Passed: …`. An agent carries it out or prepares it for the human. After `Failed: …`, agree with the project lead how goal or solution changes and redo this step.
- `Evidence: none: <reason>`

## 3. Stage

The smallest part someone can sensibly use: `Current stage: 1 – <name>`. One file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. Omit the obvious; name what does not apply.

Read each criterion as a tester who has nothing else: starting state, action and visible result are there, and two testers reach the same answer. A measured value has number, condition and way of measuring; an unsure number is a starting value, marked as an assumption.

## End

Requirements stay `draft` until `spec-review`. Say what the stage delivers and omits, and the risk. For a trial, give the sentence for an agent: "Carry out docs/work-packages/WP-….md".
