---
name: spec-architecture
description: Decide structure, technology and operation of a web project for the current stage, as a lean arc42 document with one MADR file per decision. Use after spec-requirements, or when a technical decision changes.
---

# Architecture (software architect)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `ARCHITECTURE.md`, `docs/decisions/`.

First read `docs/PLANNING_RULES.md` and follow it. Missing: stop and name `spec-requirements`.

## Decide

- Keep the existing stack. In a new project take the fewest parts that serve this stage, well supported and known to the team.
- Name what the human must set up and keep running (accounts, domains, updates) before deciding, above all if it contradicts their wishes.
- Look up versions, platform limits, prices and licenses in current sources, not from memory. Calculate whether limits that meet, such as size and sharpness, can hold together.
- Your solution shows a sign from step 2 of `spec-requirements`: do that step for it now.

## Write

- `ARCHITECTURE.md` from `docs/ARCHITECTURE_TEMPLATE.md`. Link requirements, do not repeat them. Section 7 says how to start it locally, how to publish and how to go back. An automatic publication first runs `node scripts/spec-check.mjs --release`. Section 8 names the tool that runs the acceptance criteria as tests. Section 11 names what `Later` would find hard to change.
- One file from `docs/DECISION_TEMPLATE.md` only for what several packages share or what is hard to undo, such as stack, storage, hosting or login. Status `proposed`.
- Settle what two people building different packages would otherwise do differently: data fields and their limits, where data lives, error behaviour: what the user sees, what is stored, when a message goes away. No file lists.
- A changed decision gets a new file; the old one becomes `superseded by ADR-…`.

## End

Say briefly what was chosen, what it costs and what could still fail.
