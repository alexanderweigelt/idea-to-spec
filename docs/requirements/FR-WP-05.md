# FR-WP-05 – Offene Fragen werden Klärungspakete
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wenn beim Schneiden der Pakete noch eine Frage offen ist, muss sie das Fachdokument verlassen und ein Klärungspaket werden, das abhängige Pakete blockiert.
## Rationale
Untersuchen gehört zum Entwickeln. Kleinkram wird kein Paket, sondern im laufenden Paket entschieden. Ein Messwert erhält einen Startwert in seiner Anforderung und wird im Paket gemessen, das ihn betrifft.
source: user
## Acceptance criteria
### AC-WP-15
```gherkin
Given fertig geschnittene Pakete
When man die Fachdokumente durchsucht
Then steht dort keine offene Frage mehr.
```
### AC-WP-16
```gherkin
Given eine Frage, deren Antwort bestimmt, welche Pakete es gibt
When ihr Klärungspaket angelegt wird
Then gehört das Anlegen der Folgepakete zu seinem Ergebnis.
```
### AC-WP-17
```gherkin
Given eine Frage, die nur ein einzelnes Paket betrifft und weder Umfang noch Richtung ändert
When die Pakete geschnitten werden
Then entsteht kein Klärungspaket.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-01](FR-SPEC-01.md)
