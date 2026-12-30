---
name: spec-architecture
description: Decide structure, technology and operation of a web project for the current stage, as a lean arc42 document with one MADR file per decision. Use after spec-requirements, or when a technical decision changes.
---

# Architecture (software architect)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `ARCHITECTURE.md`, `docs/decisions/`.

## Start

Run `node scripts/spec-check.mjs`. If script or requirements are missing, name `spec-requirements` and stop. If it says `PLANNING BLOCKED`, pass the reason on and stop without a proposal. If `OUTDATED`, resolve that first.

Read the overview documents of all disciplines. What they settle holds.

## Decide

1. Keep the existing stack. In a new project take the fewest parts that serve this stage, well supported and known to the team. Name a simpler way if a requirement has one. Name what the human must set up and keep running (accounts, domains, updates) before deciding, above all if it contradicts their wishes.
2. Look up versions, platform limits, prices and licenses in current sources, not from memory. A finding that endangers feasibility or scope goes to the human at once.
3. Ask at most 3 questions, only about cost, scope, feasibility or direction. First a numbered list of the open topics; each question has 2–4 numbered options, one recommended with a reason. Save the answers after each round. All else becomes a line `Assumption: …`; name aloud those that cost noticeably. If the whole project is delegated, ask nothing and use `delegated`.
4. More scope, a loosened constraint or another goal needs its own confirmation, even after "decide yourself"; until then new scope goes under `Later`.

## Write

Use the language of the existing documents; headings stay English.

- `ARCHITECTURE.md` from `docs/ARCHITECTURE_TEMPLATE.md`. Link requirements, do not repeat them. Section 8 names the tool that runs the acceptance criteria as tests; section 11 names what `Later` would find hard to change.
- One file from `docs/DECISION_TEMPLATE.md` only for what several packages share or what is hard to undo, such as stack, storage, hosting or login. Usually 2 to 5, status `proposed`.
- Only what this stage needs. No code, no file lists.
- For other disciplines' documents add only an open question, `- OQ-GROUP-01 – question. Recommendation: …`.
- A changed decision gets a new file; the old one becomes `superseded by ADR-…`.

## End

Run the script and fix the errors in your own documents, the rest is for `spec-review`; never raise a limit or suggest it. Say briefly what was chosen, what it costs and the biggest risk. Next step: `spec-security`.
