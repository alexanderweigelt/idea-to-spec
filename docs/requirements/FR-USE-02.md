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
## Failure cases in real use
- keine benannt
## References
[FR-USE-03](FR-USE-03.md)
