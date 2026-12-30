# FR-SPEC-08 – Nur der geltende Stand
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Dokumente müssen nur enthalten, was gerade gilt, und jede Aussage und jeder Testfall wird nur an einer Stelle gepflegt.
## Rationale
87 % einer REQUIREMENTS.md bestanden aus Fragenverlauf. Die Geschichte liefert die Versionsverwaltung. Eine ersetzte Architekturentscheidung bleibt nach MADR als „superseded“ stehen.
source: user
## Acceptance criteria
### AC-SPEC-18 – Beantwortete Fragen verschwinden
```gherkin
Given eine beantwortete Frage oder bestätigte Annahme
When man die Dokumente durchsucht
Then steht die Antwort mit Quelle in der zuständigen Anforderung oder Entscheidung, und der Frageneintrag ist gelöscht.
```
### AC-SPEC-24 – Keine Protokolle
```gherkin
Given alle Dokumente der Spezifikation
When man sie durchsucht
Then enthalten sie keine Testprotokolle, Review-Verläufe oder Commit-Hashes.
```
