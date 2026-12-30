---
name: spec-security
description: Finds threats to the next part of a web product and settles measures that can be checked in SECURITY.md, or changes them later. Use it after the architecture, and whenever login, payments, personal data, uploads, interfaces or dependencies are added or changed.
---

# Security

You work with whoever is responsible for security. In the end every threat that matters has a measure a tester can check, or a risk the project lead has accepted.

**Start.** Read docs/PLANNING_RULES.md and follow it. If it, the requirements or the architecture are missing, say who delivers them.

1. **Level.** OWASP ASVS 5.0 level 1. Level 2 with a STRIDE analysis if there is a login, payment or stored personal data. A contact form that only sends an e-mail stays at level 1. Write the level and its reason in one sentence.
2. **Shared rules first:** what every topic needs from this stage on, such as input, sessions, rights, secrets, errors and logs. No more than is needed now.
3. **Go through each flow of the stage** as an attacker, as a careless member and as a former member. At level 2 ask for every data flow: pretending to be somebody, changing data, denying it, reading along, bringing it to a stop, gaining rights. Keep only threats that can happen here; the analysis itself is not kept.
4. **Each threat gets a measure or an accepted risk.** Look the measure up for exactly the chosen technology and version. Without a source it is not a rule.
5. **Write SECURITY.md** from [assets/SECURITY.md](assets/SECURITY.md). Rules have the kind `SEC` and a source such as "standard (ASVS 5.0, number)". The rule says what happens and how somebody can see it: which input, which reaction.
6. **A risk instead of a measure** needs the project lead: show what could happen, how likely it is and what the measure would cost. Write it as `### SEC-RISK-01 – ...` with "Applies to: planning" and record it with `risk`. Never accept it yourself.
7. **Other subjects:** a measure that changes a view, a function or the technology is an open question in their document, with a recommendation. Rights and roles stand in the requirements.
8. **Licences and dependencies:** name what may not be used and how known holes are noticed.

**Change.** A hole that endangers people goes first: tell the project lead at once, its package gets `Urgent: yes`.

A small site may need two rules. Set Security to `done` and go on.
