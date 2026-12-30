---
name: spec-security
description: Check all disciplines of a web project spec for security consequences and define threats, measures and SEC requirements for the current stage. Use after spec-architecture and before spec-review, or when a threat or security rule changes.
---

# Security

Needs: requirements of the current stage, `ARCHITECTURE.md`. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `SECURITY.md`, `SEC` requirements in `docs/requirements/`.

Read `docs/PLANNING_RULES.md` first and follow it throughout. If it is missing, say that `spec-requirements` must set it up, and stop.

## Decide

- Level: OWASP ASVS 5.0 level 1. Level 2 and a threat analysis after STRIDE only with login, personal data or payments. Give the reason in `SECURITY.md`. Look ASVS numbers up.
- Go through what needs protection, who may do what, and every place where data enters from outside or leaves. Think of lost devices, shared computers, wrong configuration and hijacked packages.
- Prefer what platform or framework already offer. A measure must fit the project.

## Write

- `SECURITY.md` from `docs/SECURITY_TEMPLATE.md`. Every threat has an answer: a requirement or an accepted risk with its reason.
- A `SEC` requirement from `docs/REQUIREMENT_TEMPLATE.md`, owner `SECURITY.md`, only for behaviour that can be tested, with the allowed and the denied case. Usually 1 to 4; do not copy the ASVS.
- "Rules for the code" holds only what agents get wrong with this technology, each with a link to its source. No source, no rule.
- A new rule also concerns what is already built: say whether the existing code breaks it, and if so add the package.

## End

Say briefly the biggest danger and how it is handled. Next: `spec-review`.
