# FR-SPEC-10 – Gesamtgrenze für Text
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Alle Dokumente der Spezifikation zusammen, einschließlich Paketen und AGENTS.md, dürfen höchstens 6.000 Wörter je begonnener Etappe umfassen, und höchstens 5.000 für die laufende, solange sie keine Umsetzungspakete hat.
## Rationale
Die gescheiterten Anläufe hatten 21.000 bis 118.000 Wörter. Die Zahlen sind Startwerte. Auch Dateien in Unterordnern zählen mit und erzeugte Übersichten, Vorlagen nicht. Die Reserve von 1.000 Wörtern ist für Pakete und Agentenregeln, die in der ersten Probe keinen Platz mehr fanden.
source: delegated
## Acceptance criteria
### AC-SPEC-30
```gherkin
Given eine Spezifikation in ihrer ersten Etappe mit mehr als 6.000 Wörtern oder ohne Umsetzungspakete mit mehr als 5.000
When das Prüfskript läuft
Then meldet es Gesamtzahl, Anteil der erzeugten Übersichten, Grenze und die drei größten Dateien und endet mit einem Fehler.
```
### AC-SPEC-31
```gherkin
Given eine überschrittene Grenze
When der Skill darauf reagiert
Then kürzt er oder verschiebt Umfang nach „Later“ und hebt die Grenze weder an noch empfiehlt er es, auch nicht bei „entscheide selbst“.
```
## References
[FR-FLOW-08](FR-FLOW-08.md), [FR-SPEC-09](FR-SPEC-09.md)
