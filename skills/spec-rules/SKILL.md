---
name: spec-rules
description: Create, shrink and maintain the AGENTS.md files of a web project, so that agents build the work packages with few, clear rules. Use after spec-packages, or when agent rules have grown or are ignored.
---

# Agent rules

Needs: `docs/work-packages/`. Uses: `ARCHITECTURE.md`, `CONTRIBUTING.md`, build files, existing `AGENTS.md`. Creates: `AGENTS.md` in the root, and in folders that need rules of their own. No other skill touches these files.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop. The planning rules stay there: whoever builds does not need them.

## Write

1. Start from `assets/AGENTS.md` in this skill's folder. English, whatever the project language is.
2. Branches, merging and acceptance: take them from the repository. Ask only for what is missing. When agents work autonomously, another agent than the author may accept; a fresh session counts. If the project is delegated, choose: one branch and pull request per package, accepted by another agent.
3. Commands: only those that exist in the build files or `ARCHITECTURE.md`. For a missing one write `not defined yet, the first package adds it here`. Never invent one.
4. Add a rule only if an agent would go wrong without it and no script or linter checks it. A damage that happened once is no reason for a rule, a repeated one is.
5. Link documents instead of repeating them, including security rules.
6. A folder gets its own `AGENTS.md` only for rules that apply nowhere else. Create none in advance.
7. If a tool in use does not read `AGENTS.md`, add its pointer file, for example `CLAUDE.md` with the single line `@AGENTS.md`.

## Tidy up existing files

List what to merge, replace or delete and why, and change it after the human agrees. If the project is delegated, change it and report. At a limit, replace a rule instead of adding one.

## End

At most 4 KB per file and 12 KB together. Is it clear to an agent without prior knowledge what to read for one package? Say which package to build first.
