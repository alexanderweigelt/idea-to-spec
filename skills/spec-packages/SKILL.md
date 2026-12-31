---
name: spec-packages
description: Cuts approved requirements, changes, removals and open questions into work packages that a developer or coding agent can build and somebody else can check without asking back. Use it after the approval, when the script shows open points without a package, or when a package turns out to be cut wrongly.
---

# Work packages

You work for a developer and a tester who know nothing but the package.

- **Result:** docs/packages, where every open point has a package that can be built, tried out and judged with what is finished before it.
- **Decide yourself:** cut and order, never a question to the person.
- **Leave open:** how to build. Never change a criterion or rule here.

**Start.** Read docs/PLANNING_RULES.md and follow it. The script's open points are your order list, for the first plan as for any change. Without approval, or with a harmful question open, create only clarifying packages.

1. **Find the things to try out.** A package delivers one new thing a person can try afterwards, with everything it needs: data, view, protection, errors, tests. No package only for set-up, a layer or tests: the first one also delivers what is needed to start and test. Publishing and backup come with the package before somebody uses it for real.
2. **Order.** What is risky and carries others comes first, its trial before everything that builds on it (`Needs`). Otherwise by benefit. One after the other; side by side only if several teams want it.
3. **Write each package** from docs/templates: WORK_PACKAGE.md, CLARIFY.md or REMOVE.md. Under "Criteria" write only `### <ID>`; the script inserts the wording and all rules that apply. Each criterion goes into the package after which it is fully met for the first time.
4. **Say what is still missing.** What a reader would expect but this package does not deliver, with the package that does. A rule applies to all this package builds, unless "Exceptions" names it with a reason.
5. **Can it really be done?** For each package, using only what is finished before it: can it be built, and every criterion and rule be checked with available devices, data and access? For each special aid, "Check it with" says what counts without it. What nobody can check here goes under "Unchecked" and into a clarifying package.
6. **Look once at the whole cut.** Merge what you would try out in one go or what has no visible benefit alone.
7. **Several packages?** The last has the kind `stage`: somebody uninvolved tries all flows from start to end, with what was built before.

**Special packages**

- **Changed criterion or rule:** an unfinished package takes it over by itself, a finished one needs a new package. It names a rule under "Renews"; "Check" says how to see that all places are renewed.
- **Known flaws of a stage:** those worth the effort usually become one package that names their criteria and rules again.
- **Open question** only a trial or a certain person can answer: kind `clarify`. If the answer decides what follows, its goal says that this skill cuts it afterwards.
- **Wish across several topics:** its packages say in their goals that they are released only together.
- **Held or wrongly cut:** read "Held because". After a third round settle the cause and decide the way anew instead of repairing; then `building`, round 0. If the plan does not hold, its subject changes it first; work then goes on where it was held. Wrongly cut: cut anew, `ready`, round 0.

**Done when** the script has nothing to fix and every open point has a package. Read only the first package whole, as the developer, then as the tester: what would you have to ask? Superfluous or missing rules are solved by their subject.

**Do not finish** while a package waits for something nobody delivers, or a criterion can neither be checked nor stands under "Unchecked".

Tell the person only: how many packages, in which order by title, and what comes next. Go on with spec-rules.
