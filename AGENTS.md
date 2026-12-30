# AGENTS.md

Instructions for anyone – human or AI agent – working on this repository.

## Orientation

| Task | Read |
|---|---|
| Decide whether a change is right | [REQUIREMENTS.md](REQUIREMENTS.md) – the single benchmark of this project |
| Look up or write one requirement | `docs/requirements/<ID>.md`, [template](docs/REQUIREMENT_TEMPLATE.md) |
| Change a skill, its templates or the check script | `skills/spec-*/`, then `node --test tests/test_skills.mjs` |
| Look at the old prompts, superseded and kept for reference | [lib/](lib/README.md) |
| Test the old prompts (static check, scenario runs with cost limit) | [skills/test-prompts/SKILL.md](skills/test-prompts/SKILL.md) |

Open points are recorded as OQ in REQUIREMENTS.md, never in this file.

## Rules for collaboration

1. REQUIREMENTS.md is the benchmark and the blueprint; the skills are derived from it. Change the requirement first, then the skill. lib/ is no longer maintained. Measure every change against REQUIREMENTS.md, not against the previous version.
2. Check first, then implement. If a request harms the goal, state your concern in one sentence and ask. The human decides.
3. Cause, not patch. When there is a problem, name the cause first. Rework the affected part instead of appending something.
4. No growth without reason. Before every addition, check whether something can be replaced or removed instead.
5. Complete passes, not micro-steps. Collect change requests and apply them in one pass, followed by a full check against REQUIREMENTS.md.
6. Restart signal. If a part has been patched twice, propose rebuilding it.
7. Do not tailor to the test project. Rules must apply in general; examples are symptoms, not the benchmark.

## Way of working

- Signal word "Zwischenfrage: …": add the point to the list in one sentence and keep working. No discussion and no implementation until the current work block is finished.
- One chat per work block. At the end, a compact handover (benchmark, rules, status, open interjections, next steps). In an incognito chat, everything needed must be in the handover.
- Questions of principle about the way of working belong in a separate chat.
- Test phase: after the project, the human decides which rules move into their global working rules.

## House rule

- Never record the name of the person who made a decision – not in this repository and not in anything produced with the skills. Record the source as a role: user, given, standard or delegated.
