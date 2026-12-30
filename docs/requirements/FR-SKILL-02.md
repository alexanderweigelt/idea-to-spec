# FR-SKILL-02 – Nur der geltende Stand steht in den Dateien
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Die Skills müssen eine beantwortete Frage in die zuständige Anforderung oder Entscheidung einarbeiten und den Frageneintrag löschen, wobei Testläufe, Belege und Review-Verlauf nur im Pull Request stehen.
## Rationale
Ersetzt für die Skills die geschlossenen Einträge nach [OQ-SPEC-06](../../REQUIREMENTS.md#oq-spec-06). Im ersten echten Projekt bestanden 87 % der REQUIREMENTS.md aus Fragenverlauf. Die Geschichte liefert Git über die Paket-ID in der Commit-Nachricht.
source: delegated
## Acceptance criteria
### AC-SKILL-02
```gherkin
Given ein mit den Skills geführtes Projekt mit angelegten Paketen
When man docs/ durchsucht
Then gibt es keine offenen oder beantworteten Frageneinträge, keine Belegdateien und keine Commit-Hashes.
```
## Failure cases in real use
- keine benannt
## References
[OQ-SKILL-01](../../REQUIREMENTS.md#oq-skill-01)
