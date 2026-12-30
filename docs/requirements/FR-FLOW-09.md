# FR-FLOW-09 – Der Aufwand wächst mit dem Vorhaben
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Der Weg zu den Paketen muss für ein kleines Vorhaben spürbar kürzer sein als für ein großes, und keine feste Zahl darf eines von beiden behindern.
## Rationale
Eine feste Höchstzahl an Fragen passte weder zu einer kleinen Seite noch zu einem Kundenportal mit mehreren Teams über Jahre. Eine Grenze, die sperrt, braucht einen Grund, der bei jeder Größe gilt: Sie betrifft ein einzelnes Dokument, das ein Mensch oder Agent auf einmal liest, nie eine Anzahl im Projekt. Klein heißt: eine einzige Sache zum Ausprobieren, ohne Anmeldung, personenbezogene Daten und Zahlungen (delegated).
source: user, delegated
## Acceptance criteria
### AC-FLOW-21 – Kleines Vorhaben
```gherkin
Given eine kleine Etappe
When sie die Fächer durchläuft
Then schreibt jedes nur, was sie braucht, auch wenn das ein einziger Abschnitt ist
And genügt bei der Lesung vor der Freigabe ein Unbeteiligter für beide Blickwinkel.
```
### AC-FLOW-22 – Großes Vorhaben
```gherkin
Given eine Etappe mit vielen Anforderungen, Paketen oder Teams
When das Prüfskript läuft
Then sperrt keine Anzahl von Fragen, Wörtern, Anforderungen oder Paketen.
```
### AC-FLOW-23 – Feste Grenze begründet
```gherkin
Given eine Zahl, deren Überschreitung ein Fehler ist
When man sie an einer kleinen Seite und einem großen Portal durchdenkt
Then gilt ihr Grund für beide.
```
