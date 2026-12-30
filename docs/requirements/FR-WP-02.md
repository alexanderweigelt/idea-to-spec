# FR-WP-02 – Inhalt eines Arbeitspakets
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss in einer eigenen kurzen Datei Ziel, Anforderungen, Vorgänger, Status und eine Aufwandseinstufung (klein, mittel, groß) mit einem Satz Begründung nennen und für die Abnahme auf die Kriterien seiner Anforderungen verweisen.
## Rationale
Früher waren Pakete größer als die Spezifikation. Der Status (open, done, dropped) steht nur hier. Dateien liegen in docs/work-packages/, die Übersicht in WORK_PACKAGES.md.
source: user
## Acceptance criteria
### AC-WP-03
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then ist über seine Verweise klar, welche Abnahmekriterien gelten, ohne dass sie kopiert sind.
```
### AC-WP-04
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then hat es eine Aufwandseinstufung klein, mittel oder groß mit einem Satz Begründung.
```
### AC-WP-09
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then enthält es keine Entscheidung, die nicht in der Spezifikation steht.
```
## Failure cases in real use
- Datei wächst zum Protokoll → [AC-SPEC-23](FR-SPEC-09.md#ac-spec-23)
## References
[FR-SPEC-08](FR-SPEC-08.md), [FR-WP-03](FR-WP-03.md)
