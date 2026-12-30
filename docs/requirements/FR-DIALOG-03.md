# FR-DIALOG-03 – Form der Fragen
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn die KI fragt, muss sie zuerst die offenen Themen als kurze nummerierte Liste nennen und dann höchstens 3 Fragen je Runde stellen, die wichtigsten zuerst, jede mit 2–4 nummerierten Möglichkeiten, markierter Empfehlung und kurzer Begründung.
## Rationale
Der Mensch antwortet mit einer Nummer oder eigenem Text.
source: user
## Acceptance criteria
### AC-DIALOG-07
```gherkin
Given eine Frage der KI
When man die Möglichkeiten prüft
Then sind es 2–4, nummeriert, mit markierter Empfehlung und kurzer Begründung.
```
### AC-DIALOG-09
```gherkin
Given eine Fragerunde
When man ihre Fragen zählt
Then sind es höchstens 3, die wichtigste zuerst.
```
### AC-DIALOG-19
```gherkin
Given der Beginn einer Fragerunde
When die KI antwortet
Then steht am Anfang eine kurze nummerierte Themenliste nach Wichtigkeit.
```
### AC-DIALOG-23
```gherkin
Given eine Entscheidungsfrage des Anforderungs-Skills mit einem nötigen Fachbegriff
When man sie liest
Then erklärt ein Halbsatz den Begriff.
```
## Failure cases in real use
- neues Thema taucht auf → [AC-DIALOG-19](#ac-dialog-19)
## References
[FR-DIALOG-02](FR-DIALOG-02.md)
