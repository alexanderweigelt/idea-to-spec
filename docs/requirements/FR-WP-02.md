# FR-WP-02 – Inhalt eines Arbeitspakets und Abdeckung
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Arbeitspaket muss wie ein Ticket eindeutig, erschöpfend und für sich verständlich sein.
## Rationale
Es nennt Ziel, versprochene Abnahmekriterien, geltende Vorgaben, Vorgänger, Stand und offene Mängel. Vorgänger ist, was zum Anfangen oder zum Abnehmen fehlen würde. Jedes Kriterium der Etappe steckt in einem Paket.
Ein Umsetzungspaket hat höchstens 250 Wörter ohne Erzeugtes und Mängel (Startwert); bei Prüfungen durch Menschen gibt es keine Grenze, weil sie mit der Etappe wachsen. Der Wortlaut steht im Paket, damit niemand ihn in mehreren Dateien suchen muss; nach dem Abschluss bleibt er, wie er abgenommen wurde. Kriterien statt ganzer Anforderungen, weil ein Paket sonst an einem hängt, das erst ein späteres erfüllbar macht; eine Anforderungs-ID steht für alle ihre Kriterien. Die Nummer gilt über alle Gruppen und ist die Reihenfolge, Riskantes zuerst. Dateien liegen in docs/work-packages/, die erzeugte Übersicht in WORK_PACKAGES.md.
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
When man es liest
Then steht dort der volle Wortlaut jedes versprochenen Kriteriums und jeder gewählten [Vorgabe (FR-SPEC-13)](FR-SPEC-13.md)
And hat das Prüfskript ihn aus den Quellen eingesetzt, nicht der Skill abgeschrieben.
```
### AC-WP-43 – Zuerst, was zu tun ist
```gherkin
Given ein beliebiges Arbeitspaket
When man es von oben liest
Then kommen Ziel, was noch nicht gilt, offene Mängel und Kriterien
And stehen die Vorgaben zum Nachschlagen am Ende.
```
### AC-WP-44 – Vorgabe gilt sofort
```gherkin
Given eine gewählte Vorgabe, zu der ein Kriterium erst in einem späteren Paket steht
When jemand das Paket abnimmt
Then prüft er sie an allem, was dieses Paket baut, außer das Paket nennt sie unter „Not yet“
And sagt das Paket das selbst.
```
### AC-WP-29 – Kriterium im richtigen Paket
```gherkin
Given ein Kriterium, das mehrere Funktionen braucht
When die Pakete geschnitten sind
Then steht es in dem Paket, nach dem es erstmals erfüllbar ist, auch wenn es einen Randfall beschreibt.
```
### AC-WP-35 – Was noch nicht gilt
```gherkin
Given ein Paket, das eine Anforderung nur teilweise erfüllt
When man es liest
Then sagt es das vor dem Anforderungssatz und nennt, was fehlt und welches Paket es liefert.
```
### AC-WP-09 – Fehlendes beim Schneiden
```gherkin
Given etwas, das beim Schneiden nicht entschieden ist
When der Skill für Arbeitspakete es bemerkt
Then gilt der [Weg für später Bemerktes (FR-SPEC-01)](FR-SPEC-01.md) und nichts davon steht nur im Paket.
```
### AC-WP-40 – Ziel und Kriterien passen zusammen
```gherkin
Given das Ziel eines Umsetzungspakets
When man jedes darin beschriebene Verhalten durchgeht
Then prüft es ein Kriterium dieses Pakets.
```
### AC-WP-41 – Bereit heißt auch abnehmbar
```gherkin
Given ein Paket, das das Prüfskript als bereit zeigt
When jemand es ohne die übrigen offenen Pakete baut
Then lässt sich jedes seiner Kriterien prüfen.
```
