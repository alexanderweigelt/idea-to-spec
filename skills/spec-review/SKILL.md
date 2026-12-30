---
name: spec-review
description: Check all spec documents of the current stage together, resolve contradictions, gaps and open questions in every affected document, and get the stage approved. Use after the disciplines and before spec-packages, or after a change.
---

# Joint review (project lead with all disciplines)

Needs: `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, with a user interface also `DESIGN.md`. Uses, if present: `LEGAL.md`. Changes any of them. No other skill may do that.

## Start

Run `node scripts/spec-check.mjs`. If a needed document is missing, name the skill that creates it and stop. If it says `TRIAL OPEN`, `TRIAL FAILED` or `OUTDATED`, resolve that first. Name the reason for each discipline left out. Law applies with personal data, third-party content or services; if `LEGAL.md` is missing then, go on and list it as a risk.

## Find

Read all documents of the stage once as a whole. List findings with number and affected IDs, in the conversation, not in a file:

- contradictions between documents, statements that exist twice
- gaps: a role without rights, a failure without a behaviour, a requirement the architecture cannot serve
- criteria nobody can answer with yes or no, requirements nobody asked for
- security: input from outside, access rights, secrets, personal data
- the biggest risk: does `Evidence:` prove that the countermeasure works in the difficult case, not only that the problem is known?
- work the human must do that contradicts their wishes
- every open question

After a change, look only at what it affects.

## Resolve

- The answer follows from a brief, a standard or an earlier decision: decide yourself, source `delegated`.
- It changes scope, cost, feasibility or direction: ask the project lead, at most 3 questions, each with 2–4 numbered options and a marked recommendation. Beyond that take the recommendation as `Assumption: …` and name noticeable cost aloud. An answer about a detail never approves more scope; have an extension confirmed as such. Risks to feasibility or scope are always shown.
- Only a human can check it (real device, account, legal question): decide by the recommendation now and make the check an acceptance criterion; `spec-packages` collects these. If the answer can overturn the solution, it is a trial.
- Only a trial can answer it: create a package from `docs/WORK_PACKAGE_TEMPLATE.md`, `kind: clarify`, or `kind: trial` if the answer can overturn the solution. An implementing agent carries it out. For a trial, stop until its result is in.
- The project lead accepts a weakness: write `Accepted: <finding and reason>` into the requirement.

Fix each finding here, in all documents that mention its ID or subject; do not send it back to a discipline. The answer goes into the requirement or decision with its source, the question is deleted. Then check your changes once more, including for security. No further round.

## Get approval

1. Show at most one page: purpose, scope, exclusions, risks, assumptions, disciplines left out. Ask for approval. If the whole project is delegated, approve it yourself as `delegated`, unless a risk to feasibility or scope is unanswered.
2. After approval, set the requirements to `confirmed` and the decisions to `accepted`. Confirmed assumptions become plain text with a source. Add to the README section "Specification": `- Stage 1: approved (user, YYYY-MM-DD)`, or `delegated`. No names.
3. A change the human asked for needs no second approval, only consequences they did not mention.

## End

Run the script until it says `Free to build`. Too many words: shorten or move scope to `Later`. Never raise a limit or suggest it, not even when told to decide yourself. Report the number of findings you resolved yourself with their IDs. Next step: `spec-packages`.
