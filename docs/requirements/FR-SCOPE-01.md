# FR-SCOPE-01 – Zweck
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen die Verantwortlichen eines Webprojekts von einer unvollständigen Idee in Etappen zu einer Spezifikation ohne Widersprüche und zu Arbeitspaketen führen, die ein Entwickler oder KI-Agent ohne Rückfragen umsetzen kann, sodass früh etwas Ausprobierbares entsteht.
## Rationale
Für Entwickler, Produktverantwortliche und Fachabteilungen. Mehrere Projekte mit den abgelösten Prompts endeten in der Planung, ohne Produktcode. Das eine, das bis zum Bauen kam, erstickte in fast 120 Paketen und Dokumentpflege.
source: user
## Acceptance criteria
### AC-SCOPE-01
```gherkin
Given jemand mit nur einer groben Idee
When die Pakete der ersten Etappe umgesetzt sind
Then gibt es eine laufende Funktion, die er ausprobieren kann, und eine freigegebene Spezifikation dazu.
```
## Failure cases in real use
- keine benannt
## References
[FR-FLOW-08](FR-FLOW-08.md), [FR-SPEC-02](FR-SPEC-02.md)
