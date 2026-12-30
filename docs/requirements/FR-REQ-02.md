# FR-REQ-02 – Erlaubte ID-Arten, sprechend und stabil
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Die Skills müssen nur die ID-Arten FR, AC, OQ, ADR, SEC, DES und WP verwenden, IDs als Art-Gruppe-Nummer bilden (z. B. SEC-AUTH-01), wobei die Gruppe aus REQUIREMENTS.md oder dem Standard des Fachs stammt, und eine vergebene ID nie ändern oder neu vergeben.
## Rationale
Der README-Abschnitt „IDs lesen“ erklärt Arten und Gruppen. Dateinamen sind die reine ID, damit Links stabil bleiben.
source: user
## Acceptance criteria
### AC-REQ-03
```gherkin
Given alle Dokumente einer Spezifikation
When man die ID-Arten sammelt
Then kommen nur FR, AC, OQ, ADR, SEC, DES und WP vor.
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
- gelöschte Anforderung → [AC-REQ-05](#ac-req-05)
## References
[FR-SPEC-09](FR-SPEC-09.md)
