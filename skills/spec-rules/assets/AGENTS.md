# AGENTS.md

{{one sentence: what this product does}}

| Task | Read |
|---|---|
| Find the next package | [WORK_PACKAGES.md](WORK_PACKAGES.md), first one that is `ready`. None ready: prepare what the package that waits for a human asks of agents, then tell the human what to check |
| Build a package | its file and the requirements it covers, nothing else up front |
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
2. Each acceptance criterion of the package gets an automated test named after its ID (`AC-…`); what cannot be automated is tried out by hand. Criteria marked as not checked by a human stay open; never claim them as passed.
3. Run only the tests that fit the package. Run the full set once before a release. Release only when the spec check says the stage is finished.
4. If a package turns out too small or too large, recut it yourself in `docs/work-packages/`. One package is one new thing a person can try out.
5. {{acceptance rule: who accepts, never the author}} Whoever accepts tries the function out and writes what is wrong into the package under `## Open defects`, one line each; whoever fixes a defect deletes its line once acceptance confirms it. With none left, set `status: done` and run the spec check.
6. After two review rounds without acceptance, start no third. Find the cause and report it.
7. If the spec is wrong or silent, fix it in the document responsible. If that changes a finished package, or a defect shows up there, add a new package with the stage of the finished one and build it before planning goes on. Ask the human only about scope, cost, feasibility or direction.
8. Test results, evidence and review history belong in the pull request, not in documents. Name deciders by role, never by name.
