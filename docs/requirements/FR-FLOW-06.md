# FR-FLOW-06 – Eigener Skill je Fach
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jedes Fach muss einen eigenen Skill haben, der anhand der vorhandenen Dateien arbeitet und Inhalte nur in seinen eigenen Dokumenten festlegt.
## Rationale
So kann jede Abteilung ihr Fach selbst betreuen. In kleinen Projekten übernimmt eine Person mehrere Rollen.

| Rolle | Dokument | Zuständig für |
|---|---|---|
| Projektleitung | REQUIREMENTS.md | Verhalten, auch Rollen und Rechte |
| Recht | LEGAL.md | rechtliche Anforderungen (FR-LEGAL) |
| UI/UX | DESIGN.md | Gestaltung, Barrierefreiheit (DES) |
| Softwarearchitekt | ARCHITECTURE.md | Aufbau, Technik, Betrieb (ADR) |
| Sicherheit | SECURITY.md | Bedrohungen, Maßnahmen (SEC); prüft alle Fächer auf Sicherheitsfolgen |

source: user
## Acceptance criteria
### AC-FLOW-12
```gherkin
Given ein Skill, dem etwas in einem fremden Fach auffällt
When er es festhält
Then trägt er dort nur eine offene Frage mit Empfehlung ein; Fehler des Prüfskripts in fremden Dokumenten behebt die gemeinsame Prüfung.
```
### AC-FLOW-13
```gherkin
Given eine Vorgabe
When man ihren Ort sucht
Then steht sie in genau einem zuständigen Dokument.
```
## Failure cases in real use
- offene Fragen in fremden Fächern lösen Folgerunden aus → [FR-SPEC-01](FR-SPEC-01.md)
## References
[FR-FLOW-01](FR-FLOW-01.md), [FR-SPEC-01](FR-SPEC-01.md)
