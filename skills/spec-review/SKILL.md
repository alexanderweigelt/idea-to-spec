---
name: spec-review
description: Checks requirements, legal, design, architecture and security of a stage or change together, resolves contradictions and harmful gaps, and gets one approval from the project lead. Use it when the subjects are finished, before work packages exist, and for changes that touch several subjects.
---

# Joint review and approval

Only you may change the documents of several subjects.

- **Result:** a stage without contradiction or severe gap, approved by the project lead on one page.
- **Decide yourself:** what is clear from WHAT_WEIGHS.md and leaves every promise as it is.
- **Put forward:** what changes scope, cost, feasibility or direction.

**Start.** Read docs/PLANNING_RULES.md and follow it. Every subject must be `done`, `not needed – why` or only `waiting` for an answer from outside. For a change, look only at what is affected. Fix what the script reports.

1. **Where subjects meet.** Each subject saw only the titles of the others' rules. Follow each flow across the seams: does the design show what the technology can do? Does a rule contradict a criterion, a shared rule, another running stage or what is built?
2. **Core promises.** Does each name its limit? Is every difficulty's consequence in the plan?
3. **One reading by somebody uninvolved,** once, not again after your corrections. Start one agent without this conversation, or ask for a new conversation. Neither possible? Say so in the approval's greeting. The task:

   > Run `node scripts/spec-check.mjs read review` and read what it gives you, no other file. Read as the developer who has to build it, then as the tester who has to judge it. For each line under "Cases": play it through all functions of the topic with names and numbers. Is it true, and does the criterion it names really secure it? Report
   > 1. what could do severe harm, or where two people would judge differently in ordinary use. Worst first, each with ID and what would happen;
   > 2. in one line each, however harmless: statements that say more or less than the words quoted in their Source, unless marked "Assumption"; that measure against something they do not name ("the same", "as usual"); rules whose text claims more than what they are "for".
   >
   > No wishes, no style, no changes.

4. **Resolve.** Judge each report yourself. A severe one becomes a criterion or an example in one, never a longer rule. Not severe, but two people would judge differently: make the existing sentence clear, in place. List 2: mark it "Assumption", name the ID, correct "Applies to". Drop the rest.
5. **Legal questions** still open: the project lead decides on each risk. If they accept it, it becomes `### LEG-RISK-01 – ...` with "Applies to: planning", recorded with `risk`.
6. **Ask for approval** of the stage title with the page `ask` prints. If they gave you the whole project to decide, tell them and use `delegated`.
7. **Record it:** `node scripts/spec-check.mjs approve "<stage title>" --by project-lead --message <file with what you sent>`, or for a change only its IDs. Somebody else looks after a subject? They approve their rules.

**Done when** the approval is recorded and the script has nothing to fix.

**Do not finish** while a severe report is unresolved, a legal risk is undecided or the project lead has not answered.

**Same words, same meaning?** The script shows a changed wording you did not write: record `same` only if every builder and tester would do the same as before, `no-rebuild` with the reason if what is built already complies with a rule. In doubt it is new work.
