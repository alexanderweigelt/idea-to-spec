# FR-RULES-02 – Agentenregeln bleiben klein
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Die AGENTS.md eines Projekts müssen klein bleiben und auf die Fachdokumente verweisen, statt sie zu wiederholen.
## Rationale
Je Datei sind höchstens 4 KB erlaubt. Was ein Agent für einen Ordner zusammen lesen muss, also dessen Datei und die der Ordner darüber, sind höchstens 12 KB; ein großes Projekt darf mehr Ordner haben. Jede Regel steht nur einmal.
Im ersten echten Projekt wuchsen sie auf rund 49 KB, Agenten hielten die Regeln nicht mehr sauber ein, und autonome Arbeit gelang erst nach gründlichem Aufräumen. Beide Grenzen sind Startwerte (delegated).
source: user
## Acceptance criteria
### AC-RULES-03 – Größe wird geprüft
```gherkin
Given alle AGENTS.md eines Projekts
When das Prüfskript läuft
Then meldet es jede Überschreitung der beiden Grenzen als Fehler.
```
### AC-RULES-04 – Jede Regel nur einmal
```gherkin
Given eine beliebige Regel
When man in den Fachdokumenten und anderen AGENTS.md nach ihr sucht
Then steht sie dort nicht noch einmal.
```
### AC-RULES-05 – Ein einzelner Schaden macht keine Regel
```gherkin
Given ein Schaden, der zum ersten Mal auftritt
When der Skill läuft
Then entsteht daraus keine neue Regel, erst bei Wiederholung.
```
### AC-RULES-13 – Sicherheitsregeln mit Quelle
```gherkin
Given eine Sicherheitsregel für die gewählte Technik
When man sie sucht
Then steht sie nur in SECURITY.md und verlinkt ihre Quelle; ohne Quelle gibt es keine Regel.
```
## Failure cases in real use
- Grenze erreicht und neue Regel nötig → [Eigener Skill für Agentenregeln (FR-RULES-01)](FR-RULES-01.md)
