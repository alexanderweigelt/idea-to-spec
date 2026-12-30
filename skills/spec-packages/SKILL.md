---
name: spec-packages
description: Cut the approved stage of a web project spec into a few work packages, each one new thing a person can try out. Use after spec-review, or when a change needs new work.
---

# Work packages

Needs: an approved stage. Uses: all spec documents. Creates: `docs/work-packages/`; the script writes `WORK_PACKAGES.md`.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop. If the script does not say `Ready for new packages`, name what is missing and the skill for it, and create no build package.

## Cut

A package delivers exactly one new thing a person can try out afterwards in the simplest suitable environment, usually locally, with interface, logic, data and tests. "A member submits a receipt and sees it in the list."

- Nothing to try out on its own (one layer, a setting, a test suite, "set up the project"): put it into the package that first needs it. The first package brings skeleton, test command and how to start it in the README.
- What is tried out in one go stays together; when in doubt, merge. A package of its own must be useful by itself. Numbers of criteria or files are no reason to split.
- `needs` lists the packages without which this one cannot be started or not every criterion be checked. No others. The number is the order, riskiest first, counted across all groups: `WP-LOAN-01`, `WP-LIST-02`.
- Usually up to 5 build packages per stage. More than 8 even after merging: name what could move to `Later` and stop; `spec-review` moves it.
- Publishing belongs to a package only if its function is technically impossible without it.
- `covers` names the criteria that hold once this package is done, or a requirement ID if all of its criteria do. A criterion that needs several functions belongs to the package after which it first can be met; one that applies to every screen may be in several. If it mixes what two packages bring, split it in the requirement.
- Every behaviour in the goal has a criterion in `covers`. If the confirmed sentence demands it but no criterion does, add one to the requirement.

Check the whole list (title, goal, `covers`, `needs`) once against these points before writing files, or better let a fresh agent do it. No second round.

## Write

One file per package from `docs/WORK_PACKAGE_TEMPLATE.md`. The script adds the wording of criteria and rules; copy neither.

- `Goal`: what a person does and sees.
- `applies`: the rules of design, architecture and security this package needs, by title: `DESIGN.md#status-bar`, `ADR-DATA-01`. Only those. The script names rules no package has chosen.
- `What applies` holds by hand only `- Not yet: …`: what a chosen rule demands but another package brings, and what is there until then.

Run the script and read each package as a developer who has only this file. What you would have to guess goes into the document responsible, never only into the package.

## Checks the builder cannot do

Criteria that need an account, a real device, a legal answer or a missing environment go into the `covers` of one open `kind: clarify` package per stage, with `human: [role]`. If something is built for them, they are in that build package too, which can be `done` without them; the stage cannot. `Passed when` says for each what counts as success, the goal what agents prepare. What needs an address is checked at a test address. `needs` lists the packages to be checked; no build package waits for this one.

If only trying can answer a question, create a `kind: clarify` package, and let the packages that wait for it list it in `needs`. If the answer determines which packages exist, creating them is part of its goal.

## End

Tell the human number and order of the packages in one line and what the first delivers; ask for no confirmation. Next: `spec-rules`, unless `AGENTS.md` exists.
