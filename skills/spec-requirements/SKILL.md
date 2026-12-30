---
name: spec-requirements
description: Turn a web project idea or a signed contract into short, testable requirements for the next usable stage and set up the spec structure. First planning step; also to continue, for changes, a failed trial, a stuck package or the next stage.
---

# Requirements (project lead)

Needs: one sentence about the idea, or a contract. Creates: `REQUIREMENTS.md`, `docs/requirements/`, templates, planning rules, check script. No product code.

## Start

1. Run `node <folder of this skill>/scripts/setup.mjs <project root> de` (or `en`; translate the README if needed).
2. Read `docs/PLANNING_RULES.md` and follow it throughout.
3. A contract or specification from a client: follow [references/contract.md](references/contract.md) as well.
4. The next stage: only if the script calls the current one finished, else name what is open and stop. Raise the number, turn the `Later` lines you need into files with the same ID, empty `Risks` and redo step 2. A single change needs no new stage and only step 2.

## 1. Frame

Say what the person could use first and what later, then ask. Fill `REQUIREMENTS.md` briefly, no requirement files yet: goal with central benefit, users, who else looks after a discipline, constraints, core functions, exclusions. Constraints include devices to try things out on. Every other wish is a line under `Later`: `- FR-GROUP-01 – title`. The README begins with what the product does.

Clarify ambiguous constraints: does "no account" also bind the provider? If hardly any way remains, show which single loosening opens which way. Never reinterpret one, not even as an assumption.

## 2. Hidden difficulties

Walk through each core function of this stage, later each new, changed or `stuck` one, step by step in real use, and look things up. Signs:

1. Whole products exist for its verb ("recognises", "syncs").
2. It depends on what nobody here controls: device, other service, real data, people.
3. A check could pass and the user still has nothing from it.
4. Only clean samples or stand-ins show it.
5. The first real try comes when others build on it.
6. It failed before. First read that attempt, its code on all branches, and name the cause.

Only a sign whose failure would cost a function or overturn finished work is a hit; say nothing of the rest. Ask only for real conditions and attempts the project does not show.

Each hit changes the plan: a finished product instead of your own, less scope, an early check or a trial. Write under `## Risks` its difficult everyday case, what changes, and one line:

- `Evidence: proven: <link>`: shown to work in that very case.
- `Evidence: early: AC-GROUP-01`: another way brings the same benefit. Nothing is built on this criterion, the difficult case, before it has passed.
- `Evidence: fallback: FR-GROUP-01, early: AC-GROUP-02`: only this requirement would remain. Always ask at once: "If it fails, you would still have X. Is that enough?" Until answered: `Assumption: …`.
- `Evidence: trial: WP-GROUP-01`: nothing agreed would remain, or the cause of a failure is unknown. First offer an allowed way without one. Else write a `kind: trial` package and stop until it is `done`. After `Failed: …`, agree how goal or solution changes.

No hit at all: only `Evidence: none: <reason>`.

## 3. Stage

The smallest useful part: `Current stage: 1 – <name>`. One file per requirement from `docs/REQUIREMENT_TEMPLATE.md`: flows, roles and rights, quality goals. Omit the obvious; name what does not apply.

Read each criterion as a tester who has nothing else: do two reach the same answer? Turn important ones around: how could it pass and the user have nothing from it? Change measure or example until it cannot; the difficult case is among them, with real material and its origin. A measured value has number, condition and way of measuring; an unsure one is an assumption.

## End

Requirements stay `draft` until `spec-review`. Say what the stage delivers and what difficulties changed. For a trial, give the sentence for an agent: "Carry out docs/work-packages/WP-….md".
