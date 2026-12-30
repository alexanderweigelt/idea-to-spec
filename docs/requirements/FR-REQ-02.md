# FR-REQ-02 – IDs, sprechend und stabil
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Anforderungen, Abnahmekriterien, Entscheidungen, offene Fragen und Pakete müssen eine ID der Form Art-Gruppe-Nummer haben (z. B. SEC-AUTH-01), die nie geändert oder neu vergeben wird.
## Rationale
Arten sind FR, SEC, DES (Anforderungen), AC, ADR, OQ und WP. Erläuternde Sätze brauchen keine ID. Dateinamen sind die reine ID. Der README-Abschnitt „IDs lesen“ erklärt Arten und Gruppen.
source: user
## Acceptance criteria
### AC-REQ-02
```gherkin
Given eine beliebige Anforderung
When man ihre Erfüllung prüft
Then lässt sich das mit Ja oder Nein beantworten.
```
### AC-REQ-03
```gherkin
Given alle Dokumente einer Spezifikation
When man die ID-Arten sammelt
Then kommen nur die genannten vor.
```
### AC-REQ-04
```gherkin
Given eine beliebige ID
When man sie liest
Then ist ihre Gruppe im README-Abschnitt „IDs lesen“ erklärt.
```
### AC-REQ-05
```gherkin
Given eine Spezifikation vor und nach einer Änderung
When man die IDs vergleicht
Then ist keine vergebene ID geändert oder neu vergeben, auch keine einer gelöschten Anforderung.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-09](FR-SPEC-09.md)
