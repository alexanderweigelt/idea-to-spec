# AGENTS.md

{{one sentence: what this product does}}

| Task | Read |
|---|---|
| Find the next package | [WORK_PACKAGES.md](WORK_PACKAGES.md), first one that is `ready`. None ready: rule 9 |
| Build a package | its file and the criteria it covers, nothing else up front |
| Technical question | [ARCHITECTURE.md](ARCHITECTURE.md), then the linked decision |
| Overview, change of scope | [REQUIREMENTS.md](REQUIREMENTS.md) |

## Commands

| Purpose | Command |
|---|---|
| Start | {{command}} |
| Tests of one package | {{command}} |
| Full test run | {{command}} |
| Check the spec, update states | `node scripts/spec-check.mjs` |

## Building

1. One package at a time, in order. {{branch and pull request rule}}
2. Each acceptance criterion of the package gets an automated test named after its ID (`AC-…`); the rest is tried out by hand. Never claim criteria as passed that WORK_PACKAGES.md lists as not checked by a human.
3. Run only the tests that fit the package. Run the full set once before a release.
4. Recut a package that is too small or too large yourself: one new thing a person can try out.
5. {{acceptance rule: who accepts, never the author}} Whoever accepts uses the running app like a person and hunts for defects, green tests are not enough. Defects go into the package under `## Open defects`, one line each; whoever fixes a defect deletes its line once acceptance confirms it. With none left, set `status: done` and run the spec check.
6. After two review rounds without acceptance, start no third. Report the cause and write it as the first line under `## Open defects`, `Stopped: …`, to be resolved first.
7. If the spec is wrong or silent, fix it in the document responsible. If that changes a finished package, or a defect shows up there, add a new package with the stage of the finished one and build it before planning goes on. Ask the human only about scope, cost, feasibility or direction.
8. Test results and review history belong in the pull request. Name deciders by role, never by name.
9. All build packages done: an agent that built none of them tries the whole stage once against the criteria; gaps become at most one more package, no second round. Then prepare the package that waits for a human and tell them what to check. Once the spec check calls the stage finished, publish as ARCHITECTURE.md says; `spec-requirements` plans the next one.
