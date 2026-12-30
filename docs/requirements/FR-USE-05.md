# FR-USE-05 – Fertig heißt: Andere können damit arbeiten
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Ein Skill darf erst als fertig gelten, wenn mit ihm an einem echten Projekt eine Etappe entstanden ist, deren Pakete alle Kriterien aus [Zweck (FR-SCOPE-01)](FR-SCOPE-01.md) erfüllen, auch für eine spätere Änderung.
## Rationale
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
