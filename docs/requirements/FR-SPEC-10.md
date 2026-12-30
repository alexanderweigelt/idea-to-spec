# FR-SPEC-10 – Textgrenze bremst das Planen, nie das Bauen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Beim Planen dürfen die Fachdokumente zusammen höchstens 8.000 Wörter je begonnener Etappe umfassen, und ab 5.000 folgt ein Hinweis.
## Rationale
Anforderungen und Entscheidungen zählen mit. Beim Bauen sperrt eine Überschreitung kein Paket. Eine knappe Überschreitung hat zweimal die Arbeit blockiert, ohne jede Grenze entstand früher Datenmüll.
Die gescheiterten Anläufe hatten 21.000 bis 118.000 Wörter. In der vierten Probe war nach dem ersten Paket die Grenze erreicht, und die Abnahme kürzte deshalb ihre Mängel. Pakete und AGENTS.md haben eigene Grenzen ([Inhalt eines Arbeitspakets und Abdeckung (FR-WP-02)](FR-WP-02.md), [Agentenregeln bleiben klein (FR-RULES-02)](FR-RULES-02.md)); Erzeugtes und Vorlagen zählen nicht, Dateien in Unterordnern schon. Startwert.
source: delegated
## Acceptance criteria
### AC-SPEC-30 – Zu viel Text wird gemeldet
```gherkin
Given mehr Text als eine der beiden Grenzen
When das Prüfskript läuft
Then nennt es Gesamtzahl, Grenze und die drei größten Dateien
And ist es nur über 8.000 Wörtern ein Fehler und nur, solange die Etappe keine Umsetzungspakete hat.
```
### AC-SPEC-31 – Kürzen statt Grenze anheben
```gherkin
Given eine überschrittene Grenze beim Planen
When der Skill darauf reagiert
Then kürzt er oder verschiebt Umfang nach „Later“ und hebt die Grenze weder an noch empfiehlt er es, auch nicht bei „entscheide selbst“.
```
