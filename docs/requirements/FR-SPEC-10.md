# FR-SPEC-10 – Textgrenze bremst das Planen, nie das Bauen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Fachdokumente, Anforderungen und Entscheidungen dürfen beim Planen zusammen höchstens 5.000 Wörter je begonnener Etappe umfassen, und eine Überschreitung beim Bauen darf kein Paket sperren, sondern geht von der nächsten Etappe ab.
## Rationale
Die gescheiterten Anläufe hatten 21.000 bis 118.000 Wörter. In der vierten Probe war nach dem ersten Paket die Grenze erreicht, und die Abnahme kürzte deshalb ihre Mängel. Pakete und AGENTS.md haben eigene Grenzen ([Inhalt eines Arbeitspakets und Abdeckung (FR-WP-02)](FR-WP-02.md), [Agentenregeln bleiben klein (FR-RULES-02)](FR-RULES-02.md)); Erzeugtes und Vorlagen zählen nicht, Dateien in Unterordnern schon. Startwert.
source: delegated
## Acceptance criteria
### AC-SPEC-30 – Zu viel Text wird gemeldet
```gherkin
Given mehr Text als erlaubt
When das Prüfskript läuft
Then nennt es Gesamtzahl, Grenze und die drei größten Dateien, als Fehler, solange die Etappe keine Umsetzungspakete hat, und sonst als Hinweis.
```
### AC-SPEC-31 – Kürzen statt Grenze anheben
```gherkin
Given eine überschrittene Grenze beim Planen
When der Skill darauf reagiert
Then kürzt er oder verschiebt Umfang nach „Later“ und hebt die Grenze weder an noch empfiehlt er es, auch nicht bei „entscheide selbst“.
```
