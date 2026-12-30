# FR-WP-04 – Größtes Risiko zuerst
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Die Reihenfolge der Pakete muss mit dem beginnen, was die ganze Lösung kippen kann, und nur technisch zwingende Vorgänger nennen.
## Rationale
Im ersten echten Projekt wurde das wichtigste Risiko erst spät geprüft, und bis zu 104 Pakete waren blockiert.
source: delegated
## Acceptance criteria
### AC-WP-13
```gherkin
Given ein Risiko, das die ganze Lösung kippen kann
When man die Reihenfolge liest
Then steht das Paket, das es prüft, vor allen Paketen, die darauf aufbauen.
```
### AC-WP-14
```gherkin
Given ein Paket mit Vorgänger
When man den Vorgänger weglässt
Then lässt sich das Paket technisch nicht beginnen.
```
## Failure cases in real use
- Risiko nur durch Versuch klärbar → [AC-DIALOG-18](FR-DIALOG-06.md#ac-dialog-18)
## References
[FR-DIALOG-06](FR-DIALOG-06.md)
