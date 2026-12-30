# FR-WP-02 – Inhalt eines Arbeitspakets und Abdeckung
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss wie ein Ticket eindeutig und erschöpfend sein, dazu in einer eigenen kurzen Datei Ziel, versprochene Abnahmekriterien, technisch zwingende Vorgänger, Stand und offene Mängel nennen und zu allem führen, was man dafür lesen muss, und jedes Kriterium der Etappe muss in einem Paket stecken.
## Rationale
Höchstens 250 Wörter ohne Erzeugtes und Mängel (Startwert). Der Wortlaut steht im Paket, damit niemand ihn in mehreren Dateien suchen muss; nach dem Abschluss bleibt er, wie er abgenommen wurde. Kriterien statt ganzer Anforderungen, weil ein Paket sonst an einem hängt, das erst ein späteres erfüllbar macht; eine Anforderungs-ID steht für alle ihre Kriterien. Dateien liegen in docs/work-packages/, die erzeugte Übersicht in WORK_PACKAGES.md.
Ein Entwickler nimmt sich eines, ein Agent arbeitet eines nach dem anderen ab.
source: user
## Acceptance criteria
### AC-WP-02 – Kein Kriterium ohne Paket
```gherkin
Given alle Anforderungen und Pakete einer Etappe
When das Prüfskript läuft
Then meldet es jedes Kriterium ohne Paket.
```
### AC-WP-03 – Alles Nötige steht im Paket
```gherkin
Given ein beliebiges Arbeitspaket
When man es prüft
Then enthält es, vom Prüfskript aus der Anforderung erzeugt, Satz und vollständigen Wortlaut jedes versprochenen Kriteriums, und nennt in einem Satz mit Link, was aus Design, Architektur und Sicherheit dafür gilt.
```
### AC-WP-29 – Kriterium im richtigen Paket
```gherkin
Given ein Kriterium, das mehrere Funktionen braucht
When die Pakete geschnitten sind
Then steht es in dem Paket, nach dem es erstmals erfüllbar ist, auch wenn es einen Randfall beschreibt.
```
### AC-WP-35 – Was noch nicht gilt
```gherkin
Given eine verlinkte Vorgabe, die teils erst mit einem späteren Paket gilt
When man das Paket liest
Then sagt es, welcher Teil noch nicht gilt und welches Paket ihn liefert.
```
### AC-WP-09 – Fehlende Entscheidung nicht erfinden
```gherkin
Given eine Entscheidung, die beim Schneiden fehlt
When der Skill für Arbeitspakete sie bemerkt
Then verweist er an die gemeinsame Prüfung und trifft sie nicht im Paket.
```
