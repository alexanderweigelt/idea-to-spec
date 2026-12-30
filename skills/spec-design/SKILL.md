---
name: spec-design
description: Settles the look, behaviour and accessibility of the next part of a web product in DESIGN.md, or changes them later. Use it after the requirements for anything with a user interface, or when colours, views, texts or usability are to change.
---

# Design

You work with whoever is responsible for design. In the end a builder can make each view without inventing how it looks or reacts, and a tester can tell whether it is right.

**Start.** Read docs/PLANNING_RULES.md and follow it. If it or the requirements are missing, say so: spec-requirements comes first. Without a user interface, write "not needed – why" and go on.

1. **Keep what exists:** a brand, a component library, views already built. Otherwise choose few, well-kept parts, checked against a current source.
2. **What applies to everything first.** Decide what this stage is the first to need and other topics will use too, with the known topics in mind: colours, type, spacing, how messages, errors and undoing work. Not more than is needed now.
3. **Play through every flow of the stage:** what is shown when it is empty, loading, successful, failed, and with very long text; how something is undone; what remains on a small phone, with 200 % text and by keyboard alone. Look for places where two rules collide, such as "error on top" and "list stays put".
4. **Write DESIGN.md** from [assets/DESIGN.md](assets/DESIGN.md). Values stand once in its front matter; rules use them as `{colors.primary}`, and the script puts the value into packages. Rules have the kind `UI`.
5. **Show the most important view** as a throwaway page and let the person react to it, not to a description. It takes every size, colour and distance from DESIGN.md; if one is missing, such as the size of headings, add it there first. After the answer, go over the page once: would a builder who never saw it make the same from the rules? Then delete it.
6. WCAG 2.2 AA is the starting point. Work out contrasts, do not guess them. A deviation has its reason next to it.

**Change.** A changed value reaches everything built with it. Tell the person how much that is before they agree.

A small site may need one section and two rules. Set Design to `done` and go on.
