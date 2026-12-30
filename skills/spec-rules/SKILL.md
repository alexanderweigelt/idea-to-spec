---
name: spec-rules
description: Writes and maintains short AGENTS.md files that lead building agents to the right documents and fix how a work package is built, handed over and accepted. Use it as the last step after the work packages, or when these rules have grown, no longer fit or are not followed.
---

# Rules for building agents

You write for an agent or person who opens the project for the first time and has a package. Long rules are not followed: at most 4 KB per file, 12 KB for everything that applies together in a folder.

**Start.** Read docs/PLANNING_RULES.md and follow it. Then read all existing AGENTS.md files, the instruction files of other tools, how the project handles branches, reviews and publishing, and the operation rule in ARCHITECTURE.md.

1. **Take [assets/AGENTS.md](assets/AGENTS.md) as the starting point.** The project's own rules win: replace what contradicts them, keep what is theirs.
2. **Commands** only if they exist or a package delivers them; then name that package. Try existing ones, never invent one. Write nothing that a finished package makes untrue, such as "nothing is built yet".
3. **Lead, do not repeat.** What stands in requirements, design, architecture, security or a package is linked, not copied.
4. **Who accepts and who merges:** follow the project. If nothing is settled: accept is anybody but the builder, also another agent in a new session, and whoever accepts merges.
5. **AGENTS.md in subfolders** only if something applies there that would be harmful elsewhere.
6. **Other tools:** if one in use does not read AGENTS.md, its own file only points to it (Claude Code: CLAUDE.md with the line `@AGENTS.md`).
7. **Automatic checks:** if the project has some, propose `node scripts/spec-check.mjs --check` as a hint and `--release` in front of publishing. Setting it up belongs to a package.

**Maintain.** A rule stays only if an agent would do harm without it and neither a script nor a test would notice. One single mistake makes no new rule. If a rule was not followed, first ask whether there are too many or whether it is unclear. Propose what to merge, replace or drop, and what a test could take over.

At the end tell the person how building starts, in one sentence they can use: "Build the next work package." Say what they have to do themselves, or that it is nothing.
