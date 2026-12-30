# FR-WP-03 – Ein Paket ist eine Funktion zum Ausprobieren
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Umsetzungspaket muss genau eine Funktion umfassen, die ein Mensch danach ausprobieren kann, mit allem, was sie braucht, einschließlich ihrer Tests.
## Rationale
Ersetzt die Teilung ab 5 Kriterien, 1 Systemteil, Aufwand „groß“ oder einem „und“ im Ziel; sie erzeugte Pakete von rund 35 Zeilen Code.
source: delegated
## Acceptance criteria
### AC-WP-10
```gherkin
Given ein beliebiges Umsetzungspaket
When man sein Ziel liest
Then nennt es etwas, das ein Mensch danach ausprobieren kann.
```
### AC-WP-11
```gherkin
Given zwei Pakete, die sich nur zusammen ausprobieren lassen
When die Pakete fertig geschnitten sind
Then sind sie zu einem zusammengelegt.
```
### AC-WP-12
```gherkin
Given ein Paket mit zwei Funktionen, die einzeln nützlich sind
When die Pakete fertig geschnitten sind
Then ist es geteilt.
```
## Failure cases in real use
- Paket nur für eine Schicht, Einstellung oder Messung → [AC-WP-11](#ac-wp-11)
## References
[FR-WP-02](FR-WP-02.md)
