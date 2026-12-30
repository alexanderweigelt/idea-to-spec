# FR-SKILL-01 – Pakete sind ausprobierbare Funktionen
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Der Planungs-Skill muss jedes Umsetzungspaket als eine Funktion schneiden, die ein Mensch nach Abschluss ausprobieren kann, einschließlich ihrer Tests, wobei die Zahl der Kriterien, Systemteile oder Dateien kein Teilungsgrund ist.
## Rationale
Ersetzt für die Skills die Teilungsregeln aus [FR-WP-03](FR-WP-03.md). Sie führten im ersten echten Projekt zu fast 120 Paketen für rund 4.100 Zeilen Code. Was die ganze Lösung kippen kann, kommt zuerst.
source: delegated
## Acceptance criteria
### AC-SKILL-01
```gherkin
Given ein mit dem Skill geschnittener Plan
When man ein beliebiges Umsetzungspaket liest
Then nennt sein Titel eine Funktion, die ein Mensch ausprobieren kann.
```
## Failure cases in real use
- keine benannt
## References
[OQ-SKILL-01](../../REQUIREMENTS.md#oq-skill-01)
