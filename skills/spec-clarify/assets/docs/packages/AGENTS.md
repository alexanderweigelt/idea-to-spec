# Packages

One file per package, `WP-01-short-name.md`:

```markdown
---
status: open
kind: build
needs: []
covers: [FR-RECEIPT-01, FR-RECEIPT-02]
---
# WP-01 – A member submits a receipt and sees it in the list
## Goal
What a person can try out afterwards, and what to watch out for.
## Result
## Decision
```

- `status`: open, done or dropped. This is the only place for a status; "blocked" and coverage are computed by `node scripts/spec-check.mjs`.
- `kind`: `build`, or `clarify` for a question other packages wait for. The answer goes into the requirement or decision it concerns.
- The acceptance criteria are the `Check` lines of the covered requirements; do not repeat them.
- `Result` and `Decision`: a few sentences when done. Test runs, evidence and review belong in the pull request.
- A finished package is not reopened; new work is a new package.
