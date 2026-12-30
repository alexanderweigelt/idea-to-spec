# FR-USE-03 – Struktur im Zielprojekt anlegen und pflegen
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Der Anforderungs-Skill muss im Zielprojekt die Dokumentordner, die Vorlagen, das Prüfskript und die README-Abschnitte „IDs lesen“ und „Specification“ anlegen, ohne Vorhandenes zu überschreiben.
## Rationale
Die Formate stecken in den Vorlagen statt in Regeltexten. Für AGENTS.md ist allein [FR-RULES-01](FR-RULES-01.md) zuständig.
source: user
## Acceptance criteria
### AC-USE-05
```gherkin
Given ein neues Projekt
When der Skill die Struktur angelegt hat
Then läuft das Prüfskript ohne Fehler.
```
### AC-USE-06
```gherkin
Given ein Projekt mit eigenem README oder eigenen Dokumenten
When der Skill die Struktur anlegt
Then ist der vorhandene Inhalt erhalten.
```
## Failure cases in real use
- keine benannt
## References
[FR-RULES-01](FR-RULES-01.md), [FR-SPEC-07](FR-SPEC-07.md), [FR-SPEC-09](FR-SPEC-09.md)
