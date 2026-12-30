# FR-WP-04 – Riskantes sofort erproben
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wenn nur ein Versuch eine Frage klären kann, muss sie ein Klärungspaket werden, und wenn ihre Antwort die ganze Lösung kippen kann, muss der Versuch direkt nach den Anforderungen und vor allen anderen Fächern unter echten Bedingungen laufen.
## Rationale
Frühere Anläufe planten alle Fächer durch, während das größte Risiko ungeprüft blieb; der frühe Zeitpunkt ist deshalb ein Vorschlag (delegated). Das frühe Klärungspaket legt der Anforderungs-Skill an, den Versuch führt der umsetzende Agent aus, nie ein Planungs-Skill. Er darf Wegwerfcode sein. Fragen, die ohne Versuch zu beantworten sind, werden kein Paket, sondern entschieden, angenommen oder mit ihrer Funktion nach „Later“ verschoben.
source: user
## Acceptance criteria
### AC-WP-13
```gherkin
Given ein Klärungspaket, dessen Antwort die ganze Lösung kippen kann, ohne Ergebnis
When der Skill eines weiteren Fachs startet
Then nennt er das fehlende Ergebnis und beginnt nicht.
```
### AC-WP-15
```gherkin
Given die fertig geschnittenen Pakete einer Etappe
When man die Fachdokumente durchsucht
Then steht dort keine offene Frage mehr, die diese Etappe betrifft.
```
### AC-WP-16
```gherkin
Given eine Frage, deren Antwort bestimmt, welche Pakete es gibt
When ihr Klärungspaket angelegt wird
Then gehört das Anlegen der Folgepakete zu seinem Ergebnis.
```
### AC-WP-21
```gherkin
Given ein Risiko, das von den Bedingungen im echten Einsatz abhängt
When das Klärungspaket entsteht
Then nennt es diese Bedingungen, vom Menschen erfragt oder als Annahme markiert, als Prüffälle und ab wann der Versuch gelungen ist.
```
### AC-WP-22
```gherkin
Given ein abgeschlossener Versuch
When man sein Paket liest
Then steht dort, ob er gelungen oder gescheitert ist, und bei „gescheitert“ legt die KI der Projektleitung vor, wie sich Ziel oder Lösung ändern, bevor weiter geplant oder gebaut wird.
```
### AC-WP-23
```gherkin
Given geklärte Anforderungen einer Etappe
When der Anforderungs-Skill endet
Then steht in REQUIREMENTS.md das größte Risiko mit einem schwierigen Fall aus dem Alltag und ein Beleg, dass die Gegenmaßnahme in diesem Fall funktioniert, sonst der Versuch oder die Prüfung, die das klärt, oder der Grund, warum es kein Risiko gibt.
```
## Failure cases in real use
- Problem ist dokumentiert, Gegenmaßnahme aber nie erprobt → [AC-WP-23](#ac-wp-23)
## References
[FR-DIALOG-06](FR-DIALOG-06.md), [FR-FLOW-08](FR-FLOW-08.md)
