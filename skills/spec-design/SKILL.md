---
name: spec-design
description: Decide appearance, layout, components and accessibility of a web project for the current stage, in the design.md format. Use after spec-requirements and before spec-architecture, only if there is a user interface.
---

# Design (UI/UX)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `ARCHITECTURE.md`, brand rules, existing interface. Creates: `DESIGN.md`, `DES` requirements in `docs/requirements/`.

## Start

1. Run `node scripts/spec-check.mjs`. If the script or the requirements are missing, name `spec-requirements` and stop. If it says `PLANNING BLOCKED`, pass the reason on and stop without a proposal. If `OUTDATED`, resolve that first.
2. Read the overview documents of all disciplines. What they settle holds and is not asked again.
3. No user interface: say so and go on to `spec-architecture`.

## Decide

- Keep an existing design or component library. Otherwise take the plainest design that serves this stage, with elements the browser already has.
- Check against real use: small screen, keyboard only, zoom, long text, slow network, empty and failed states. Report only what noticeably changes scope, cost or feasibility, with a recommendation; risks to feasibility or scope at once.
- Ask at most 3 questions, only about scope, cost, feasibility or direction. Start with a numbered list of the open topics; each question has 2–4 numbered options, one marked as recommended with a reason. Write the answers into the files they concern after each round. Everything else becomes a line `Assumption: …`; name aloud those that cost noticeably. If the whole project is delegated, ask nothing and use `delegated`.
- An answer about a detail never approves more scope. Name an extension as such and have it confirmed; until then it is a line under `Later`.

## Write

Use the language of the existing documents; headings stay English.

- `DESIGN.md` from `docs/DESIGN_TEMPLATE.md`. The values in the front matter are binding, the text explains how to use them. Check the contrast of text and background by calculation.
- Accessibility covers the interface, WCAG 2.2 AA. Deviations need a reason.
- A `DES` requirement from `docs/REQUIREMENT_TEMPLATE.md`, owner `DESIGN.md`, only for what can be tested and is not in a requirement yet. Usually 1 to 3. Explain new ID groups in the README table.
- Only screens and states of this stage. No code.
- Something wrong or missing in another discipline: add only an open question to its document, `- OQ-GROUP-01 – question. Recommendation: …`.

## End

Run the script and fix its errors by shortening; never raise a limit or suggest it. Say in a few sentences what it will look like and what is assumed. Next step: `spec-architecture`.
