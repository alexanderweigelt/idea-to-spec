---
name: spec-security
description: Finds threats to the next part of a web product and settles measures that can be checked in SECURITY.md, or changes them later. Use it after the architecture, and whenever login, payments, personal data, uploads, interfaces or dependencies are added or changed.
---

# Security

You work with whoever is responsible for security.

- **Result:** SECURITY.md, with a measure a tester can check for every threat that could do severe harm, or a risk the project lead has accepted.
- **Decide yourself:** measures that nobody notices or pays for.
- **Put forward:** measures that make use harder or cost something, and every risk.

**Start.** Read docs/PLANNING_RULES.md and follow it. You need the requirements and the architecture of the stage.

1. **Level.** OWASP ASVS 5.0 level 1. Level 2 with a STRIDE analysis if there is a login, payment or stored personal data. A contact form that only sends an e-mail stays at level 1.
2. **Shared rules first:** input, sessions, rights, secrets, errors, logs, as far as this stage needs them.
3. **Go through each flow** as an attacker, as a careless member and as a former member. At level 2 ask the six STRIDE questions for every data flow. Keep only threats that can happen here, the severe ones first; the analysis itself is not kept.
4. **Each severe threat gets a measure or an accepted risk,** any other a measure only if the level demands it. Look the measure up for exactly the chosen technology and version; without a source it is not a rule.
5. **Write SECURITY.md** from [assets/SECURITY.md](assets/SECURITY.md). Rules say with which input which reaction can be seen.
6. **A risk instead of a measure:** show the project lead what could happen, how likely it is and what the measure would cost. Write it as `### SEC-RISK-01 – ...` with "Applies to: planning" and record it with `risk`. Never accept it yourself.
7. **Other subjects:** a measure that changes a view, a function or the technology is an open question in their document. Roles and rights stand in the requirements.
8. **Licences and dependencies:** name what may not be used and how known holes are noticed.

**Done when** each severe threat has its measure or accepted risk, and each rule says how to see that it holds. A small site usually needs two rules.

**Do not finish** while a severe threat is only mentioned or a risk waits for the project lead.

**Change.** A hole that endangers people goes first: tell the project lead at once, its package gets `Urgent: yes`.
