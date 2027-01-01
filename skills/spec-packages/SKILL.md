---
name: spec-packages
description: Cuts approved requirements, changes, removals and open questions into work packages that a developer or coding agent can build and somebody else can check without asking back. Use it after the approval, when the script shows open points without a package, or when a package turns out to be cut wrongly.
---

# Work packages

Builder and tester know only the package.

- **Result:** docs/packages, where every open point has a package that can be built, tried out and judged with what is finished before it.
- **Decide yourself:** cut and order, never a question to the person.
- **Leave open:** how to build. Never change a criterion or rule here.

**Start.** Read docs/PLANNING_RULES.md and follow it. The script's open points are your order list, for the first plan as for any change. Without approval, or with a harmful question open, create only clarifying packages.

1. **Find the things to try out.** A package delivers one new thing a person can try afterwards, with everything it needs: data, view, protection, errors, tests. None only for set-up, a layer or tests: the first brings what starting and testing need. Publishing and backup come before somebody uses it for real.
2. **Order.** What is risky and carries others comes first, its trial at once; only what a failure would make worthless waits for it (`Needs`), not what can be built and tried on your own computer. Otherwise by benefit. One after the other; side by side only if several teams want it.
3. **Write each package** from docs/templates: WORK_PACKAGE.md, CLARIFY.md or REMOVE.md. Under "Criteria" write only `### <ID>`; the script inserts wording, rules and what they refer to. Each criterion goes into the package after which it is fully met for the first time.
4. **Say what is still missing.** What a reader would expect, with the package that delivers it. A rule applies to all this package builds, unless "Exceptions" names it with a reason.
5. **Can it really be done?** For each package, using only what is finished before it: can it be built, and every criterion and rule be checked with available devices, data and access? For each special aid, "Check it with" says what counts without it. What nobody can check here goes under "Unchecked" and into a clarifying package, one per person or device.
6. **Look once at the whole cut.** Merge what is tried out in one go.
7. **Several packages?** The last has the kind `stage`: somebody uninvolved plays the real days, with what was built before.

**Special packages**

- **Changed criterion or rule:** an unfinished package takes it over by itself, a finished one needs a new package. It names a rule under "Renews"; "Check" says how to see that all places are renewed.
- **Known flaws** worth the effort usually become one package naming their criteria and rules again.
- **Open question** for a trial or a certain person: kind `clarify`. What the answer decides is cut by this skill then; its goal says so.
- **Wish across several topics:** its packages' goals say that they are released only together.
- **Held or wrongly cut:** read "Held because". After a third round settle the cause and decide the way anew instead of repairing; then `building`, round 0. If the plan does not hold, its subject changes it first; work then goes on where it was held. Wrongly cut: cut anew, `ready`, round 0.

**Done when** the script has nothing to fix, every open point has a package, and you have walked through the first, the only one you read whole: from an empty computer start it, enter the first data, sign in as every role, open each view, judge each criterion. Is each value and text there? Does your own text ("until then ...") keep to all rights and rules? What does not fit is solved by its subject.

**Do not finish** while a package waits for something nobody delivers, or a criterion can neither be checked nor stands under "Unchecked".

Tell the person only the titles in order and what comes next. Go on with spec-rules.
