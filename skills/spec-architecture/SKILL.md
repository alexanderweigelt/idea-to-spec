---
name: spec-architecture
description: Decide structure, technology and operation of a web project for the current stage, as a lean arc42 document with one MADR file per decision. Use after spec-requirements, or when a technical decision changes.
---

# Architecture (software architect)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `ARCHITECTURE.md`, `docs/decisions/`.

## Start

Run `node scripts/spec-check.mjs`. If the script or the requirements are missing, name `spec-requirements` and stop. If it says `TRIAL OPEN`, `TRIAL FAILED` or `OUTDATED`, tell the human and resolve that first.

Read the overview documents of all disciplines. What they settle holds and is not asked again.

## Decide

1. Keep the existing stack. In a new project take the fewest parts that serve this stage, well supported and known to the team. Name a simpler way if a requirement has one. Count what the human must set up and keep running (accounts, domains, updates) as cost, and name it before deciding, above all if it contradicts their wishes.
2. Look up versions, platform limits, prices and licenses in current sources, not from memory. Check that the answer to the biggest risk works on the real platform; if that is unproven, say so and correct the `Evidence:` line. A finding that endangers feasibility or scope goes to the human at once.
3. Ask at most 3 questions, only about cost, scope, feasibility or direction. Start with a numbered list of the open topics; each question has 2–4 numbered options, one marked as recommended with a reason. Write the answers into the files they concern after each round. Everything else becomes a line `Assumption: …`; name aloud those that cost noticeably. If the whole project is delegated, ask nothing and use `delegated`.
4. An answer about a detail never approves more scope. Name an extension as such and have it confirmed; until then it is a line under `Later`.

## Write

Use the language of the existing documents; headings stay English.

- `ARCHITECTURE.md` from `docs/ARCHITECTURE_TEMPLATE.md`. Link requirements instead of repeating them. Section 8 names the tool that runs the acceptance criteria as tests; section 11 names what `Later` would find hard to change.
- One file from `docs/DECISION_TEMPLATE.md` only for what several packages share or what is hard to undo, such as stack, storage, hosting or login. Usually 2 to 5, status `proposed`. Explain new ID groups in the README table.
- Only what this stage needs. No code, no file lists, no version history.
- Something wrong or missing in another discipline: add only an open question to its document, `- OQ-GROUP-01 – question. Recommendation: …`.
- A changed decision gets a new file; the old one becomes `superseded by ADR-…`.

## End

Run the script and fix its errors by shortening; never raise a limit or suggest it. Say in a few sentences what was chosen, what it costs and the biggest risk. Next step: `spec-security`.
