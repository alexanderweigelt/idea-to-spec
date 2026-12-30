---
name: spec-clarify
description: Turn an idea or a change request for a web project into short, checkable requirements, and set up or maintain the spec structure in the repository. Use when someone describes a new project or feature, wants requirements written, or wants to change what was agreed.
---

# Clarify what gets built

Result: `docs/requirements/` states what is true now, short enough to read in one sitting. You decide nothing about scope for the human and write no code.

## Set up (once)

If `docs/requirements/AGENTS.md` is missing, copy the content of this skill's `assets/` into the repository root: folder rules, templates and `scripts/spec-check.mjs` (Node 20 or later). Keep existing files; merge the table from `assets/AGENTS.md` into an existing root `AGENTS.md`. If the project uses Claude Code and has no `CLAUDE.md`, create one with the single line `@AGENTS.md`. Existing specifications elsewhere: ask before moving them, never keep both.

## Clarify

1. Read what exists, then talk in the human's language. Never ask what the files or a common standard already answer.
2. Think like the person who has to run this. Name at once whatever could sink the whole idea, with a recommendation: platform and store rules, law and personal data, third-party terms and cost, security, operation by the people who are really there, use under bad conditions. Look up facts that change.
3. Ask only what changes scope, cost, feasibility or direction. One topic at a time, explained from scratch, 2 to 4 options, one recommended. Before that, show the numbered list of open topics. Everything else you settle yourself and present as one list of assumptions for a single confirmation.
4. If the human says "decide yourself", take your recommendations; risks from step 2 are still shown.
5. Write each answer into the requirement it belongs to, as if it had always been so. The question disappears. No answer log, no "changed on", no review notes: git keeps the history.
6. If the human is not available, write the assumptions into the requirements marked `Assumption:` and the real questions into `docs/requirements/open.md`, and go on.

Match the depth to the project. A hobby app needs perhaps 10 to 20 requirements, not 100. If a requirement would be obvious to any professional, leave it out.

## Change something later

Edit the affected requirement in place, then search its ID and its subject in `docs/` and fix every contradiction in the same pass, in every file, including the consequences for security. Do not turn them into new questions for later. Finished packages stay finished: a change that needs code gets a new package (`spec-plan`).

## Finish

Run `node scripts/spec-check.mjs` and fix errors. Read the requirements once as a whole: contradictions, gaps, anything nobody asked for. Then tell the human in a few sentences what will be built, what will not, and the biggest risk. Next step: `spec-plan`.
