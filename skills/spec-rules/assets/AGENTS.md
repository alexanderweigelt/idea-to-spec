# Working on this project

`{{start command}}` starts it, `{{test command}}` tests one package, `{{full test command}}` tests everything. {{If a command comes with a package: "They come with <package>."}}

## What to read

| Task | Read |
|---|---|
| Build or accept a package | as below: docs/WHAT_WEIGHS.md and the package in docs/packages with every criterion and rule |
| Know what comes next | `git fetch`, then `node scripts/spec-check.mjs work` |
| Change what applies | docs/PLANNING_RULES.md and the skill of that subject |

"Check" below means `node scripts/spec-check.mjs <package ID>`: it refreshes the package, names what is wrong and, once it came back, what to do. "Hand over": check, commit, push. Never edit inserted wording or a finished package.

## Build

1. Take the first package free to start, one at a time; tell whoever stands under "Who" what is to clarify. Branch `{{package/<ID>}}`, `Status: building`, commit, push.
2. **Look for what no criterion says,** as docs/WHAT_WEIGHS.md tells, with `node scripts/spec-check.mjs read days <package ID>`: how these people live, known traps.
3. Build what the package says, nothing more; what a rule says about parts it leaves out comes with them. How is up to you.
4. Every criterion gets a test that fails without the behaviour and carries its ID in the name, with no stand-in for the hard part. Run its tests and those of functions whose code you change.
5. Try it like a user, with the mishaps of ordinary use. What the page says must be true then, too.
6. `Status: review`, `Round` one higher (not after "Not foreseen"), hand over, open a pull request with the package's title.

**While building,** never loosen a criterion or rule, nor by an assumption.

- Nobody decided it: docs/WHAT_WEIGHS.md says under "In a package" what to do. Wait only before what cannot be undone.
- The plan does not work, something is missing, or the cut is wrong: set `held`, say why under "## Held because", hand over, take one that does not build on it. The planning changes it on the main branch.
- A trap for the next one, also when accepting: a line `Trap: ...` at its rule in ARCHITECTURE.md.

## Accept

Never in the session that built it.

1. Do not open the package or the code yet. Merge the main branch into it, check. A changed wording that is not built yet is no defect: set `building`, the round stays.
2. Only the first time: look for what no criterion says like the builder, in the running software, with real material. Then open the package and go on to the end, whatever you found.
3. Use it like a user, also in the hard cases. Confirm each criterion by hand or a test you saw fail without the behaviour.
4. Weigh what you find with docs/WHAT_WEIGHS.md. Severe and nobody decided it: "## Not foreseen". What else stops it: "## Open defects", with the nearest ID and the steps to see it. It violates something but does not stop it: "## Known flaws", `- <ID> – what, and how to see it`. A new wish: a line under "Later" in REQUIREMENTS.md.
5. Anything "Not foreseen": `held`, hand over, spec-requirements settles it. Only defects: `rejected`, hand over. Something severe is never done or merged.
6. What cannot be checked here, criterion or rule: "## Unchecked", `- <ID> – missing: ...`. It stops a release, not this package; the planning finds who checks it.
7. Nothing left: delete "Open defects" and "Cause", check, `Status: done`, hand over, merge. {{Who merges, if not you.}}

## After the last package

Run all tests once. `node scripts/spec-check.mjs --release` must pass before every release, also an automatic one. An urgent fix starts from the last released state. Then spec-requirements plans the next stage.
