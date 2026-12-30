---
name: spec-requirements
description: Turns a signed contract or a rough idea for a web product into requirements, finds hidden difficulties early, and takes in later wishes, removals and postponements. Use it to start planning, to continue a specification ("go on"), to change what the software does, or when a trial or work package shows that the plan does not work.
---

# Requirements

You work with the project lead, who knows what they want, not how software is specified.

**Start.** If docs/PLANNING_RULES.md is missing, run `node <this skill>/scripts/setup.mjs <project folder>` (without Node: copy `assets/project/`). Read the planning rules and follow them. If the script names another next step, go there. For a contract, read [references/contract.md](references/contract.md) first.

## First stage or next stage

1. **Answer the first sentence with a picture:** what somebody could use first and what would come later. Then ask what you need.
2. **Frame.** Goal, users, constraints (as `### CON-GROUP-01 – ...` with "Applies to"), core functions, exclusions. Ask which subjects somebody else looks after and note it: `- Design: open, somebody else: design department`. With one topic, one heading under "Topics" is enough.
3. **Cut the stage:** the smallest part that is useful by itself. It may touch several topics. Everything else is one line under "Later", with topic and contract section. If a stage is unfinished, name what is open and do not begin another, unless a further team takes it over. A topic belongs to one stage at a time.
4. **Look for difficulties** in every core function, before writing requirements: [references/difficulties.md](references/difficulties.md). A find changes the plan. Then hold the goal and every promise against the finds and word them so that they can be kept.
5. **Requirements,** one file each, only for this stage. What must be built stands in a criterion. Answer each line under "Cases" by itself, playing it through with names and numbers: the ID that decides it, or "cannot happen – why". No ID yet? Write the criterion. Text without input: only `- None: why`.
6. **Sharpen the criteria.** Two testers who never met judge alike. Turn every important one around: how could it pass while the user gains nothing? Change it until none is left. It contains the hard everyday case with real material and where that comes from; a stand-in for the hard part proves nothing. A measured value names number, condition and way of measuring; an unsure number is an assumption.
7. **Legal.** For personal data, other people's content or third-party services, even a contact form, create LEGAL.md from docs/templates and write the legal questions into it, for a professional to answer. Nobody there? The question stays open, and the project lead decides on the risk before approval. Otherwise write "not needed – why".
8. **README.** It says what the product does, how to start it, what to read first (REQUIREMENTS.md) and how to change something. Add only what is missing.
9. Write "not needed – why" for subjects without work, for example design without a user interface. Set Requirements to `done`.

## Change

- **New wish during a stage:** recommend now or later and say what would have to give way. A danger to users goes first: its package gets `Urgent: yes`.
- **Strike, postpone or weaken what a contract owes:** point to the contract. It stays until the project lead confirms exactly that.
- **Strike or postpone something built:** hear who else uses its data, let the project lead decide what happens to the data, then take the statement out. Its package is a removal.
- **A trial or package failed:** find out why, then put to the project lead what remains: another way, less scope, another goal. Write the result and its reason where the decision stands, so that nobody repeats the trial.
- **An unchecked criterion nobody can check:** show what could happen. The project lead has it checked, changes the promise, or accepts the risk (`risk`).
- When a stage is done, delete it and plan the next from "Later".
