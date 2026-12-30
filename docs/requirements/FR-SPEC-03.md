# FR-SPEC-03 – Änderungen einarbeiten ohne Neuaufbau
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Wenn sich nach der Freigabe etwas ändert, muss nur das Betroffene geändert, erneut geprüft und freigegeben werden.
## Rationale
Ändern ist der Normalfall. Früher machte jede Änderung die ganze Freigabe ungültig und öffnete fertige Pakete.
source: user
## Acceptance criteria
### AC-SPEC-06
```gherkin
Given eine bestehende Spezifikation und eine Änderung
When die Änderung eingearbeitet wird
Then bleiben die davon nicht betroffenen Dokumente unverändert und freigegeben.
```
### AC-SPEC-16
```gherkin
Given eine geänderte Anforderung
When man ihren Status liest
Then steht sie bis zur erneuten Freigabe auf „draft“.
```
### AC-SPEC-17
```gherkin
Given ein fertiges Paket, dessen Anforderung sich ändert
When neue Arbeit nötig ist
Then entsteht ein neues Paket, und das fertige bleibt fertig.
```
## Failure cases in real use
- keine benannt
## References
[FR-REQ-02](FR-REQ-02.md), [FR-SPEC-02](FR-SPEC-02.md)
