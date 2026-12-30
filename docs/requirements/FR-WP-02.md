# FR-WP-02 – Inhalt eines Arbeitspakets und Abdeckung
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss in einer eigenen kurzen Datei Ziel, Anforderungen, technisch zwingende Vorgänger, Status und offene Mängel nennen, und jede Anforderung der Etappe muss in mindestens einem Paket stecken.
## Rationale
Früher waren Pakete größer als die Spezifikation. Der Status (open, done, dropped) steht nur hier. Dateien liegen in docs/work-packages/, die erzeugte Übersicht in WORK_PACKAGES.md.
source: user
## Acceptance criteria
### AC-WP-02
```gherkin
Given alle Anforderungen und Pakete einer Etappe
When das Prüfskript läuft
Then meldet es jede Anforderung ohne Paket.
```
### AC-WP-03
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then ist über seine Verweise klar, welche Abnahmekriterien gelten, ohne dass sie kopiert sind.
```
### AC-WP-09
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then enthält es keine Entscheidung, die nicht in der Spezifikation steht.
```
### AC-WP-14
```gherkin
Given ein Paket mit Vorgänger
When man den Vorgänger weglässt
Then lässt sich das Paket technisch nicht beginnen.
```
## Failure cases in real use
- Datei wächst zum Protokoll → [AC-SPEC-23](FR-SPEC-09.md#ac-spec-23)
## References
[FR-SPEC-08](FR-SPEC-08.md), [FR-SPEC-09](FR-SPEC-09.md), [FR-WP-03](FR-WP-03.md)
