# FR-FLOW-10 – Was jedes Fach mindestens bedenkt
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jedes Fach muss Bestehendes behalten, die einfachste passende Lösung wählen und den echten Gebrauch durchdenken.
## Rationale
Diese Arbeitsweise stand bisher nur in den Skills, ohne Anforderung.
source: delegated
## Acceptance criteria
### AC-FLOW-24 – Bestehendes und Einfaches zuerst
```gherkin
Given ein vorhandenes Design, eine vorhandene Technik oder ein neues Projekt
When ein Fach entscheidet
Then behält es das Vorhandene oder nimmt die wenigsten, gut gepflegten Teile, die diese Etappe tragen.
```
### AC-FLOW-25 – Aktuelle Quellen
```gherkin
Given eine Version, ein Preis, eine Lizenz oder eine Grenze einer Plattform
When ein Fach sie festhält
Then stammt sie aus einer aktuellen Quelle und nicht aus dem Gedächtnis.
```
### AC-FLOW-26 – Design aus Sicht der Person
```gherkin
Given ein Ablauf der Etappe
When das Design fertig ist
Then steht fest, was die Person zuerst sieht, woran sie Erfolg erkennt, was leer und bei einem Fehler erscheint und wie sie etwas rückgängig macht.
```
### AC-FLOW-27 – Betrieb und spätere Änderung
```gherkin
Given eine fertige Architektur
When man sie liest
Then steht dort, wie man lokal startet, veröffentlicht und zurückkehrt, womit die Kriterien als Tests laufen und was spätere Wünsche schwer ändern könnten.
```
### AC-FLOW-28 – Jede Bedrohung hat eine Antwort
```gherkin
Given eine Bedrohung in SECURITY.md
When man sie liest
Then steht dort eine Anforderung mit erlaubtem und verbotenem Fall oder ein mit Grund angenommenes Risiko.
```
