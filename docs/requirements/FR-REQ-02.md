# FR-REQ-02 – IDs, sprechend und stabil
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Anforderungen, Abnahmekriterien, Entscheidungen, offene Fragen und Pakete müssen eine ID der Form Art-Gruppe-Nummer haben (z. B. SEC-AUTH-01), die nie geändert oder neu vergeben wird.
## Rationale
Arten sind FR, SEC, DES (Anforderungen), AC, ADR, OQ und WP. Erläuternde Sätze brauchen keine ID. Dateinamen sind die reine ID. Anforderungen und Abnahmekriterien tragen dazu einen sprechenden Titel. Der README-Abschnitt „IDs lesen“ erklärt Arten, Gruppen und Statuswörter.
source: user
## Acceptance criteria
### AC-REQ-02 – Mit Ja oder Nein prüfbar
```gherkin
Given eine beliebige Anforderung
When man ihre Erfüllung prüft
Then lässt sich das mit Ja oder Nein beantworten.
```
### AC-REQ-10 – Messwerte mit Startwert
```gherkin
Given ein Messwert, etwa eine Ladezeit
When man sein Kriterium liest
Then nennt es Zahl, Bedingung und Messweg; eine unsichere Zahl ist ein als Annahme markierter Startwert, den das Paket nach dem Messen festlegt.
```
### AC-REQ-04 – Gruppen sind erklärt
```gherkin
Given eine beliebige ID
When man sie liest
Then ist ihre Gruppe im README-Abschnitt „IDs lesen“ erklärt.
```
### AC-REQ-05 – IDs bleiben für immer gleich
```gherkin
Given eine Spezifikation vor und nach einer Änderung
When man die IDs vergleicht
Then ist keine vergebene ID geändert oder neu vergeben, auch keine einer gelöschten Anforderung.
```
