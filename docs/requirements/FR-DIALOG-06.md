# FR-DIALOG-06 – Alarme sofort
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn ein Befund Machbarkeit oder Umfang gefährdet, muss die KI ihn dem Menschen sofort vorlegen, auch wenn die Höchstzahl an Fragen erreicht ist, und jede Erweiterung des Umfangs eigens bestätigen lassen.
## Rationale
source: user
## Acceptance criteria
### AC-DIALOG-17 – Gefahr sofort vorlegen
```gherkin
Given ein Befund, der Machbarkeit oder Umfang gefährdet
When er auftritt
Then legt die KI ihn sofort vor, nicht erst am Ende der Runde.
```
### AC-DIALOG-30 – Mehr Umfang eigens bestätigen
```gherkin
Given eine Antwort auf eine Detailfrage, aus der mehr Umfang folgen würde
When die KI sie festhält
Then benennt sie die Erweiterung als solche und nimmt sie erst nach eigener Bestätigung auf, bis dahin steht sie unter „Later“.
```
## Failure cases in real use
- nur ein Versuch kann ihn klären → [Riskantes sofort erproben (FR-WP-04)](FR-WP-04.md)
