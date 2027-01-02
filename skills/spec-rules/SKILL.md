---
name: spec-rules
description: Writes and maintains short AGENTS.md files that lead building agents to the right documents and fix how a work package is built, handed over and accepted. Use it as the last step after the work packages, or when these rules have grown, no longer fit or are not followed.
---

# Rules for building agents

- **Result:** AGENTS.md, at most 4,096 bytes per file and 12 KB for everything that applies together in a folder.
- **Decide yourself:** all but dropping a rule the project's people wrote. Put that forward.

**Start.** Read docs/PLANNING_RULES.md and follow it. Instead of `read` you need docs/packages/README.md and the operation rules in ARCHITECTURE.md. Read all existing AGENTS.md, other tools' instruction files, and how the project handles branches, reviews and publishing.

1. **Take [assets/AGENTS.md](assets/AGENTS.md) as the starting point,** also on every later run: take over what it does better. The project's own rules win: replace what contradicts them, keep what is theirs.
2. **Commands** only if they exist or a package delivers them; then name that package. Try them, except what publishes, restores or touches real data. Nothing that a finished package makes untrue.
3. **Who accepts and who merges:** follow the project. If nothing is settled: accept is anybody but the builder, also another agent in a new session, and whoever accepts merges.
4. **AGENTS.md in subfolders** only if something applies there that would be harmful elsewhere.
5. **Tools that do not read AGENTS.md** get a file that points to it (Claude Code: CLAUDE.md with the line `@AGENTS.md`). Rules already there stay, there or moved to AGENTS.md.

**Maintain.** A rule stays only if an agent would do harm without it that no script or test notices. One mistake makes no rule.

**Done when** somebody new finds from AGENTS.md alone what to read, how to start, when to stop and who accepts.

**Do not finish** while a command is invented.

At the end give the person the sentence that starts building: "Build the next work package."
