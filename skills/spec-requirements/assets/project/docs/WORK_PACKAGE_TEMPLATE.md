---
status: {{open | review | done | dropped}}
round: {{number of the current round of building and acceptance; leave the line out until somebody begins}}
urgent: {{only if it removes a danger: which one; else leave the line out}}
kind: {{build | clarify | trial}}
stage: {{1}}
needs: [{{WP-GROUP-NN, only what is technically impossible to start without}}]
covers: [{{AC-GROUP-NN, or FR-GROUP-NN for all its criteria}}]
human: [{{only if no agent can check it: the role; else leave the line out}}]
---
# {{WP-GROUP-NN}} – {{what a person can do afterwards; for clarify and trial: the question}}
## Goal
{{what a person tries out and sees; for clarify: why the answer matters; with a human: first line what they do, second what an agent prepares}}
## What applies
- {{one sentence each on what design, architecture or security demand here, with the values}} ([{{where it is settled}}]({{link}}))
- Not yet: {{what a linked document demands but another package brings}} ([{{title}} ({{WP-GROUP-NN}})]({{link}}))
## Open defects
- {{found in acceptance: what is violated, in words, and the steps to see it; delete it when fixed, leave the section out if empty}}
## Passed when
{{clarify and trial only: the real conditions as cases, what counts as success, who checks; per human check: "- AC-GROUP-NN – <success>"}}
## Result
{{clarify and trial only, when done: what came out, beginning with "Passed: ", for a trial also "Failed: "; per check a human leaves out: "- Risk accepted (user): AC-GROUP-NN – <reason>"}}
