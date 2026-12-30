# FR-USE-06 – Gemeinsame Planungsregeln stehen einmal im Projekt
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Der Anforderungs-Skill muss die Regeln, die für jedes Fach gelten, einmal ins Zielprojekt schreiben, und alle weiteren Skills müssen sie dort lesen und befolgen.
## Rationale
Früher stand dieselbe Regel in jedem Fachprompt. Das kostete Platz, und die Fassungen liefen auseinander. Die Datei heißt docs/PLANNING_RULES.md und ist englisch wie die Skills. In einer SKILL.md bleibt nur das eigene Fach. Der gemeinsame Teil hat selbst höchstens 4 KB. In die AGENTS.md gehören diese Regeln nicht, denn die liest auch, wer baut.
source: user
## Acceptance criteria
### AC-USE-14 – Keine Regel doppelt
```gherkin
Given eine Regel, die für mehrere Fächer gilt
When man alle Skills nach ihr durchsucht, auch in anderen Worten
Then steht sie nur in den gemeinsamen Planungsregeln.
```
### AC-USE-15 – Fehlende Planungsregeln fallen auf
```gherkin
Given ein Projekt ohne die Datei
When ein anderer Skill als der für Anforderungen startet
Then nennt er, was fehlt und welcher Skill es anlegt, und hält an.
```
### AC-USE-16 – Erneuern ohne Verlust
```gherkin
Given ein Projekt mit einer älteren Fassung und eigenen Ergänzungen
When der Anforderungs-Skill das nächste Mal startet
Then sind die gemeinsamen Regeln aktuell und die Ergänzungen unverändert.
```
### AC-USE-17 – Kurz und getrennt vom Bauen
```gherkin
Given die Planungsregeln eines Projekts
When das Prüfskript läuft
Then meldet es mehr als 4 KB eigene Ergänzungen als Fehler
And verweist die AGENTS.md nicht zum Bauen darauf.
```
