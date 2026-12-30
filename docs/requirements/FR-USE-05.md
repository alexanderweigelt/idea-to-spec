# FR-USE-05 – Fertig heißt: Andere können damit arbeiten
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Ein Skill darf erst als fertig gelten, wenn andere an einem echten Projekt mit seinen Ergebnissen ohne Rückfragen gearbeitet haben.
## Rationale
Maßstab sind alle Kriterien des [Zwecks (FR-SCOPE-01)](FR-SCOPE-01.md), auch für eine spätere Änderung.
Eine laufende Funktion allein genügt nicht: In den Proben lief sie, aber kein Paket wurde fertig.
source: delegated
## Acceptance criteria
### AC-USE-08 – Nachweis von anderen
```gherkin
Given ein als fertig bezeichneter Skill
When man nach seiner Erprobung fragt
Then gibt es für jedes dieser Kriterien ein festgehaltenes Ja, und nicht vom Autor des Skills.
```
### AC-USE-09 – Weiterbauen statt neu beginnen
```gherkin
Given ein Mangel am Skill, der während der Erprobung auffällt
When er behoben ist
Then geht das Projekt vom erreichten Stand weiter und beginnt nicht neu.
```
