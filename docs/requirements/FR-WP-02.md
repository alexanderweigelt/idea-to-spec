# FR-WP-02 – Inhalt eines Arbeitspakets und Abdeckung
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss in einer eigenen kurzen Datei Ziel, versprochene Abnahmekriterien, technisch zwingende Vorgänger, Stand und offene Mängel nennen und zu allem führen, was man dafür lesen muss, und jedes Kriterium der Etappe muss in einem Paket stecken.
## Rationale
Früher waren Pakete größer als die Spezifikation, deshalb höchstens 250 Wörter ohne Erzeugtes und Mängel (Startwert). Kriterien statt ganzer Anforderungen, weil ein Paket sonst an einem hängt, das erst ein späteres erfüllbar macht (delegated); eine Anforderungs-ID steht für alle ihre Kriterien. Dateien liegen in docs/work-packages/, die erzeugte Übersicht in WORK_PACKAGES.md.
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
Then führt ein vom Prüfskript erzeugter Abschnitt per Link mit Titel zu jedem versprochenen Kriterium, und das Paket verlinkt die dafür geltenden Teile von Design, Architektur und Sicherheit, ohne Inhalte zu kopieren.
```
### AC-WP-29
```gherkin
Given ein Kriterium, das mehrere Funktionen braucht
When die Pakete geschnitten sind
Then steht es in dem Paket, nach dem es erstmals erfüllbar ist, auch wenn es einen Randfall beschreibt.
```
### AC-WP-35
```gherkin
Given eine verlinkte Vorgabe, die teils erst mit einem späteren Paket gilt
When man das Paket liest
Then sagt es, welcher Teil noch nicht gilt und welches Paket ihn liefert.
```
### AC-WP-09
```gherkin
Given eine Entscheidung, die beim Schneiden fehlt
When der Skill für Arbeitspakete sie bemerkt
Then verweist er an die gemeinsame Prüfung und trifft sie nicht im Paket.
```
## References
[FR-SPEC-08](FR-SPEC-08.md), [FR-SPEC-09](FR-SPEC-09.md), [FR-WP-03](FR-WP-03.md)
