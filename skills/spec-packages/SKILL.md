---
name: spec-packages
description: Cut the approved stage of a web project spec into a few work packages, each one new thing a person can try out. Use after spec-review, or when a change needs new work.
---

# Work packages

Needs: an approved stage. Uses: all spec documents. Creates: `docs/work-packages/`; the script writes `WORK_PACKAGES.md`.

## Start

Run `node scripts/spec-check.mjs`. If it does not say `Free to build`, name what is missing and the skill for it, and create no build package. If it says `OUTDATED`, resolve that first. Then read the documents of all disciplines.

## Cut

A package delivers exactly one new thing a person can try out afterwards in the simplest suitable environment, usually locally, with interface, logic, data and tests. "A member submits a receipt and sees it in the list."

- Nothing to try out on its own (one layer, a setting, a test suite, "set up the project"): put it into the package that first needs it. The first package brings skeleton and test command.
- What is tried out in one go stays together; when in doubt, merge. A package of its own must be useful by itself. Numbers of criteria or files are no reason to split.
- `needs` lists only what makes starting technically impossible. The number is the order, riskiest first, counted across all groups: `WP-LOAN-01`, `WP-LIST-02`.
- Usually up to 5 build packages per stage. More than 8 even after merging: the stage is too big, name what could move to `Later` and stop; `spec-review` moves it.
- Publishing belongs to a package only if its function is technically impossible without it.
- `covers` names the criteria that hold once this package is done, or a requirement ID if all of its criteria do. A criterion that needs several functions belongs to the package after which it first can be met, or the earlier one could never be accepted; one that applies to every screen may be in several.

## Checks only a human can do

Criteria that need an account, a real device or a legal answer go into the `covers` of one open `kind: clarify` package per stage, with `human: [role]`. If something is built for them, they are in that build package too, which can be `done` without them; the stage cannot. `Passed when` says for each what counts as success, the goal what agents prepare. What needs an address is checked at a test address, since publishing comes later. `needs` lists the packages to be checked; no build package waits for this one, it builds on the recommendation.

## Check the cut once

Before writing files, check the whole list (title, goal, `covers`) against "Cut", or better let a fresh agent do it. No second round.

## Write

One file per package from `docs/WORK_PACKAGE_TEMPLATE.md`, `kind: build`. The goal says what a person does and sees. Copy no criteria and decide nothing: if a decision is missing, name it and stop; `spec-review` makes it.

If only trying can answer a question, create a `kind: clarify` package, and let the packages that wait for it list it in `needs`. If the answer determines which packages exist, do not invent them: creating them is part of its goal.

After a change, finished packages stay finished; new work is a new package.

## End

Run the script and fix errors in the packages, the rest is for `spec-review`; never raise a limit or suggest it. Tell the human number and order of the packages in one line and what the first delivers; ask for no confirmation. Next step: `spec-rules`.
