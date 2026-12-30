---
name: spec-plan
description: Cut agreed requirements into a few work packages, each a function someone can try out, with the biggest risk first. Use when requirements exist and implementation should be planned, or when changed requirements or an answered question need new packages.
---

# Plan the work

Result: `docs/packages/` holds as few packages as possible. If `docs/requirements/` is missing, use `spec-clarify` first.

## Cut

A package is **a function a person can try out when it is done**, through all layers (interface, logic, data) and including its tests: "A member submits a receipt and sees it in the list." It is one assignment, one pull request, one review.

- Too small: a single layer, a table, a component, a test suite, a setting, "set up X", "measure Y". Put it into the package that first needs it. The first package brings the project skeleton with it.
- Too big: a reviewer can no longer judge it as a whole, or it holds two functions that are useful independently.
- Usually a package covers 2 to 6 requirements. The number of requirements, criteria or files is never a reason to split.

Take the cut that needs the fewest dependencies. `needs` only lists what is technically impossible to start without; the preferred order is the numbering.

## Risk first

Ask what could overturn the whole solution. That is checked in the first package, under real conditions, before anything is built on it.

## Open questions

Move every entry of `docs/requirements/open.md` into the plan and delete the file:

- You can answer it from the principles or earlier decisions: write the answer into the requirement.
- It only matters inside one package: note it in that package's goal.
- It decides whether or how other packages go on: `kind: clarify` package; the packages that wait for it list it in `needs`. If the answer decides which packages exist at all, do not invent them: the goal of the clarify package then includes creating them.

## Technical decisions

Settle now only what several packages share or what is hard to undo (stack, data storage, hosting, login). Stay close to the standard. One short file each in `docs/decisions/`. Costs and direction belong to the human. Then put the real check commands of the stack into the root `AGENTS.md`.

## Finish

Run `node scripts/spec-check.mjs`: it computes what is ready and blocked, and finds uncovered requirements, cycles and oversized files. Take its warnings about the cut seriously: merge packages. Show the human the list, one line per package in plain words, and the first one to build. Next step: `spec-build`.
