# FR-USE-04 – Nur nötige Regeln
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Skills und die von ihnen erzeugten AGENTS.md dürfen nur Anweisungen enthalten, die ein Agent ohne sie falsch machen würde und die kein Skript prüft.
## Rationale
Zu viele Regeln verwirren, Wichtiges ging unter.
source: user
## Acceptance criteria
### AC-USE-07
```gherkin
Given eine beliebige Anweisung
When man nach ihrem Grund fragt
Then lässt sich der Schaden nennen, den sie verhindert.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-09](FR-SPEC-09.md)
