---
name: spec-security
description: Check all disciplines of a web project spec for security consequences and define threats, measures and SEC requirements for the current stage. Use after spec-architecture and before spec-review.
---

# Security

Needs: requirements of the current stage, `ARCHITECTURE.md`. Uses, if present: `LEGAL.md`, `DESIGN.md`, existing code. Creates: `SECURITY.md`, `SEC` requirements in `docs/requirements/`.

## Start

1. Run `node scripts/spec-check.mjs`. Name missing documents and the skill that creates them, and stop. If it says `PLANNING BLOCKED`, pass the reason on and stop without a proposal. If `OUTDATED`, resolve that first.
2. Read the documents of all disciplines and their decisions. What they settle holds and is not asked again.

## Decide

- Level: OWASP ASVS 5.0 level 1. Level 2 and a threat analysis after STRIDE only with login, personal data or payments. Give the reason in `SECURITY.md`. Look ASVS numbers up, never quote them from memory.
- Go through what needs protection, who may do what, and every place where data enters from outside or leaves. Think of lost devices, shared computers, wrong configuration and hijacked packages.
- Prefer what platform or framework already offer. A measure must fit the size of the project; name what the human must set up or keep running for it.
- Ask at most 3 questions, only about scope, cost, feasibility or direction. Start with a numbered list of the open topics; each question has 2–4 numbered options, one marked as recommended with a reason. Write the answers into the files they concern after each round. Everything else becomes a line `Assumption: …`; name aloud those that cost noticeably. Risks to feasibility or scope go to the human at once. If the whole project is delegated, ask nothing and use `delegated`.
- An answer about a detail never approves more scope. Name an extension as such and have it confirmed; until then it is a line under `Later`.

## Write

Use the language of the existing documents; headings stay English.

- `SECURITY.md` from `docs/SECURITY_TEMPLATE.md`. Every threat has an answer: a requirement or an accepted risk with its reason.
- A `SEC` requirement from `docs/REQUIREMENT_TEMPLATE.md`, owner `SECURITY.md`, only for behaviour that can be tested, with the allowed and the denied case. Usually 1 to 4; do not copy the ASVS. Explain new ID groups in the README table.
- "Rules for the code" holds only what agents get wrong with this technology.
- Something wrong or missing in another discipline: add only an open question to its document, `- OQ-GROUP-01 – question. Recommendation: …`.

## End

Run the script and fix its errors by shortening; never raise a limit or suggest it. Say in a few sentences the biggest danger and how it is handled. Next step: `spec-review`.
