# Working on this project

`{{start command}}` starts it, `{{test command}}` tests one package, `{{full test command}}` tests everything. {{Name what is still missing.}}

## What to read

| Task | Read |
|---|---|
| Build or accept a package | the package in docs/packages; it holds every criterion and rule. Links only if you need the background |
| Know what comes next | `git fetch`, then `node scripts/spec-check.mjs` |
| Change what applies | docs/PLANNING_RULES.md and the skill of that subject |

Never edit generated parts or a finished package. After a merge conflict there, take either side and run the script.

## Build

1. Take the first package the script calls free, one at a time. Branch `{{package/<ID>}}`. Set `Status: building`, commit and push, so that others see it.
2. Build what the package says, nothing more. How is up to you.
3. Every criterion gets a test that fails without the behaviour and carries its ID in the name. Do not replace the hard part by a stand-in. Run the tests of this package and of the functions whose code you change.
4. Try it like a user. Then set `Status: review` and `Round` one higher, run the script, push, open a pull request with the package's title.

- **Small question:** go on. Write `Assumption: ...` in one line at the requirement or rule it belongs to. Wait only before a step that cannot be undone.
- **The plan does not work** (solution does not hold, criterion cannot be met or helps nobody, something is missing): do not build around it. Set `held`, fill "## Held because", push, take a package that does not build on it. Never change a criterion yourself.
- **Cut wrongly** (too big, too small): cut it anew yourself without changing a criterion.
- **Trap** the next one would fall into: one line `Trap: ...` in the rule in ARCHITECTURE.md they will read.

## Accept

Not whoever built it. In a new session.

1. Merge the main branch into it, run the script. If a criterion shows an earlier wording, an easier one counts only if the package says who agreed. An assumption nobody has agreed to never makes a criterion easier.
2. Use the running software like a user, including the hard cases. Confirm each criterion by hand or by a test you have seen fail without the behaviour.
3. A defect violates a criterion or a rule of the package, and you can write down the steps to see it. A new wish is one line under "Later" in REQUIREMENTS.md. Taste is free.
4. Defects: list them under "## Open defects", set `rejected`, push. The next round checks only them and what the fix touched. Before a third round, "## Cause" says why. After it, what is met is done; the unmet criteria move to a new `held` package for the project lead.
5. What cannot be checked here goes under "## Unchecked" and into a clarifying package, and does not stop the rest.
6. No defects: delete that section, run the script, set `Status: done`, run it again, push, merge. {{Who merges, if not you.}}

## After the last package

Run all tests once. `node scripts/spec-check.mjs --release` must pass before every release, also an automatic one. An urgent fix starts from the last released state, so that nothing unfinished goes out with it. Then the next stage is planned with spec-requirements.
