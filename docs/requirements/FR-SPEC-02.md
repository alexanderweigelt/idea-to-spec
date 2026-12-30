# FR-SPEC-02 – Wann die Spezifikation fertig ist
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Spezifikation darf erst als fertig gelten, wenn jeder Befund nach [FR-SPEC-01](FR-SPEC-01.md) gelöst oder bewusst akzeptiert ist, keine Anforderung auf „draft“ steht und die Projektleitung sie freigegeben hat.
## Rationale
Grundlage der Freigabe ist eine Zusammenfassung; über 100 Anforderungen kann niemand einzeln prüfen (delegated). Die Freigabe ist eine Zeile im README-Abschnitt „Specification“ mit Rolle und Datum. Ein akzeptierter Befund steht mit Grund in der betroffenen Anforderung.
source: user
## Acceptance criteria
### AC-SPEC-03
```gherkin
Given ein Befund, der weder gelöst noch bewusst akzeptiert ist
When man den Stand prüft
Then gilt die Spezifikation nicht als fertig.
```
### AC-SPEC-04
```gherkin
Given eine Anforderung auf „draft“
When man den Stand prüft
Then gilt die Spezifikation nicht als fertig.
```
### AC-SPEC-05
```gherkin
Given keine Freigabe durch einen Menschen
When man den Stand prüft
Then gilt die Spezifikation nicht als fertig, und der Skill für Arbeitspakete sagt das.
```
### AC-SPEC-26
```gherkin
Given eine Spezifikation, die freigegeben werden soll
When der Prüf-Skill um die Freigabe bittet
Then legt er im Gespräch eine Zusammenfassung von höchstens einer Seite mit Zweck, Umfang, Ausschlüssen, Risiken und Annahmen vor.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-01](FR-SPEC-01.md), [FR-SPEC-03](FR-SPEC-03.md)
