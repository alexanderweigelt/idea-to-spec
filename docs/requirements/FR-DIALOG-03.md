# FR-DIALOG-03 – Form der Fragen
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn die KI fragt, muss sie zuerst die offenen Themen als kurze nummerierte Liste nennen und dann höchstens 3 Fragen je Runde stellen, die wichtigsten zuerst, jede mit 2–4 nummerierten Möglichkeiten, markierter Empfehlung und kurzer Begründung.
## Rationale
Der Mensch antwortet mit einer Nummer oder eigenem Text.
source: user
## Acceptance criteria
### AC-DIALOG-07 – Jede Frage mit Auswahl und Empfehlung
```gherkin
Given eine Frage der KI
When man die Möglichkeiten prüft
Then sind es 2–4, nummeriert, mit markierter Empfehlung und kurzer Begründung.
```
### AC-DIALOG-09 – Höchstens drei Fragen je Runde
```gherkin
Given eine Fragerunde
When man ihre Fragen zählt
Then sind es höchstens 3, die wichtigste zuerst.
```
### AC-DIALOG-19 – Themenliste am Anfang
```gherkin
Given der Beginn einer Fragerunde
When die KI antwortet
Then steht am Anfang eine kurze nummerierte Themenliste nach Wichtigkeit.
```
### AC-DIALOG-23 – Fachbegriffe werden erklärt
```gherkin
Given eine Entscheidungsfrage des Anforderungs-Skills mit einem nötigen Fachbegriff
When man sie liest
Then erklärt ein Halbsatz den Begriff.
```
