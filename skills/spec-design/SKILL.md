---
name: spec-design
description: Decide appearance, layout, components and accessibility of a web project for the current stage, in the design.md format. Use after spec-requirements and before spec-architecture, only if there is a user interface, or when the design changes.
---

# Design (UI/UX)

Needs: requirements of the current stage. Uses, if present: `LEGAL.md`, `ARCHITECTURE.md`, brand rules, existing interface. Creates: `DESIGN.md`, `DES` requirements in `docs/requirements/`.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop. No user interface: say so and go on to `spec-architecture`.

## Decide

- Keep an existing design or component library. Otherwise take the plainest design that serves this stage, with browser elements.
- Go through each flow of the stage as its user: what do I see first, what do I do, what tells me it worked, how do I undo it?
- Check against real use: small screen, keyboard only, zoom, long text, slow network, empty and failed states, two messages at the same time.

## Write

- `DESIGN.md` from `docs/DESIGN_TEMPLATE.md`. The values in the front matter are binding, the text explains how to use them. Check the contrast of text and background by calculation.
- Accessibility covers the interface, WCAG 2.2 AA. Deviations need a reason.
- A `DES` requirement from `docs/REQUIREMENT_TEMPLATE.md`, owner `DESIGN.md`, only for what can be tested and is not in a requirement yet. Usually 1 to 3.
- Each screen and component says what it shows first, when empty and in every error, in exact words, in which order, and what makes a message go away.

## End

Let the human see it: a throwaway HTML page with the main screen and its states in these values, outside the repository. Say what is assumed. Agreed changes go into `DESIGN.md`. Next: `spec-architecture`.
