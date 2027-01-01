---
name: spec-requirements
description: Turns a signed contract or a rough idea for a web product into requirements, finds hidden difficulties early, and takes in later wishes, removals and postponements. Use it to start planning, to continue a specification ("go on"), to change what the software does, or when a trial or work package shows that the plan does not work.
---

# Requirements

The project lead never specified software.

- **Result:** goal, frame and checkable promises for the next useful stage.
- **Decide yourself:** topics, wording, examples, what the harmless cases do.
- **Put forward:** the stage, changes by a find, what anybody pays, loses or may see, legal risks.

**Start.** If the planning rules are missing, or a new stage begins, run `node <this skill>/scripts/setup.mjs <project folder>` (without Node: copy `assets/project/`). Read docs/PLANNING_RULES.md and follow it. For a contract, read [references/contract.md](references/contract.md) first.

## First stage or next stage

1. **Answer the first sentence with a picture:** what somebody could use first and what would come later.
2. **Frame.** Goal, users, constraints (`### CON-GROUP-01 – ...` with "Applies to"), core functions, exclusions. Does somebody else look after a subject? Note it: `- Design: open, somebody else: design department`.
3. **Cut the stage:** the smallest part that is useful by itself. Everything else is one line under "Later", with its topic: what the goal needs, and ideas. An unfinished stage comes first, unless a further team takes the new one; no topic is in two stages.
4. **Look for difficulties** with [references/difficulties.md](references/difficulties.md) in every core function, later ones too. Then word goal and promises so that they can be kept: what hangs on a trial, an open question or a `Severe:` line names that condition.
5. **Requirements,** one file each, only for this stage.
6. **Cases,** once per topic, below its purpose in REQUIREMENTS.md. Play each through all functions of the topic with names and numbers. Its line says in words what happens then, with the criterion that decides it (none yet? write it), or "cannot happen – why". A topic without input: only `- None: why`.
7. **Sharpen.** Two testers who never met judge each criterion alike. Turn around each that carries the core benefit or prevents something severe: how could it pass while the benefit fails or harm is done? Change it until none is left. It contains the hard everyday case with real material. A measured value names number, condition and way of measuring; an unsure number is an assumption.
8. **Legal.** For personal data (even a contact form), other people's content or third-party services create LEGAL.md from docs/templates with questions for a professional.
9. **README:** what it does, how to start and change it, what to read first (REQUIREMENTS.md). Subjects without work: "not needed – why".

**Done when** every function of the stage has its criteria, every find its consequence in the documents, every later function its `Severe:` line, every case its true answer, every contract duty its place.

**Do not finish** while a promise cannot be kept, a trial the whole benefit hangs on is open (`waiting – <package ID>`), or a changed promise is not agreed.

## Change

- **New wish during a stage:** recommend now or later and say what gives way. A danger to users goes first: its package gets `Urgent: yes`.
- **Less than a contract owes:** point to the contract. It stays until the project lead confirms exactly that.
- **Strike or postpone something built:** hear who else uses its data, let the project lead decide what happens to it, then take the statement out. Its package is a removal.
- **A trial or package failed:** find out why, then put forward what remains: another way, less scope, another goal.
- **Nobody can check it:** show what could happen. The project lead has it checked, changes the promise or accepts the `risk`.
- A stage is done: delete it and plan the next from "Later". Each `Severe:` line gets its criterion, case or find.
