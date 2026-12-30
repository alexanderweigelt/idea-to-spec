---
name: spec-review
description: Check all spec documents of the current stage together, resolve contradictions, gaps and open questions in every affected document, and get the stage approved. Use after the disciplines and before spec-packages, or after a change that affects several disciplines.
---

# Joint review (project lead with all disciplines)

Needs: `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, with a user interface also `DESIGN.md`. Uses, if present: `LEGAL.md`. Only this skill may change them all.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop. Law applies with personal data, third-party content or services; if `LEGAL.md` is missing then, go on, but the project lead must accept exactly that before approval, also when everything is delegated.

## Find

Read all documents of the stage once as a whole. List findings in the conversation, not in a file, each in words with the affected IDs:

- contradictions between documents, also between rules that apply at the same moment, such as two messages or two limits
- statements that exist twice
- gaps: a role without rights, a failure without a behaviour, a requirement the architecture cannot serve, an owed service without a place
- requirements nobody asked for
- security: input from outside, access rights, secrets, personal data
- the biggest risk: does `proven` show the countermeasure working in the difficult case, does `fallback` alone bring the agreed benefit? If not, stop and name `spec-requirements`
- work the human must do that contradicts their wishes
- every open question

After a change, look only at what it affects.

## Resolve

- The answer follows from a brief, a standard or an earlier decision: decide yourself, source `delegated`.
- It changes scope, cost, feasibility or direction: ask the project lead.
- The builder cannot check it (real device, account, legal question, missing environment): decide by the recommendation now and make the check an acceptance criterion.
- Only trying can answer it: create a `kind: clarify` package from `docs/WORK_PACKAGE_TEMPLATE.md`. If the wrong answer would leave nothing useful in this stage, stop and name `spec-requirements` instead.
- The project lead accepts a weakness: write `Accepted: <finding and reason>` into the requirement.

Fix each finding here, in all documents that mention its ID or subject; do not send it back to a discipline. The answer goes into the requirement or decision with its source, the question is deleted. Then check your changes once more, including for security.

## Let two outsiders read

Once, before the approval: two fresh agents, else new conversations or people, who know nothing but the documents. Do not tell them what you suspect.

- As developer: "Go through each requirement as if you built it today. List every place where you would have to guess: what is shown first, when empty, after an error, twice at the same moment, until a later part exists."
- As tester: "Say for each criterion how you check it and what counts as failed. List every place where another tester could decide differently."

Every guess is a finding; resolve it as above. No second reading.

## Get approval

1. Show at most one page: purpose, scope, exclusions, risks, assumptions, disciplines left out and why. Ask for approval. If the whole project is delegated, approve it yourself as `delegated`, unless a risk to feasibility or scope is unanswered.
2. After approval, set the requirements to `confirmed` and the decisions to `accepted`. Confirmed assumptions become plain text with a source. Add to the README section "Specification": `- Stage 1: approved (user, YYYY-MM-DD), read by developer and tester`, or `delegated`.
3. A change needs no new line there, only consent to its consequences.

## End

Run the script until it says `Ready for new packages`; a change to finished work shows under `Needs a package`. Report the findings you resolved yourself, only number and subject. Next: `spec-packages`.
