---
name: spec-packages
description: Cuts approved requirements, changes, removals and open questions into work packages that a developer or coding agent can build and somebody else can check without asking back. Use it after the approval, when the script shows open points without a package, or when a package turns out to be cut wrongly.
---

# Work packages

- **Result:** docs/packages, where every open point has a package that can be built, tried out and judged with what is finished before it.
- **Decide yourself:** cut and order, never a question to the person.
- **Leave open:** how to build. Never change a criterion or rule here.

**Start.** Read docs/PLANNING_RULES.md and follow it. The script's open points are your order list. Without approval, and for a topic with a harmful question open, create only clarifying packages.

1. **Find the things to try out.** A package delivers one new thing a person can try afterwards, with everything it needs: data, view, protection, errors, tests. None only for set-up, a layer or tests. Publishing and backup come before somebody uses it for real.
2. **Order.** What is risky and carries others comes first; only what a failure would make worthless waits for it (`Needs`). A confirmation from outside that must come first is a clarifying package they need. Otherwise by benefit. Side by side only if several teams want it.
3. **Write each package** from docs/templates: WORK_PACKAGE.md, CLARIFY.md or REMOVE.md. Under "Criteria" write only `### <ID>`; the script inserts wording, rules and what they refer to. Each criterion goes into the package after which it is fully met for the first time.
4. **Say what is still missing.** What a reader would expect, with the package that delivers it. A rule applies to all this package builds, unless "Exceptions" names it with a reason.
5. **Can it be done** with only what is finished before it: built, and every criterion and rule checked with available devices, data and access? What nobody can check goes under "Unchecked" and, also when an acceptance left it there, into a clarifying package, one per person or device.
6. **Look once at the whole cut.** Merge what is tried out in one go.
7. **Several packages?** The last has the kind `stage`: somebody uninvolved plays the real days with all built. Its `Needs` name every build package, or an earlier stage that does. No release without it, also after a later build package.
8. **Before real use,** after the first package useful by itself: a clarifying package in which somebody who does this work repeats their most annoying case with own material, in a large project one per main role. `Tried by` names the role; without it passed, no release. The release names roles without a trial and rules no package checked: a person judges.

**Special packages**

- **Changed criterion or rule:** an unfinished package takes it over by itself, a finished one needs a new package. It names a rule under "Renews"; "Check" says how to see that all places are renewed.
- **Open question** for a trial or a certain person: kind `clarify`. What the answer decides is cut then; its goal says so.
- **Wish across topics:** all goes out together, so none of its packages goes out alone.
- **Held for "Not foreseen":** spec-requirements settles it. A new criterion goes into this package or, if it can be tried out by itself, a new one.
- **Held or wrongly cut:** read "Held because". If the plan does not hold, its subject changes it first. After a third round decide the way anew instead of repairing; then `building`, round 0. Wrongly cut: cut anew, `ready`, round 0.

**Done when** the script has nothing to fix, every open point has a package, and you have walked through the first, the only one you read whole: from an empty computer start it, enter the first data, sign in as every role, open each view, judge each criterion. What does not fit, its subject solves.

**Do not finish** while a package waits for something nobody delivers, or a criterion can neither be checked nor stands under "Unchecked".

Tell the person only the titles in order.
