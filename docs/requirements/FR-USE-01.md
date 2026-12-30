# FR-USE-01 – Fehlende Voraussetzungen werden erkannt
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Jeder Skill muss nennen, welche Dokumente er zwingend braucht, welche er nutzt, falls vorhanden, und welche er erzeugt, und beim Start sagen, was davon fehlt.
## Rationale
source: user
## Acceptance criteria
### AC-USE-01
```gherkin
Given ein übersprungener Schritt
When der nächste Skill startet
Then sagt er, welches Dokument oder welcher Schritt fehlt.
```
## Failure cases in real use
- keine benannt
## References
[FR-FLOW-01](FR-FLOW-01.md), [FR-WP-04](FR-WP-04.md)
