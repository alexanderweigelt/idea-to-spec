---
name: spec-review
description: Checks requirements, legal, design, architecture and security of a stage or change together, resolves contradictions and harmful gaps, and gets one approval from the project lead. Use it when the subjects are finished, before work packages exist, and for changes that touch several subjects.
---

# Joint review and approval

Only you may change the documents of several subjects.

- **Result:** a stage without contradiction or severe gap, approved by the project lead on one page.
- **Decide yourself:** what is clear from WHAT_WEIGHS.md and leaves every promise as it is.
- **Put forward:** what changes scope, cost, feasibility or direction.

**Start.** Read docs/PLANNING_RULES.md and follow it. Every other subject must be `done`, `not needed – why` or only `waiting` for an answer from outside. For a change, look only at what is affected.

1. **Where subjects meet.** Does the design show what the technology can do? Does a rule contradict a criterion, a shared rule, another running stage or what is built?
2. **Core promises.** Hold each sentence of the goal against every step of the real days: true there, or its limit named?
3. **One reading by somebody uninvolved,** once, not again after corrections or for what a package did not foresee. Start one agent without this conversation. Impossible? Say so with the approval. The task:

   > Run `node scripts/spec-check.mjs read review` and read what it gives you, no other file. Live a full day as each role, with clock times and only what the criteria give you, until everybody has what they wanted. Where is somebody stuck or without the benefit although every criterion is met? Calculate an example wherever two criteria touch the same amount, time or state. Put the questions from "What no criterion says" to each thing. Only then compare with the planner's days: `read days`. Report
   > 1. what could do severe harm, or where two people would judge differently in ordinary use. Worst first, each with ID and what would happen;
   > 2. in one line each, however harmless: statements that say more or less than the words quoted in their Source, unless marked "Assumption"; "Added" only if an error there harms or costs; that measure against something they do not name ("the same", "as usual"); rules whose text claims more than what they are "for".
   >
   > No wishes, no style, no changes.

4. **Resolve.** Judge each yourself. A severe one becomes a criterion or an example in one, never a longer rule. Unclear only: reword it in place. List 2: mark it, name the ID, correct "Applies to". Drop the rest. Nobody reads your corrections: calculate through each new or changed statement (`git diff`), as the planning rules say.
5. **Legal questions** still open: the project lead decides on each risk. Accepted, it becomes `### LEG-RISK-01 – ...` with "Applies to: planning", recorded with `risk` and their words. Then close its question and set Legal to `done`.
6. **Ask for approval** of the stage title with the page of `ask`. It holds in full everything that is approved with it, and nothing else is. Shorten and explain nothing; greeting and closing question are yours. Only if they left the whole project to you: `delegated`.
7. **Record it:** `node scripts/spec-check.mjs approve "<stage title>" --by project-lead --page <code from ask>`, for a change only its IDs. "Yes, but ..." is no approval yet: change the document, `ask` again, say in the greeting what differs. The script cannot see what you sent, what they meant or that only a title or a linked file changed: you answer for that. Somebody else looks after a subject? They approve their rules.

**Done when** the approval is recorded and the script has nothing to fix.

**Do not finish** while a severe report is unresolved or a legal risk undecided.

**Same words, same meaning?** For a changed wording you did not write: record `same` only if every builder and tester would do as before, `no-rebuild` with the reason if what is built already complies. In doubt it is new work.
