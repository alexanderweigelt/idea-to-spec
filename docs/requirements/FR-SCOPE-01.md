# FR-SCOPE-01 – Zweck
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen die Verantwortlichen eines Webprojekts von einer unvollständigen Idee in Etappen zu einer Spezifikation ohne Widersprüche und zu Arbeitspaketen führen, die ein Entwickler oder KI-Agent ohne Rückfragen umsetzen und prüfen kann, sodass früh etwas Ausprobierbares entsteht.
## Rationale
Das oberste Ziel, an dem sich alle anderen Anforderungen messen. Frühere Projekte endeten in der Planung oder zeigten beim Bauen gravierende Probleme.
source: user
## Acceptance criteria
### AC-SCOPE-01
```gherkin
Given jemand mit nur einer groben Idee
When die Pakete der ersten Etappe umgesetzt sind
Then gibt es eine laufende Funktion, die er ausprobieren kann, und eine freigegebene Spezifikation dazu.
```
### AC-SCOPE-03
```gherkin
Given ein Paket einer freigegebenen Etappe und ein Agent ohne Vorwissen
When er es baut und ein anderer es abnimmt
Then kommt es nach höchstens zwei Runden auf „done“, ohne Frage zum Inhalt und ohne dass jemand eine fehlende Vorgabe erfinden musste.
```
### AC-SCOPE-04
```gherkin
Given ein Entwickler, der am Gespräch nicht beteiligt war
When er ein Paket öffnet und nur dessen Links folgt
Then kann er sagen, was zu bauen ist, was noch nicht gilt und wie er jedes Kriterium prüft.
```
### AC-SCOPE-05
```gherkin
Given zwei Prüfer, die nichts voneinander wissen
When beide dasselbe gebaute Paket prüfen
Then kommen sie bei jedem Kriterium zum selben Ja oder Nein.
```
## References
[FR-FLOW-08](FR-FLOW-08.md), [FR-SPEC-02](FR-SPEC-02.md)
