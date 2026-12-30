---
name: spec-architecture
description: Decide structure, technology and operation of a web project for the current stage, as a lean arc42 document with one MADR file per decision. Use after spec-requirements, or when a technical decision changes.
---

# Architecture (software architect)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `ARCHITECTURE.md`, `docs/decisions/`.

## Start

Run `node scripts/spec-check.mjs`. If the script or the requirements are missing, name `spec-requirements` and stop. If it says `TRIAL OPEN`, name the missing result and stop.

## Decide

1. Keep the existing stack. In a new project take the fewest parts that serve this stage, well supported and known to the team. Name a simpler way if a requirement has one.
2. Look up versions, platform limits, prices and licenses in current sources, not from memory. A finding that endangers feasibility or scope goes to the human at once.
3. Ask at most 3 questions, only about cost, scope, feasibility or direction. Start with a numbered list of the open topics; each question has 2–4 numbered options, one marked as recommended with a reason. Everything else becomes a line `Assumption: …`. If the whole project is delegated, ask nothing and use `delegated`.

## Write

Use the language of the existing documents; headings stay English.

- `ARCHITECTURE.md` from `docs/ARCHITECTURE_TEMPLATE.md`. Link requirements instead of repeating them. Section 8 names the tool that runs the acceptance criteria as tests; section 11 names what `Later` would find hard to change.
- One file from `docs/DECISION_TEMPLATE.md` only for what several packages share or what is hard to undo, such as stack, storage, hosting or login. Usually 2 to 5, status `proposed`. Explain new ID groups in the README table.
- Only what this stage needs. No code, no file lists, no version history.
- Something wrong or missing in another discipline: add only an open question to its document, `- OQ-GROUP-01 – question. Recommendation: …`.
- A changed decision gets a new file; the old one becomes `superseded by ADR-…`.

## End

Run the script and fix its errors by shortening, never by raising limits. Say in a few sentences what was chosen, what it costs and the biggest risk. Next step: `spec-review`, or a security skill first if one is installed.
