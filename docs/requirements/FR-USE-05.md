# FR-USE-05 – An einem echten Projekt bewährt
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Ein Skill darf erst als fertig gelten, wenn ein Agent ohne Vorwissen damit an einem echten Projekt gearbeitet und jemand anderes als der Autor das Ergebnis geprüft hat.
## Rationale
Die alten Prompts wurden nur an erfundenen Gesprächen getestet.
source: delegated
## Acceptance criteria
### AC-USE-08
```gherkin
Given ein als fertig bezeichneter Skill
When man nach seiner Erprobung fragt
Then gibt es einen solchen Lauf und ein Urteil, das nicht vom Autor stammt.
```
## Failure cases in real use
- keine benannt
## References
none
