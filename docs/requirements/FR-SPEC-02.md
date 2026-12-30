# FR-SPEC-02 – Wann eine Etappe zum Bauen frei ist
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Eine Etappe darf erst gebaut werden, wenn ihre Befunde gelöst oder akzeptiert sind und die Projektleitung sie freigegeben hat.
## Rationale
Keine ihrer Anforderungen steht dann noch auf „draft“.
Die Freigabe ist eine Zeile je Etappe im README-Abschnitt „Specification“ mit Rolle und Datum. Ein akzeptierter Befund steht mit Grund in der betroffenen Anforderung. Der [Versuch zu einer versteckten Schwierigkeit (FR-WP-04)](FR-WP-04.md) braucht keine Freigabe.
source: user
## Acceptance criteria
### AC-SPEC-03 – Ohne Freigabe keine Pakete
```gherkin
Given ein weder gelöster noch bewusst akzeptierter Befund, eine Anforderung auf „draft“ oder eine fehlende Freigabe in der Etappe
When der Skill für Arbeitspakete startet
Then sagt er, was fehlt, und legt keine Umsetzungspakete an.
```
### AC-SPEC-26 – Freigabe auf einer Seite
```gherkin
Given eine Etappe, die freigegeben werden soll
When der Prüf-Skill um die Freigabe bittet
Then legt er im Gespräch eine Zusammenfassung von höchstens einer Seite mit Zweck, Umfang, Ausschlüssen, Risiken und Annahmen vor, auch bei einer großen Etappe.
```
### AC-SPEC-45 – Ungeprüftes Recht wird bewusst angenommen
```gherkin
Given personenbezogene Daten, fremde Inhalte oder Dienste und keine LEGAL.md
When die Etappe freigegeben werden soll
Then nimmt die Projektleitung dieses Risiko vorher ausdrücklich an, auch bei „entscheide selbst“ für alles.
```
