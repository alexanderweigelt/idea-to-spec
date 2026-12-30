# FR-FLOW-08 – Planen in Etappen
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Die Skills dürfen immer nur die nächste Etappe planen und die folgende erst beginnen, wenn die laufende fertig ist.
## Rationale
Eine Etappe ist der kleinste Teil, den jemand sinnvoll nutzen kann. Fertig ist sie, wenn alle ihre Pakete abgeschlossen sind, auch die Prüfungen durch Menschen.
Wer alles vorab plante, kam nie zum Bauen. Eine einzelne Änderung braucht keine neue Etappe ([Was eine Änderung mit Paketen macht (FR-SPEC-11)](FR-SPEC-11.md)). Eine Etappe hat etwa 5 Umsetzungspakete, ab 6 offenen folgt ein Hinweis (Startwerte), damit ein Agent noch teilen kann. Eine Etappe ist keine Bündelung von Paketen: Diese werden weiter einzeln nacheinander gelöst und abgenommen.
source: delegated
## Acceptance criteria
### AC-FLOW-16 – Spätere Wünsche nur als Zeile
```gherkin
Given geklärte Ziele und Anforderungen
When der Anforderungs-Skill endet
Then ist die erste Etappe benannt und jeder spätere Wunsch steht nur als eine Zeile mit ID und Titel unter „Later“ in REQUIREMENTS.md.
```
### AC-FLOW-17 – Nur beschreiben, was die Etappe braucht
```gherkin
Given ein beliebiges Fach
When es für eine Etappe arbeitet
Then beschreibt es nur, was diese Etappe braucht.
```
### AC-FLOW-18 – Erst bauen, dann weiterplanen
```gherkin
Given eine Etappe mit offenen Paketen
When jemand die nächste planen will
Then nennt der Skill die offenen Pakete und beginnt sie nicht.
```
### AC-FLOW-19 – Zu viele offene Pakete
```gherkin
Given eine Etappe mit mehr als 8 offenen Umsetzungspaketen
When das Prüfskript läuft
Then meldet es einen Fehler mit Ausweg: zusammenlegen oder in der gemeinsamen Prüfung Umfang nach „Later“ verschieben.
```
## Failure cases in real use
- Entscheidung würde eine spätere Etappe verbauen → [Fachprüfung vor dem Festschreiben (FR-DIALOG-05)](FR-DIALOG-05.md)
