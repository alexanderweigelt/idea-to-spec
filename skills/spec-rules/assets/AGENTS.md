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

1. One at a time. {{branch and pull request rule}} Begin by pushing `round: 1` in its head, so that nobody else takes it.
2. Each acceptance criterion gets a test named after its ID (`AC-…`) that fails without the behaviour, or is tried out by hand. What only a human can check is not passed.
3. Run the tests of the package and of the functions whose code you change. Run the full set once before a release.
4. Too small or too large: recut it yourself.
5. Finished: run the spec check, set `status: review`. After a rejection fix the defects and raise `round`.
6. Accepting: {{who accepts, never the author}} Run the spec check, then go through the criteria in the running app like a person. Only a reproducible breach of a criterion or of a rule that already applies here is a defect: write what is violated and the steps under `## Open defects`, set `status: open`. All else goes under `Later` or becomes an open question. Later rounds check only the defects and what their repair touched. Delete what is fixed; with none left, set `status: done`. After two rounds do what the spec check says.
7. The spec is silent or unclear: small things become `Assumption: …` in the document responsible, and you go on. What changes scope, cost, feasibility or direction goes to `spec-review`. Only the project lead makes a criterion easier. A change to finished work is a new package.
8. A trap the next one would fall into: one line in ARCHITECTURE.md, section 8. Test results and review history belong in the pull request. Name roles, never people.
9. All built: an agent that built none of it tries the stage once against the criteria; gaps become at most one more package. Prepare what waits for a human. Once the spec check calls the stage finished, publish as ARCHITECTURE.md says (`node scripts/spec-check.mjs --release` must pass); `spec-requirements` plans the next one.
