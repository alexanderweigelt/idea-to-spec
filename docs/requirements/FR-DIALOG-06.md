# FR-DIALOG-06 – Alarme sofort
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn ein Befund Machbarkeit oder Umfang gefährdet, muss die KI ihn dem Menschen sofort vorlegen, auch wenn die Höchstzahl an Fragen erreicht ist.
## Rationale
source: user
## Acceptance criteria
### AC-DIALOG-17
```gherkin
Given ein Befund, der Machbarkeit oder Umfang gefährdet
When er auftritt
Then legt die KI ihn sofort vor, nicht erst am Ende der Runde.
```
## Failure cases in real use
- nur ein Versuch kann ihn klären → [FR-WP-04](FR-WP-04.md)
## References
[FR-DIALOG-04](FR-DIALOG-04.md), [FR-WP-04](FR-WP-04.md)
