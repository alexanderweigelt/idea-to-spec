# FR-USE-05 – Fertig heißt: Es läuft
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Ein Skill darf erst als fertig gelten, wenn ein Agent ohne Vorwissen damit an einem echten Projekt gearbeitet hat, eine so entstandene Funktion läuft und jemand anderes als der Autor sie ausprobiert hat.
## Rationale
Früher wurden nach jedem gescheiterten Anlauf die Prompts verbessert und das Projekt neu begonnen, statt weiterzubauen.
source: delegated
## Acceptance criteria
### AC-USE-08
```gherkin
Given ein als fertig bezeichneter Skill
When man nach seiner Erprobung fragt
Then gibt es eine laufende Funktion und jemanden außer dem Autor, der sie ausprobiert hat.
```
### AC-USE-09
```gherkin
Given ein Mangel am Skill, der während der Erprobung auffällt
When er behoben ist
Then geht das Projekt vom erreichten Stand weiter und beginnt nicht neu.
```
## Failure cases in real use
- keine benannt
## References
[FR-SCOPE-01](FR-SCOPE-01.md)
