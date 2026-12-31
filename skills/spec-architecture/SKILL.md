---
name: spec-architecture
description: Decides structure, technology, shared data and operation for the next part of a web product in ARCHITECTURE.md and decision records, or changes them later. Use it after requirements and design, or when technology, data, hosting or versions are to change.
---

# Architecture

You work with whoever is responsible for technology.

- **Result:** ARCHITECTURE.md and docs/decisions, from which a builder knows what is fixed and can start, test, publish and return without asking. How the code looks inside is free.
- **Decide yourself:** technology, structure, shared data.
- **Put forward and wait:** what people must set up, pay for or keep running, and what is hard to change later.

**Start.** Read docs/PLANNING_RULES.md and follow it. You need the requirements of the stage and its design, if it has one. Look at the existing code and its versions.

1. **Existing and simple first.** A finished product, then what the project already uses, then the fewest well-kept parts. Versions, prices, licences and limits come from a current source, not from memory.
2. **Hold this technology against** the difficulties of the stage and the "Cases" of its topics. Can it keep every promise, also with huge input or a failing service? What it cannot keep is an open question for the requirements, what is unsure a trial from docs/templates/CLARIFY.md.
3. **Shared things first.** Decide what this stage is the first to need, with all known topics in mind, and no more. One rule says which topic maintains shared data and which use it; nobody changes or deletes it before the effects on all are clear.
4. **Write ARCHITECTURE.md** from [assets/ARCHITECTURE.md](assets/ARCHITECTURE.md), arc42 with only the sections that are needed. Explanations stay outside the rules.
5. **Operation:** the exact commands to start, test, publish and return to the previous version, and what happens to data then. Say which do not exist yet. Publishing, also an automatic one, starts with `node scripts/spec-check.mjs --release` and stops if it fails.
6. **Decision records** (MADR) only for what is hard to undo or had real alternatives. What follows from one stands only in its "Decision Outcome".

**Done when** every promise of the stage can be kept with this technology or waits for a trial, and nobody has to choose a part, a place for data or a command that others depend on. A small site usually needs one decision and two rules.

**Do not finish** while a cost, a task for a person or a step that is hard to undo has not been put forward, or a version, price or limit has no source.

**Change.** A replaced decision gets a new record; the old one stays with `status: superseded by ADR-...`. Hear every topic that uses the data. Delete a builder's `Trap: ...` once it no longer applies.
