# FR-SCOPE-01 – Zweck
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen die Verantwortlichen eines Webprojekts von einem Vertrag oder einer groben Idee in Etappen zu einer Spezifikation ohne Widersprüche und zu Arbeitspaketen führen, die ein Entwickler oder KI-Agent ohne Rückfragen umsetzen und prüfen kann, und beides über die ganze Lebenszeit des Projekts änderbar halten.
## Rationale
Das oberste Ziel, an dem sich alle anderen Anforderungen messen. Frühere Projekte endeten in der Planung oder zeigten beim Bauen gravierende Probleme.
source: user
## Acceptance criteria
### AC-SCOPE-01 – Früh etwas Laufendes
```gherkin
Given jemand mit einem Vertrag oder nur einer groben Idee
When die Pakete der ersten Etappe umgesetzt sind
Then gibt es eine laufende Funktion, die er ausprobieren kann, und eine freigegebene Spezifikation dazu.
```
### AC-SCOPE-03 – Bauen ohne Rückfragen
```gherkin
Given ein Paket einer freigegebenen Etappe und ein Agent ohne Vorwissen
When er es baut und ein anderer es abnimmt
Then kommt es nach höchstens zwei Runden auf „done“, ohne Frage zum Inhalt und ohne dass jemand eine fehlende Vorgabe erfinden musste.
```
### AC-SCOPE-04 – Ein Mensch versteht das Paket allein
```gherkin
Given ein Entwickler, der am Gespräch nicht beteiligt war
When er nur das Paket liest
Then kann er sagen, was zu bauen ist, was noch nicht gilt und wie er jedes Kriterium prüft; Links braucht er nur für Einzelheiten.
```
### AC-SCOPE-05 – Zwei Prüfer, ein Urteil
```gherkin
Given zwei Prüfer, die nichts voneinander wissen
When beide dasselbe gebaute Paket prüfen
Then kommen sie bei jedem Kriterium zum selben Ja oder Nein.
```
### AC-SCOPE-06 – Gilt auch für spätere Änderungen
```gherkin
Given ein veröffentlichtes Projekt und eine Änderung aus einem beliebigen Fach
When sie auf dem [Weg für Änderungen (FR-SPEC-03)](FR-SPEC-03.md) eingearbeitet ist
Then lassen sich ihre Pakete genauso ohne Rückfragen bauen, verstehen und prüfen.
```
