# Agent instructions

| Task | Read |
|---|---|
| What the product must do; change it | [docs/requirements/](docs/requirements/AGENTS.md) |
| Why it is built this way | [docs/decisions/](docs/decisions/AGENTS.md) |
| Plan or build a package | [docs/packages/](docs/packages/AGENTS.md) |

The skills `spec-clarify`, `spec-plan` and `spec-build` contain the procedure. Read only what the task needs. Every statement has exactly one place; files describe the current state; history is in git.

## Checks

- `node scripts/spec-check.mjs` – form of the specification, what is ready, blocked and uncovered

## Rules

- Record who decided only as a role (user, given, standard, delegated), never as a name.
- A new rule is added here only after the same damage happened twice. If a script can check it, extend the script instead.
