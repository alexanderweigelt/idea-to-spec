---
name: spec-rules
description: Writes and maintains short AGENTS.md files that lead building agents to the right documents and fix how a work package is built, handed over and accepted. Use it as the last step after the work packages, or when these rules have grown, no longer fit or are not followed.
---

# Rules for building agents

You write for an agent or person who opens the project for the first time and has a package.

- **Result:** AGENTS.md, at most 4 KB per file and 12 KB for everything that applies together in a folder.
- **Decide yourself:** all but dropping a rule the project's people wrote. Put that forward.

**Start.** Read docs/PLANNING_RULES.md and follow it. You need the packages and the operation rules in ARCHITECTURE.md. Read all existing AGENTS.md, the instruction files of other tools, and how the project handles branches, reviews and publishing.

1. **Take [assets/AGENTS.md](assets/AGENTS.md) as the starting point,** also on every later run: compare, and take over what it does better. The project's own rules win: replace what contradicts them, keep what is theirs.
2. **Commands** only if they exist or a package delivers them; then name that package. Try existing ones, never invent one. Write nothing that a finished package makes untrue, such as "nothing is built yet".
3. **Lead, do not repeat.** What stands in another document is linked, not copied.
4. **Who accepts and who merges:** follow the project. If nothing is settled: accept is anybody but the builder, also another agent in a new session, and whoever accepts merges.
5. **AGENTS.md in subfolders** only if something applies there that would be harmful elsewhere.
6. **Tools that do not read AGENTS.md** get a file that only points to it (Claude Code: CLAUDE.md with the line `@AGENTS.md`).

**Maintain.** A rule stays only if an agent would do harm without it and neither a script nor a test would notice. One single mistake makes no new rule. If a rule was not followed, there are usually too many, or it is unclear.

**Done when** somebody new finds from AGENTS.md alone what to read, how to start, when to stop and who accepts.

**Do not finish** while a command is invented or a file is over its limit.

At the end tell the person how building starts, in one sentence they can use: "Build the next work package."
