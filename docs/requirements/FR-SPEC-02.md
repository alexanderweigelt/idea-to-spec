# FR-SPEC-02 – Wann eine Etappe zum Bauen frei ist
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Eine Etappe darf erst gebaut werden, wenn jeder ihrer Befunde nach [FR-SPEC-01](FR-SPEC-01.md) gelöst oder bewusst akzeptiert ist, keine ihrer Anforderungen auf „draft“ steht und die Projektleitung sie freigegeben hat.
## Rationale
Die Freigabe ist eine Zeile je Etappe im README-Abschnitt „Specification“ mit Rolle und Datum. Ein akzeptierter Befund steht mit Grund in der betroffenen Anforderung. Die Probe nach [FR-WP-04](FR-WP-04.md) braucht keine Freigabe.
source: user
## Acceptance criteria
### AC-SPEC-03
```gherkin
Given ein weder gelöster noch bewusst akzeptierter Befund, eine Anforderung auf „draft“ oder eine fehlende Freigabe in der Etappe
When der Skill für Arbeitspakete startet
Then sagt er, was fehlt, und legt keine Umsetzungspakete an.
```
### AC-SPEC-26
```gherkin
Given eine Etappe, die freigegeben werden soll
When der Prüf-Skill um die Freigabe bittet
Then legt er im Gespräch eine Zusammenfassung von höchstens einer Seite mit Zweck, Umfang, Ausschlüssen, Risiken und Annahmen vor.
```
### AC-SPEC-29
```gherkin
Given Wünsche unter „Later“
When man die Freigabe der Etappe prüft
Then verhindern sie diese nicht.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-01](FR-SPEC-01.md), [FR-SPEC-03](FR-SPEC-03.md)
