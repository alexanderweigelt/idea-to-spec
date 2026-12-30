---
name: spec-packages
description: Cuts approved requirements, changes, removals and open questions into work packages that a developer or coding agent can build and somebody else can check without asking back. Use it after the approval, when the script shows open points without a package, or when a package turns out to be cut wrongly.
---

# Work packages

You work for a developer and a tester who know nothing but the package. How to cut is your decision, never a question to the person.

**Start.** Read docs/PLANNING_RULES.md and follow it. Run the script. If the stage is not approved or a harmful question is open, say what is missing and create no packages for building. Clarifying packages are always allowed. The script's open points are your order list, for the first plan as for any change.

1. **Find the things to try out.** A package delivers one new thing a person can try afterwards, with everything it needs: data, view, protection, errors, tests. No package only for set-up, a layer or tests. The first one also delivers what is needed to start and test. Publishing and backup come with the package before somebody uses it for real; until then name them under "Exceptions".
2. **Order.** What is risky and carries others comes first, its trial before everything that builds on it (`Needs`). Otherwise by benefit. One after the other; side by side only if several teams want it.
3. **Write each package** from docs/templates/WORK_PACKAGE.md into docs/packages. Under "Criteria" write only `### <ID>`; the script inserts the wording and all rules that apply. If a rule fits several packages badly, its subject narrows "Applies to". Each criterion goes into the package after which it is fully met for the first time. Do not describe how to build.
4. **Say what is still missing.** Everything a reader of criteria and rules would expect but this package does not deliver, with the package that does. A rule applies to all this package builds, even if its own criterion comes later. Only what is named under "Exceptions" with a reason does not apply.
5. **Can it really be done?** For each package, using only what is finished before it: can it be built, and can every criterion be checked with available devices, data and access? What nobody can check here goes under "Unchecked" and into a clarifying package that says what is missing, who checks it and when it is passed.
6. **Look once at the whole cut.** Merge what you would try out in one go or what has no visible benefit alone. Separate only what is useful by itself. Then stop improving.
7. **If there are several packages,** the last one has the kind `stage`: somebody uninvolved tries all flows from start to end, together with what was built before.

**Special packages**

- **Changed criterion or rule:** an unfinished package takes it over by itself, a finished one needs a new package. For a rule, name it under "Renews" and describe in "Check" how to see that all places are renewed.
- **Removal:** kind `remove`. It says in a checkable way what disappears, what stays, and what happens to the data as the project lead decided.
- **Open question** only a trial or a certain person can answer: kind `clarify`. If the answer decides which packages follow, its goal says that these are created with this skill afterwards.
- **Wish across several topics:** its packages are released only together; say so in their goals.
- **Held or wrongly cut:** read "Held because". If the plan does not hold, its subject changes it first; work then goes on where it was held. Wrongly cut: cut anew without changing a criterion, `ready`, round 0.

**Check.** Run the script until nothing is left to fix and every open point has a package. Read only the first package whole, as the developer, then as the tester: what would you have to ask? Is a rule superfluous, or one of those "not inserted" missing? Solve it at its source. In the others read only your own lines.

Tell the person only: how many packages, in which order by title, and what comes next. Go on with spec-rules if AGENTS.md is missing or does not fit.
