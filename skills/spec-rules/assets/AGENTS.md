# AGENTS.md

{{one sentence: what this product does}}

| Task | Read |
|---|---|
| Find the next package | `node scripts/spec-check.mjs`: first `Begun`, then the top one of `Ready`. None: rule 9 |
| Build or accept a package | its file; links only for details |
| {{Appearance; leave the row out without a user interface}} | {{link to DESIGN.md}} |
| Structure, data, publishing | [ARCHITECTURE.md](ARCHITECTURE.md), then the linked decision |
| Input, access, secrets | [SECURITY.md](SECURITY.md), "Rules for the code" |

## Commands

| Purpose | Command |
|---|---|
| Start | {{command}} |
| Tests of one package | {{command}} |
| Full test run | {{command}} |
| Check the spec, update states | `node scripts/spec-check.mjs` |

## Building

1. One at a time. {{branch and pull request rule}} Begin by pushing `round: 1` in its head.
2. Each acceptance criterion gets a test named after its ID (`AC-…`) that fails without the behaviour, or is tried out by hand. The difficult part runs for real, with the examples of the criterion, never a stand-in. What needs a human or a missing environment, such as a browser, goes also, unchecked, into an open `clarify` package; build and accept without it.
3. Run the tests of the package and of the functions whose code you change, all of them once before a release.
4. Wrong size: recut it yourself. The plan does not hold (the solution fails, a criterion cannot be met or helps nobody, a later package is missing): never build around it, write `stuck: <what you tried, why it fails>` in the head, push, take another.
5. Finished: run the spec check, set `status: review`. After a rejection fix the defects and raise `round`.
6. Accepting: {{who accepts, never the author}} Run the spec check, then try the criteria in the running app like a person. Only a reproducible breach of a criterion or of a rule in the package is a defect: write what is violated and the steps under `## Open defects`, set `status: open`. New wishes: `Later`. Later rounds check only defects and what their repair touched. Delete what is fixed; none left: `status: done`. Push either result. After two rounds do what the spec check says.
7. The spec is silent: what harms nobody you decide, without a note or objection in acceptance. If two people would judge a criterion differently, data gets lost or the result is useless, write `Assumption: …` into the document responsible and go on. What changes scope, cost, feasibility or direction goes to `spec-review`. Only the project lead makes a criterion easier. A change to finished work is a new package.
8. A trap for the next one: one line in ARCHITECTURE.md, section 8. Test results belong in the pull request. Name roles, not people.
9. All built: an agent that built none of it tries the stage once against the criteria; gaps become packages, without a second try. Once the spec check calls the stage finished, publish as ARCHITECTURE.md says (`node scripts/spec-check.mjs --release` must pass); `spec-requirements` plans the next one.
