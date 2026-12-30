# FR-SPEC-03 – Änderungen einarbeiten ohne Neuaufbau
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Wenn sich nach der Freigabe etwas ändert, muss nur das Betroffene geändert, erneut geprüft und freigegeben werden.
## Rationale
Ändern ist der Normalfall. Ein Auftrag zur Änderung gilt als Freigabe genau dieser Änderung (delegated). Ob sich Satz oder Kriterien seit dem Abschluss geändert haben, liest das Skript aus Git. Früher machte jede Änderung die ganze Freigabe ungültig und öffnete fertige Pakete.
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
Given eine Anforderung, deren Änderung Umfang, Kosten, Machbarkeit oder Richtung betrifft
When man ihren Status liest
Then steht sie auf „draft“, bis der Mensch die Änderung freigegeben oder selbst verlangt hat.
```
### AC-SPEC-17
```gherkin
Given ein fertiges Paket, dessen Anforderung sich ändert
When neue Arbeit nötig ist
Then entsteht ein neues Paket, und das fertige bleibt fertig.
```
### AC-SPEC-27
```gherkin
Given eine vom Menschen verlangte Änderung mit Folgen für Umfang, Kosten, Machbarkeit oder Richtung, die er nicht genannt hat
When die KI sie einarbeitet
Then legt sie diese Folgen vor und behandelt sie nicht als freigegeben.
```
### AC-SPEC-33
```gherkin
Given eine Anforderung, deren Satz oder Kriterien nach dem Abschluss ihrer Pakete geändert wurden
When das Prüfskript läuft
Then führt es sie als „ohne Paket“, bis ein neues Paket sie nennt, oder sagt, dass es das ohne vollständige Git-Geschichte nicht prüfen kann.
```
## Failure cases in real use
- keine benannt
## References
[FR-REQ-02](FR-REQ-02.md), [FR-SPEC-02](FR-SPEC-02.md)
