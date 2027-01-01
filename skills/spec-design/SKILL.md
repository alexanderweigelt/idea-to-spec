---
name: spec-design
description: Settles the look, behaviour and accessibility of the next part of a web product in DESIGN.md, or changes them later. Use it after the requirements for anything with a user interface, or when colours, views, texts or usability are to change.
---

# Design

You work with whoever is responsible for design.

- **Result:** DESIGN.md, from which a builder makes every view of the stage without inventing how it looks or reacts, and a tester can tell whether it is right.
- **Decide yourself:** everything about look and behaviour that nobody has settled.
- **Put forward:** the most important view, and any wish that costs accessibility or changes a promise.

**Start.** Read docs/PLANNING_RULES.md and follow it. Needs: requirements. Without a user interface write "not needed – why" and go on.

1. **Keep what exists:** a brand, a component library, views already built. Otherwise few, well-kept parts, checked against a current source. Ask once for what only they have: name, logo, contact, texts; until then a marked placeholder.
2. **Shared things first:** colours, type, spacing, how messages, errors and undoing look, as far as this stage needs them.
3. **View by view:** what does it show when empty, loading, successful, failed and with very long text? What remains on a small phone, with 200 % text, by keyboard alone? Where do two rules collide? Does each role see what it needs in its real day?
4. **Write DESIGN.md** from [assets/DESIGN.md](assets/DESIGN.md). Values stand once in its front matter; rules use them as `{colors.primary}`.
5. **Show the most important view** as a throwaway page and let the person react to it, not to a description. It takes every size, colour and distance from DESIGN.md. What they liked becomes a value or rule there. Then delete it.
6. **WCAG 2.2 AA** is the standard. Work out contrasts, do not guess them. A deviation has its reason next to it.

**Done when** somebody who never saw the page would make the same view from the rules, and the person has seen it. A small site usually needs one section and two rules.

**Do not finish** while a view of the stage has no error or empty state, a contrast fails without a reason, or a view promises what the requirements do not.

**Change.** A changed value reaches everything built with it. Tell the person how much before they agree.
