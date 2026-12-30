---
name: spec-packages
description: Cut the approved stage of a web project spec into a few work packages, each one new thing a person can try out. Use after spec-review, or when a change needs new work.
---

# Work packages

Needs: an approved stage. Uses: all spec documents. Creates: `docs/work-packages/`; the script writes `WORK_PACKAGES.md`.

## Start

Run `node scripts/spec-check.mjs`. If it does not say `Free to build`, name what is missing and the skill for it, and create no build package. Usually that is `spec-review`. If it says `OUTDATED`, resolve that first. Then read the documents of all disciplines; what they settle holds.

## Cut

A package delivers exactly one new thing a person can try out afterwards, with everything it needs: interface, logic, data and tests. "A member submits a receipt and sees it in the list."

- Nothing to try out on its own (one layer, a table, a setting, a test suite, "set up the project"): put it into the package that first needs it. The first package brings the project skeleton and its test command.
- Two things that can be tried out and used independently: split. Numbers of criteria, files or hours are no reason to split.
- `needs` lists only what makes starting technically impossible. The order is the number: riskiest first. Number across all groups: `WP-LOAN-01`, `WP-LIST-02`.
- At most 5 build packages per stage. If it takes more, the stage is too big: propose to the project lead which function moves to `Later`. If the project is delegated, move it yourself and say so.
- Every requirement of the stage is in at least one package.

## Check the cut once

Before writing files, check the whole list (title, goal, covered requirements) against the rules under "Cut": what to merge, what to split? Better, let an agent do it that does not know this conversation. Apply what is right, without a second round.

## Write

One file per package from `docs/WORK_PACKAGE_TEMPLATE.md`, `kind: build`. The goal says what a person does and sees. Link requirements; copy no criteria and decide nothing that is not in the spec: a missing decision belongs into the requirement or decision it concerns.

If a question can only be answered by trying, create a `kind: clarify` package, and let the packages that wait for it list it in `needs`. If the answer determines which packages exist, do not invent them: creating them is part of its goal.

After a change, finished packages stay finished; new work is a new package.

## End

Run the script and fix its errors, never by raising limits. Tell the human the number of packages, the order in one line and what the first one delivers. Do not ask them to confirm the cut. Next step: `spec-rules`.
