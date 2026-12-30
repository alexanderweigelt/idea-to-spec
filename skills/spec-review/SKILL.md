---
name: spec-review
description: Check all spec documents of the current stage together, resolve contradictions, gaps and open questions in every affected document, and get the stage approved. Use after the disciplines and before spec-packages, or after a change that affects several disciplines.
---

# Joint review (project lead with all disciplines)

Needs: `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, with a user interface also `DESIGN.md`. Uses, if present: `LEGAL.md`. Only this skill may change them all.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop. Law applies with personal data, third-party content or services; if `LEGAL.md` is missing then, go on, but the project lead must accept exactly that before approval, also when everything is delegated.

README says `ready for reading`: skip `Find` and `Resolve`.

## Find

Read all documents of the stage. List findings in the conversation, not in a file, in words:

- contradictions, also between rules that apply at the same moment, such as two messages
- statements that exist twice
- gaps: a role without rights, a failure that loses data or blocks, a requirement the architecture cannot serve, an owed service without a place
- requirements, displays, functions nobody asked for
- security: input from outside, access rights, secrets, personal data
- the biggest risk: does `proven` show the countermeasure working in the difficult case, does `fallback` alone bring the agreed benefit? If not, stop and name `spec-requirements`
- work the human must do that contradicts their wishes
- open questions

After a change, look only at what it affects.

## Resolve

- The answer follows from a brief, a standard or an earlier decision: decide yourself, source `delegated`.
- It changes scope, cost, feasibility or direction: ask the project lead.
- The builder cannot check it (real device, account, legal question, missing environment): decide by the recommendation now and make the check an acceptance criterion.
- Only trying can answer it: create a `kind: clarify` package from `docs/WORK_PACKAGE_TEMPLATE.md`. If the wrong answer would leave nothing useful in this stage, stop and name `spec-requirements` instead.
- The project lead accepts a weakness: write `Accepted: <finding and reason>` into the requirement.

Fix each finding here, in all documents that mention its ID or subject. The answer goes into the requirement or decision with its source, the question is deleted. Best is an answer that deletes text. Then check your changes once more, including for security.

## Let two outsiders read

First set the README line of this stage to `- Stage 1: ready for reading`, in place of any earlier approval, and commit. A new agent can go on from here.

Then two fresh agents, else new conversations or people, read only the documents, one as developer who builds it today, one as tester who checks each criterion. Do not say what you suspect. Both get: "List at most 10 places, the most harmful first, where two people would judge a criterion differently, data gets lost or the result is useless. Leave out what harms nobody."

Resolve these as above. No second reading.

## Get approval

1. Show at most one page: purpose, scope, exclusions, risks, assumptions, disciplines left out and why, changed criteria with old and new wording. Ask for approval. If the whole project is delegated, approve it yourself as `delegated`, unless a risk to feasibility or scope is unanswered.
2. After approval, set the requirements to `confirmed` and the decisions to `accepted`. Confirmed assumptions become plain text with a source. The README line becomes `- Stage 1: approved (user, YYYY-MM-DD), read by developer and tester`, or `delegated`.
3. A change needs no new line there, only consent to its consequences.

## End

Run the script until it says `Ready for new packages`; a change to finished work shows under `Needs a package`. Next: `spec-packages`.
