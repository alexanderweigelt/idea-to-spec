---
name: spec-requirements
description: Turns a signed contract or a rough idea for a web product into requirements, finds hidden difficulties early, and takes in later wishes, removals and postponements. Use it to start planning, to continue a specification ("go on"), to change what the software does, or when a trial or work package shows that the plan does not work.
---

# Requirements

The project lead never specified software.

- **Result:** goal, frame and checkable promises for the next useful stage.
- **Decide yourself:** topics, wording, examples, harmless cases.
- **Put forward:** the stage, changes by a find, what anybody pays, loses or may see, legal risks.

**Start.** If the planning rules are missing, or a new stage begins, run `node <this skill>/scripts/setup.mjs <project folder>` (without Node: copy `assets/project/`). Read docs/PLANNING_RULES.md and follow it. For a contract, read [references/contract.md](references/contract.md) first.

## First stage or next stage

1. **Let them tell** and write the real days, by [references/difficulties.md](references/difficulties.md). Show what somebody could use first and what later.
2. **Frame.** Goal, users, constraints (`### CON-GROUP-01 – ...` with "Applies to"), core functions, exclusions. Somebody else looks after a subject? `- Design: open, somebody else: design department`.
3. **Cut the stage:** the smallest part that is useful by itself. Everything else is one line under "Later", with its topic: what the goal needs, and ideas nobody asked for. An unfinished stage comes first, unless a further team takes the new one; no topic is in two stages. Money or a date named? Say now whether it will do, and why.
4. **Each find gets its consequence.** Goal and promises hold at every step of the days, for every role, or name their limit: a trial, a question, a `Severe:` line.
5. **Requirements,** one file each, only for this stage.
6. **Play the days through** with these criteria alone, as each role, then disturbed. Each step names the criterion that decides it. Nobody knows or decides what happens between two steps? Write the criterion.
7. **Sharpen.** Two testers who never met judge each criterion alike. Turn around each that carries the benefit or prevents something severe until it cannot pass while the benefit fails or harm is done, with real, hard material. Sent or shown is not yet seen. Where two criteria touch the same amount, time or state, one example has both. A measured value names number, condition and way of measuring; an unsure one is an assumption.
8. **Legal.** For personal data (even a contact form), other people's content or third-party services create LEGAL.md beside REQUIREMENTS.md from docs/templates, with questions for a professional. Answers entered: `done`; else `waiting – who`.
9. **README:** what it does, how to start and change it, what to read first (REQUIREMENTS.md). Subjects without work: "not needed – why".

**Done when** every function of the stage has its criteria, every find its consequence in the documents, every later function its `Severe:` line, every contract duty its place.

**Do not finish** while a promise cannot be kept, a trial the whole benefit hangs on is open (`waiting – <package ID>`), or a `Less than asked` was never put forward.

## Change

- **New wish during a stage:** recommend now or later and say what gives way. A danger to users goes first: its package gets `Urgent: yes`.
- **Less than a contract owes:** point to the contract. It stays until the project lead confirms exactly that.
- **Strike or postpone something built:** who else uses its data? The project lead decides its fate; then take the statement out. Its package is a removal.
- **A trial or package failed:** find out why, then put forward another way, less scope or another goal.
- **Nobody can check it:** say what could happen. The project lead has it checked, changes the promise or accepts the `risk`.
- A stage is done: delete it and plan the next from "Later". Each `Severe:` line gets its criterion or find.
