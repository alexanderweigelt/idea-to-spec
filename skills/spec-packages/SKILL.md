---
name: spec-packages
description: Cut the approved stage of a web project spec into a few work packages, each one new thing a person can try out. Use after spec-review, or when a change needs new work.
---

# Work packages

Needs: an approved stage. Uses: all spec documents. Creates: `docs/work-packages/`; the script writes `WORK_PACKAGES.md`.

First read `docs/PLANNING_RULES.md` and follow it. Missing: stop and name `spec-requirements`. If the script does not say `Ready for new packages`, name what is missing and the skill for it, and create no build package.

## Cut

A package delivers exactly one new thing a person can try out afterwards in the simplest suitable environment, usually locally, with interface, logic, data and tests.

- Nothing to try out on its own (one layer, a setting, a test suite, "set up the project"): put it into the package that first needs it. The first package brings skeleton, test command and how to start it in the README.
- What is tried out in one go stays together; when in doubt, merge. A package must be useful by itself.
- `needs` lists the packages without which this one cannot be started or not every criterion be checked. The number is the order, riskiest first, counted across all groups: `WP-LOAN-01`, `WP-LIST-02`.
- Publishing belongs to a package only if its function cannot work without it.
- `covers` names the criteria that hold once this package is done, or a requirement ID if all of its criteria do. A criterion that needs several functions belongs to the package after which it first can be met; one that applies to every screen may be in several. If it mixes what two packages bring, split it in the requirement.
- Every behaviour in the goal has a criterion in `covers`; if missing, add it to the requirement.

Check the whole list (title, goal, `covers`, `needs`) once against these points before writing files. With only its `needs` finished, can each be built and every criterion checked? With which device, test data, address? Two that need each other are one.

## Write

One file per package from `docs/WORK_PACKAGE_TEMPLATE.md`. The script adds the wording of criteria and rules; copy neither.

- `Goal`: what a person does and sees.
- `applies`: the rules of design, architecture and security this package needs, by title: `DESIGN.md#status-bar`, `ADR-DATA-01`. The script names rules no package has chosen.
- `Not yet`: what a chosen rule demands but another package brings, and what is there until then. The rest of the chosen rules is checked now, even if a criterion for it comes later.

Run the script and read the first package as a developer who has only this file, of the others goal, `Not yet` and the titles. What must be settled goes into the document responsible, never only into the package.

## Checks the builder cannot do

Criteria that need an account, a device, a legal answer or a missing environment go into the `covers` of one open `kind: clarify` package per stage and role, with `human: [role]`. If something is built for them, they are in that build package too, which can be `done` without them; the stage cannot. `Passed when` says for each what counts as success, the goal what agents prepare. What needs an address is checked at a test address. `needs` lists the packages to be checked; no build package waits for this one.

Only a criterion under `Risks` with `early:` gets a check package of its own, right after the one that builds it, and what builds on it lists it in `needs`.

If only trying can answer a question, create a `kind: clarify` package, and let the packages that wait for it list it in `needs`. If the answer determines which packages exist, creating them is part of its goal.

## End

Tell the human number and order in one line and what the first delivers; ask for no confirmation.
