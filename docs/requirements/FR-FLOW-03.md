# FR-FLOW-03 – Dokumentbezüge je Skill
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jeder Skill muss nennen, welche Dokumente er zwingend braucht, welche er nutzt, falls vorhanden, und welche er erzeugt.
## Rationale
source: user
## Acceptance criteria
### AC-FLOW-05
```gherkin
Given ein beliebiger Skill
When man ihn liest
Then nennt er die zwingend benötigten Dokumente, die genutzten, falls vorhanden, und die erzeugten.
```
## Failure cases in real use
- benötigtes Dokument fehlt → [FR-USE-01](FR-USE-01.md)
## References
[FR-USE-01](FR-USE-01.md)
