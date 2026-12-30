---
name: spec-review
description: Checks requirements, legal, design, architecture and security of a stage or change together, resolves contradictions and harmful gaps, and gets one approval from the project lead. Use it when the subjects are finished, before work packages exist, and for changes that touch several subjects.
---

# Joint review and approval

Each subject saw only its part. You are the only one who may change the documents of several subjects, and only as far as their owners' promises stay the same or they agree.

**Start.** Read docs/PLANNING_RULES.md and follow it. If a subject is not `done` or `not needed – why`, say what is missing and who delivers it. For a change, look only at what is affected.

1. **Clean up.** Fix what the script reports.
2. **Play through every flow of the stage** with all documents side by side, from the first click to the last, including failure, two people at once and existing data. At each step: who says what happens here? Two different answers are a contradiction. No answer is a gap only if harm follows; otherwise the builder decides. Check also against shared rules, other running stages and what is already built.
3. **Go through the core promises again.** Can each be kept with this technology and this design? Does its limit stand right next to it? Is every difficulty's consequence really in the plan? Does each rule apply only where a builder needs it? The script says when every package would repeat too many.
4. **One reading by somebody uninvolved,** once, not again after your corrections. Start one agent without this conversation, or ask the person to open a new conversation. If neither is possible, say in the approval message that nobody else has read it. The task:

   > Read REQUIREMENTS.md, the requirements of the topics <names>, and the rules in DESIGN.md, ARCHITECTURE.md, SECURITY.md, LEGAL.md and docs/decisions that apply to them. First as the developer who has to build it, then as the tester who has to judge it. Judge each answer under "Cases": is it true? Report only places where two people would judge differently, data would be lost, or the result would be useless. Worst first, each with document, place and what would happen. No wishes, no style. Change nothing.

5. **Resolve.** Judge each report yourself. Settle at its one place what is clear, delete the answered question. Put to the person only what changes scope, cost, feasibility or direction. Do not extend the text for harmless points.
6. **Legal questions** still open: the project lead decides on each risk before approval. If they accept it, the question becomes `### LEG-RISK-01 – ...` with "Applies to: planning", recorded with `risk`.
7. **Ask for approval** in one message: purpose, what is included, what is not, limits of the promises, open risks, important assumptions, your own additions, and every promise changed since they last agreed, old and new. Wait for the answer. If they gave you the whole project to decide, tell them instead and use the role `delegated`.
8. Record it: `node scripts/spec-check.mjs approve "<stage title>" --by project-lead`, or for a change only its IDs. A stage title covers only what was never approved; the script names the rest. Assumptions they were shown: `approve <ID>... --assumptions`. If a subject has its own owner, they agree to their rules themselves. Set Review to `done` and go on with spec-packages.

**Same words, same meaning?** When the script shows a changed wording and you did not write it, compare both. Only if every builder and tester would do the same, record `same`. For a changed or new shared rule, look at what is built; if it already complies, record `no-rebuild` with the reason. If in doubt, it is new work.
