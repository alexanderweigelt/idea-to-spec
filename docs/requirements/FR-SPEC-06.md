# FR-SPEC-06 – Eine Datei je Anforderung, höchstens ca. 40 Zeilen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Jede Anforderung und jede Architekturentscheidung muss in einer eigenen Datei von höchstens einer Bildschirmseite (ca. 40 Zeilen) stehen, sonst muss sie geteilt werden.
## Rationale
Anforderungen liegen in docs/requirements/, Entscheidungen in docs/decisions/, die Vorlage in docs/REQUIREMENT_TEMPLATE.md.
source: user
## Acceptance criteria
### AC-SPEC-12
```gherkin
Given eine beliebige Anforderung
When man ihren Ort prüft
Then steht sie in einer eigenen Datei.
```
### AC-SPEC-13
```gherkin
Given eine beliebige Anforderungsdatei
When man ihre Zeilen zählt
Then sind es höchstens ca. 40.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-09](FR-SPEC-09.md)
