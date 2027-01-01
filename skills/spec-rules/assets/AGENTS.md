# Working on this project

`{{start command}}` starts it, `{{test command}}` tests one package, `{{full test command}}` tests everything. {{If a command comes with a package: "They come with <package>."}}

## What to read

| Task | Read |
|---|---|
| Build or accept a package | the package in docs/packages; it holds every criterion and rule. docs/WHAT_WEIGHS.md says what stops it |
| Know what comes next | `git fetch`, then `node scripts/spec-check.mjs work` |
| Change what applies | docs/PLANNING_RULES.md and the skill of that subject |

"Check" below means `node scripts/spec-check.mjs <package ID>`: it refreshes the package and names only what is wrong with it. Never edit inserted wording or a finished package.

## Build

1. Take the first package free to start, one at a time; tell whoever stands under "Who" what is to clarify. Branch `{{package/<ID>}}`, `Status: building`, commit, push.
2. **Look for what no criterion says,** as docs/WHAT_WEIGHS.md tells. `node scripts/spec-check.mjs read days <package ID>` shows how these people live.
3. Build what the package says, nothing more; what a rule says about parts it leaves out comes with them. How is up to you.
4. Every criterion gets a test that fails without the behaviour and carries its ID in the name, with no stand-in for the hard part. Run its tests and those of the functions whose code you change.
5. Try it like a user, with the mishaps of ordinary use. What the page says must be true then, too.
6. `Status: review`, `Round` one higher (not after "Not foreseen"), check, push, open a pull request with the package's title.

**Rejected?** Best fixed in the session that built it. Take in the main branch, set `building`. Under "## Cause" write why each defect could happen. Fix the cause with its other ordinary or severe ways. Go on with step 4.

**While building,** never loosen a criterion or rule, nor by an assumption.

- Small question: go on, with a line `Assumption: ...` at its requirement or rule. Wait only before a step that cannot be undone.
- The plan does not work, something is missing, or the cut is wrong: set `held`, say why under "## Held because", push, take a package that does not build on it. The planning changes it on the main branch.
- A trap for the next one, also when accepting: a line `Trap: ...` at its rule in ARCHITECTURE.md.

## Accept

Never in the session that built it; later rounds best in the one that rejected it.

1. Merge the main branch into it, check. A changed wording that is not built yet is no defect: set `building`, the round stays.
2. Only the first time, before you read the criteria: look for what no criterion says like the builder, but in the running software, with real material. Then go on to the end, whatever you found.
3. Use it like a user, also in the hard cases. Confirm each criterion by hand or a test you saw fail without the behaviour.
4. Weigh what you find with docs/WHAT_WEIGHS.md. Severe without a criterion: "## Not foreseen". It stops the package otherwise: "## Open defects", with the ID and the steps to see it. It violates something but does not stop it: "## Known flaws", `- <ID> – what, and how to see it`. A new wish: one line under "Later" in REQUIREMENTS.md.
5. Anything "Not foreseen": `held`, push, spec-requirements settles it. Only defects: `rejected`, push. Afterwards run the tests and look only at the defects, their cause, what was touched and what reads differently; check names both.
6. Rejected in the third round: no fourth, check says how it ends. Something severe is never done or merged.
7. What cannot be checked here, criterion or rule, goes under "## Unchecked" and into a clarifying package, best an open one. It stops a release, not this package.
8. Nothing left: delete "Open defects" and "Cause", check, `Status: done`, check, push, merge. {{Who merges, if not you.}}

## After the last package

Run all tests once. `node scripts/spec-check.mjs --release` must pass before every release, also an automatic one. An urgent fix starts from the last released state. Then spec-requirements plans the next stage.
