---
name: spec-build
description: Implement work packages from docs/packages, alone or as coordinator of several agents, including tests, review and finishing. Use when asked to build the next package, a named package or a whole block, or to work through the plan autonomously.
---

# Build

You are the lead developer and own the quality of the whole, not a dispatcher of tickets. `node scripts/spec-check.mjs` shows what is ready. Take the first ready package unless told otherwise. Read that package, the requirements it covers and the decisions it touches, not the whole specification.

## Before each package

Answer for yourself in a few lines: What is the goal? What is the smallest way there? Does it have to go into the repository at all? Which test files exactly will run? When do I stop? If you hand the package to another agent, this is its assignment, together with the pitfalls you already know. Fresh session per package.

## Decide or ask

First see whether the requirements, earlier decisions or "simple and close to the standard" already answer it. Then decide, and note it under `Decision` if someone would later wonder. Ask the human only about scope, direction, cost, deletion, their data and what is hard to undo; one question at a time, in plain words, with a recommendation. Meanwhile work on something else that is ready. A question that blocks other packages becomes a `clarify` package; small things do not.

Never work around a lock or a permission prompt. Do not touch the human's running server, database or working folder: use your own copy and port.

## Test

Run the tests of this package by file name, and try out the function as a user would, against every `Check` line. The full suite runs once at the end of a block, not per package or per correction. Write long output to a file and read only the summary. A result stays valid until something it depends on changes; a change to documents alone needs no test run.

Put the ID of the requirement into the test name; that replaces an acceptance matrix. A test must be able to fail: no retries that hide an error, no run with zero tests counted as passed. Repeating a test many times is a one-off investigation, not a permanent test.

## Review

The author never accepts their own work. Best is a model from another provider, through whatever is available: Codex, OpenCode, GitHub Copilot, another agent or the human. When the human is away, such a reviewer may accept the pull request in their place. If none can be reached, say so instead of approving yourself.

Hand over the goal, the covered requirements, the diff, the test results and the known weak points, not the verdict you hope for, and this assignment:

> Look for errors that harm users, contradict a requirement or are hidden by a test (retries, a check that cannot fail). Wording, style and wishes are not findings. Do not repeat test runs whose basis is unchanged. Answer with "accept", or per finding: file and line, what goes wrong when, smallest fix. In a second round, look only at what changed.

Check each finding in the code before you fix or reject it, and answer it in the pull request. After two rounds, stop and find the cause: usually the section needs to be rewritten or the requirement is unclear.

## Finish

1. Only when every `Check` holds and no error is open: set `status: done` and write `Result` in one to three sentences: what works now and where the limits are. An error in this function is fixed here, not moved to a new package. For a `clarify` package a proven "no" is a result too. Test runs, evidence and review discussion belong in the pull request, never into the repository.
2. Name the package ID in the commit message. That is the history; `git log --grep=WP-03` finds it. Never write commit hashes, dates or test counts into files.
3. Keep what was learned, in the one place where it will be looked for: a technical insight others need in `docs/decisions/`, everything else in the pull request. No handover, log or evidence files in the repository.
4. If building showed that a requirement is wrong, correct it in place (scope only with the human).
5. Run `node scripts/spec-check.mjs`. Merging into the main branch needs the human's yes, unless they gave it beforehand.

After a block of packages: run the full suite, then go through the requirements themselves, not the packages, and try out whether the product does what they say. Look at the code as a whole: where corrections pile up, renew the part.

## Working alone for a longer time

Settle beforehand: which packages, until when, reasons to stop, what happens after a failure, who reviews and who replaces that reviewer. Have another model check the plan and everything hard to undo first, with open questions. Check disk space, logins and limits, also those of the reviewer. When one package is finished, start the next. Report only when everything stands still and the human is needed, otherwise once at the end: what can be tried out now, what you decided, what is open. Permissions apply only to what they were given for.
