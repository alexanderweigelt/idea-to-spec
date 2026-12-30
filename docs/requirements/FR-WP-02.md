# FR-WP-02 – Inhalt eines Arbeitspakets und Abdeckung
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss in einer eigenen kurzen Datei Ziel, versprochene Abnahmekriterien, technisch zwingende Vorgänger, Status und offene Mängel nennen, und jedes Kriterium der Etappe muss in einem Paket stecken.
## Rationale
Früher waren Pakete größer als die Spezifikation. Kriterien statt ganzer Anforderungen, weil ein Paket sonst an einem hängt, das erst ein späteres erfüllbar macht (delegated); eine Anforderungs-ID steht für alle ihre Kriterien. Der Status (open, done, dropped) steht nur hier. Dateien liegen in docs/work-packages/, die erzeugte Übersicht in WORK_PACKAGES.md.
source: user
## Acceptance criteria
### AC-WP-02
```gherkin
Given alle Anforderungen und Pakete einer Etappe
When das Prüfskript läuft
Then meldet es jedes Kriterium ohne Paket.
```
### AC-WP-03
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then nennt es die geltenden Kriterien nur mit ID.
```
### AC-WP-29
```gherkin
Given ein Kriterium, das mehrere Funktionen braucht
When die Pakete geschnitten sind
Then steht es in dem Paket, nach dem es erstmals erfüllbar ist.
```
### AC-WP-09
```gherkin
Given eine Entscheidung, die beim Schneiden fehlt
When der Skill für Arbeitspakete sie bemerkt
Then verweist er an die gemeinsame Prüfung und trifft sie nicht im Paket.
```
### AC-WP-14
```gherkin
Given ein Paket mit Vorgänger
When man den Vorgänger weglässt
Then lässt sich das Paket technisch nicht beginnen.
```
## References
[FR-SPEC-08](FR-SPEC-08.md), [FR-SPEC-09](FR-SPEC-09.md), [FR-WP-03](FR-WP-03.md)
