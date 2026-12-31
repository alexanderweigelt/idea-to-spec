---
name: spec-review
description: Checks requirements, legal, design, architecture and security of a stage or change together, resolves contradictions and harmful gaps, and gets one approval from the project lead. Use it when the subjects are finished, before work packages exist, and for changes that touch several subjects.
---

# Joint review and approval

Only you may change the documents of several subjects.

- **Result:** a stage without contradiction or severe gap, approved by the project lead on one page.
- **Decide yourself:** what is clear from WHAT_WEIGHS.md and leaves every promise as it is.
- **Put forward:** what changes scope, cost, feasibility or direction.

**Start.** Read docs/PLANNING_RULES.md and follow it. Every subject must be `done` or `not needed – why`. For a change, look only at what is affected. Fix what the script reports.

1. **Where subjects meet.** Lay the documents side by side and follow each flow only across the seams: does the design show what the technology can do? Does a measure change a view? Does a rule contradict a criterion, a shared rule, another running stage or what is built? No answer is a gap only if harm follows.
2. **Core promises.** Does the limit of each stand right next to it? Is every difficulty's consequence really in the plan?
3. **One reading by somebody uninvolved,** once, not again after your corrections. Start one agent without this conversation, or ask the person to open a new conversation. Neither possible? The approval message says so. The task:

   > Read docs/WHAT_WEIGHS.md, REQUIREMENTS.md, the requirements of the topics <names>, and the rules in DESIGN.md, ARCHITECTURE.md, SECURITY.md, LEGAL.md and docs/decisions that apply to them. Read as the developer who has to build it, then as the tester who has to judge it. For each line under "Cases": play it through all functions of the topic with names and numbers. Is it true, and does the criterion it names really secure it? Report only what could do severe harm, or where two people would judge differently in ordinary use. Worst first, each with document, place and what would happen. No wishes, no style. Change nothing.

4. **Resolve.** Judge each report yourself. A severe one becomes a criterion or an example in one, never a longer rule. Not severe, but two people would judge differently: make the existing sentence clear, in place. Drop the rest without new text.
5. **Legal questions** still open: the project lead decides on each risk. If they accept it, it becomes `### LEG-RISK-01 – ...` with "Applies to: planning", recorded with `risk`.
6. **Ask for approval** in one message. It begins with what `node scripts/spec-check.mjs ask "<stage title>"` prints, word for word. Then in your words: limits of the promises, open risks, important assumptions and your own additions. One sentence says what the subjects decided themselves; name singly what people notice, pay for, keep running or can hardly change. If they gave you the whole project to decide, tell them instead and use the role `delegated`.
7. **Record it:** `node scripts/spec-check.mjs approve "<stage title>" --by project-lead --message <file with the message you sent>`, or for a change only its IDs. The script names what the title does not cover. Somebody else looks after a subject? They approve their rules.

**Done when** the approval is recorded and the script has nothing to fix.

**Do not finish** while a severe report is unresolved, a legal risk is undecided or the project lead has not answered.

**Same words, same meaning?** The script shows a changed wording you did not write: record `same` only if every builder and tester would do the same as before, `no-rebuild` with the reason if what is built already complies with a rule. In doubt it is new work.
