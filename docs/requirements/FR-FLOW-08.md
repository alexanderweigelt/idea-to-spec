# FR-FLOW-08 – Planen in Etappen
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Die Skills müssen immer nur die nächste Etappe planen, das ist der kleinste Teil, den jemand sinnvoll nutzen kann, und dürfen die folgende erst beginnen, wenn alle Pakete der laufenden abgeschlossen sind, auch die Prüfungen durch Menschen.
## Rationale
Wer alles vorab plante, kam nie zum Bauen. Eine Etappe hat etwa 5 Umsetzungspakete, ab 6 offenen folgt ein Hinweis (Startwerte), damit ein Agent noch teilen kann. Eine Etappe ist keine Bündelung von Paketen: Diese werden weiter einzeln nacheinander gelöst und abgenommen.
source: delegated
## Acceptance criteria
### AC-FLOW-16
```gherkin
Given geklärte Ziele und Anforderungen
When der Anforderungs-Skill endet
Then ist die erste Etappe benannt und jeder spätere Wunsch steht nur als eine Zeile mit ID und Titel unter „Later“ in REQUIREMENTS.md.
```
### AC-FLOW-17
```gherkin
Given ein beliebiges Fach
When es für eine Etappe arbeitet
Then beschreibt es nur, was diese Etappe braucht.
```
### AC-FLOW-18
```gherkin
Given eine Etappe mit offenen Paketen
When jemand die nächste planen will
Then nennt der Skill die offenen Pakete und beginnt sie nicht.
```
### AC-FLOW-19
```gherkin
Given eine Etappe mit mehr als 8 offenen Umsetzungspaketen
When das Prüfskript läuft
Then meldet es einen Fehler mit Ausweg: zusammenlegen oder in der gemeinsamen Prüfung Umfang nach „Later“ verschieben.
```
## Failure cases in real use
- Entscheidung würde eine spätere Etappe verbauen → [FR-DIALOG-05](FR-DIALOG-05.md)
## References
[FR-SPEC-10](FR-SPEC-10.md), [FR-WP-03](FR-WP-03.md), [FR-WP-04](FR-WP-04.md), [FR-WP-06](FR-WP-06.md)
