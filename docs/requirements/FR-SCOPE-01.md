# FR-SCOPE-01 – Zweck
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen die Verantwortlichen eines Webprojekts von einer unvollständigen Idee zu einer abgestimmten Spezifikation ohne Widersprüche und zu Arbeitspaketen führen, die ein Entwickler oder KI-Agent ohne Rückfragen umsetzen kann.
## Rationale
Für Entwickler, Produktverantwortliche und Fachabteilungen. Die Spezifikation ist eine Arbeitsgrundlage, die sich ändern darf, kein Protokoll. Die abgelösten Prompts erzeugten im ersten echten Projekt fast 120 Pakete für rund 4.100 Zeilen Code; 77 % der Commits änderten keinen Code.
source: user
## Acceptance criteria
### AC-SCOPE-01
```gherkin
Given jemand mit nur einer groben Idee
When die Skills in der vorgesehenen Reihenfolge genutzt wurden
Then gibt es eine freigegebene Spezifikation ohne Widersprüche und Arbeitspakete, die jede Anforderung abdecken.
```
## Failure cases in real use
- keine benannt
## References
[FR-FLOW-01](FR-FLOW-01.md), [FR-SPEC-02](FR-SPEC-02.md)
