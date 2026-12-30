# FR-USE-07 – Sparsam mit dem Nutzungslimit
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Jeder Skill darf nur lesen und starten, was seine Aufgabe braucht, sodass der Verbrauch mit der Etappe wächst und nicht mit dem ganzen Projekt.
## Rationale
Ein Lauf kostete in den Proben 67.000 bis 108.000 Tokens, auch wenn er kaum etwas schrieb; Prüfung, Pakete und Agentenregeln zusammen 479.000. Richtwerte zum Vergleichen, keine Sperre (geschätzt, delegated):

| Tokens | kleine Etappe | Etappe mit 5 Paketen |
|---|---|---|
| Anforderungen | 70.000 | 100.000 |
| Design, Architektur, Sicherheit | 60.000 | 110.000 |
| Prüfung | 20.000 | 50.000 |
| Lesung durch Unbeteiligte | 50.000 | 120.000 |
| Pakete und Agentenregeln | 30.000 | 65.000 |
| **zusammen** | **230.000** | **445.000** |

source: user, delegated
## Acceptance criteria
### AC-USE-18 – Nur Nötiges lesen
```gherkin
Given ein Skill in einem Projekt mit fertigen Etappen
When er arbeitet
Then liest er die Übersichten, geltende Entscheidungen und die Anforderungen dieser Etappe, aber weder andere Anforderungen noch den Code des Prüfskripts
And liest er in einem Gespräch nichts zweimal, was sich nicht geändert hat.
```
### AC-USE-19 – Keine unnötigen Läufe
```gherkin
Given der Weg vom ersten Satz bis zu den Paketen
When man die zusätzlich gestarteten Agenten zählt
Then sind es nur die Leser vor der Freigabe, einmal.
```
### AC-USE-20 – Verbrauch wird verglichen
```gherkin
Given eine Erprobung
When ihr Bericht entsteht
Then nennt er den gemessenen Verbrauch je Schritt neben dem Richtwert.
```
