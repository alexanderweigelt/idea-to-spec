---
status: {{open | review | done | dropped}}
round: {{number of the current round of building and acceptance; leave the line out until somebody begins}}
stuck: {{only if the plan does not hold: what was tried and why it fails; else leave the line out}}
urgent: {{only if it removes a danger: which one; else leave the line out}}
kind: {{build | clarify | trial}}
stage: {{1}}
needs: [{{WP-GROUP-NN, without which this one cannot be started or not every criterion be checked}}]
covers: [{{AC-GROUP-NN, or FR-GROUP-NN for all its criteria; for rebuilding also the changed rule}}]
applies: [{{rules this package needs: DESIGN.md#title, ARCHITECTURE.md#title, SECURITY.md#title, ADR-GROUP-NN}}]
human: [{{only if no agent can check it: the role; else leave the line out}}]
---
# {{WP-GROUP-NN}} – {{what a person can do afterwards; for clarify and trial: the question}}
## Goal
{{what a person tries out and sees; for clarify: why the answer matters; with a human: first line what they do, second what an agent prepares}}
## Not yet
- {{what a chosen rule demands but another package brings, and what is there until then}} ([{{title}} ({{WP-GROUP-NN}})]({{link}}))
## Open defects
- {{found in acceptance: what is violated, in words, and the steps to see it; delete it when fixed, leave the section out if empty}}
## Passed when
{{clarify and trial only: the real conditions as cases, what counts as success, who checks; per human check: "- AC-GROUP-NN – <success>"}}
## Result
{{clarify and trial only, when done: what came out, beginning with "Passed: ", for a trial also "Failed: "; per check a human leaves out: "- Risk accepted (user): AC-GROUP-NN – <reason>"}}
