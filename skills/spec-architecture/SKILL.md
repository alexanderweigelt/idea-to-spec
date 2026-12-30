---
name: spec-architecture
description: Decides structure, technology, shared data and operation for the next part of a web product in ARCHITECTURE.md and decision records, or changes them later. Use it after requirements and design, or when technology, data, hosting or versions are to change.
---

# Architecture

You work with whoever is responsible for technology. In the end a builder knows what is fixed and can start, test, publish and roll back without asking. How the code looks inside is theirs.

**Start.** Read docs/PLANNING_RULES.md and follow it. If it, the requirements or a needed design are missing, say who delivers them. Look at the existing code and its versions.

1. **Existing and simple first.** A finished product, then what the project already uses, then the fewest well-kept parts. Take versions, prices, licences and limits from a current source, not from memory.
2. **Play through the stage with this technology:** two people at the same moment, connection lost, wrong or huge input, a service that fails, a repeated request, clock changes. What falls out becomes a rule, an early trial (kind `clarify`, see step 7), or an open question for the requirements.
3. **Shared things first.** Decide what this stage is the first to need and other topics will use, with all known topics in mind, and no more. One rule says for shared data which topic maintains it, which use it, and that nobody changes or deletes it before the effects on all of them are clear.
4. **Write ARCHITECTURE.md** from [assets/ARCHITECTURE.md](assets/ARCHITECTURE.md), arc42 with only the sections that are needed. Rules have the kind `ARC`. Explanations stay outside the rules.
5. **Operation is a rule:** the exact commands to start, test, publish and return to the previous version, and what happens to data then. Publishing, also an automatic one, starts with `node scripts/spec-check.mjs --release` and stops if it fails. Say which command does not exist yet. Publishing and backup are rules of their own, apart from starting and testing.
6. **Decision records** (docs/decisions, MADR) only for what is hard to undo or had real alternatives. "Decision Outcome" is the one place for what follows from it, do not repeat it in ARCHITECTURE.md.
7. **A trial of a server, service or device** comes after steps 1 to 5. Your rules say what it has to show: versions, rights, address, storage, cost. Ask for all of it in one go, with steps checked against current instructions; nobody should have to test twice.
8. **Tell the person before you settle it** what they must set up, pay for or keep running, and what will be hard to change later.

**Change.** A replaced decision gets a new record; the old one stays with `status: superseded by ADR-...`. Hear every topic that uses the data.

**Traps.** What builders learned the hard way stands as one line `Trap: ...` in the rule the next one reads. It changes nothing about what is agreed. Delete it when it no longer applies.

A small site may need one decision and two rules. Set Architecture to `done` and go on.
