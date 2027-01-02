# Working on this project

`npm start` starts it, `npm test -- <file>` tests one package, `npm test` tests everything. They come with the package "Anmelden und die Gegenstände sehen".

## What to read

| Task | Read |
|---|---|
| Build or accept a package | the package in docs/packages; it holds every criterion and rule. docs/WHAT_WEIGHS.md says what stops it |
| Know what comes next | `git fetch`, then `node scripts/spec-check.mjs work` |
| Change what applies | docs/PLANNING_RULES.md and the skill of that subject |

"Check" below means `node scripts/spec-check.mjs <package ID>`: it refreshes the package and names only what is wrong with it. Never edit inserted wording or a finished package. After a merge conflict there, keep the headings, status and own words of both sides, then check; only inserted wording may come from either.

## Build

1. Take the first free package, one at a time. Kind `clarify`: tell whoever stands under "Who" what to do. Branch `package/<ID>`, `Status: building`, commit, push.
2. Build what the package says, nothing more. How is up to you.
3. Every criterion gets a test that fails without the behaviour and carries its ID in the name, with no stand-in for the hard part. Run the tests of this package and of the functions whose code you change.
4. Try it like a user, with the mishaps of ordinary use. What the page says must be true then, too.
5. `Status: review`, `Round` one higher, check, commit, push, open a pull request with the package's title.

**Rejected?** On its branch take in the main branch, set `building`. Under "## Cause" write why each defect could happen. Fix the cause: look for its other ordinary or severe ways, not only the one shown. Go on with step 3.

**While building,** never loosen a criterion or rule, not even your own subject's.

- Small question: go on, with one line `Assumption: ...` at the requirement or rule it belongs to. Wait only before a step that cannot be undone.
- The plan does not work, something is missing, or the cut is wrong: do not build around it. Set `held`, say why under "## Held because" (delete it when work goes on), commit, push, take a package that does not build on it. A wrong cut is cut anew on the main branch with spec-packages.
- A trap for the next one, also when accepting: one line `Trap: ...` in the rule in ARCHITECTURE.md they will read.

## Accept

Not whoever built it, in a new session.

1. Merge the main branch into it, check. A wording changed since work began that is not built yet is no defect: set `building`, the round stays. An assumption nobody agreed to never makes a criterion easier.
2. Use the running software like a user, also in the hard cases. Confirm each criterion by hand or by a test you have seen fail without the behaviour.
3. Weigh what you find with docs/WHAT_WEIGHS.md. It stops the package: "## Open defects", with the ID and the steps to see it. It violates something but does not stop it: "## Known flaws", `- <ID> – what, and how to see it`. A new wish: one line under "Later" in REQUIREMENTS.md.
4. Defects: `rejected`, commit, push. The next round looks only at them, their cause and what the fix touched; at everything if what applies has changed since.
5. Third round and still something severe: `held` with "## Held because", never done or merged; spec-packages decides the way anew. Only what is not severe may leave: criteria move to a new `held` package for the project lead, a violated rule goes under "## Exceptions" here and "## Renews" there. The rest is done.
6. What cannot be checked here, criterion or rule, goes under "## Unchecked" and into a clarifying package. It stops a release, not this package.
7. No defects left: delete "Open defects" and "Cause", keep "Known flaws" and "Unchecked", check, `Status: done`, check, commit, push, merge.

## After the last package

Run all tests once. `node scripts/spec-check.mjs --release` must pass before every release, also an automatic one. An urgent fix starts from the last released state. Then spec-requirements plans the next stage.
