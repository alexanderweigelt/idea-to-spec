# FR-USE-02 – Skills nach offenem Standard
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Das Projekt muss nur Skills nach dem offenen SKILL.md-Standard liefern, die in jedem Agenten mit Dateizugriff ohne Sonderfunktionen eines bestimmten Tools funktionieren.
## Rationale
Keine Kopierprompts und keine Nutzung in einem Chat ohne Dateizugriff.
source: user
## Acceptance criteria
### AC-USE-02
```gherkin
Given ein beliebiger Skill
When man ihn prüft
Then setzt er keine Sonderfunktion eines bestimmten Tools voraus.
```
### AC-USE-04
```gherkin
Given ein neues Gespräch in einem bestehenden Projekt
When ein Skill startet
Then erkennt er den Stand aus den Dateien.
```
### AC-USE-11
```gherkin
Given Entscheidungen anderer Fächer oder ein veralteter Stand des Repositorys
When ein Skill startet
Then liest er die geltenden Entscheidungen aller Fächer und weist auf den veralteten Stand hin, oder darauf, dass er ihn nicht prüfen konnte.
```
### AC-USE-12
```gherkin
Given ein Gespräch, das nach einer Fragerunde abbricht
When ein neues beginnt
Then stehen alle Antworten dieser Runde schon in den zuständigen Dateien, und nur diese wurden geändert.
```
## Failure cases in real use
- keine benannt
## References
[FR-USE-03](FR-USE-03.md)
