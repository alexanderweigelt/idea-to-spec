# FR-DIALOG-05 – Fachprüfung vor dem Festschreiben
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Bevor ein Skill einen Wunsch oder eine Entscheidung festschreibt, muss er sie in seinem Fach prüfen (machbar, Kosten, Aufwand des Menschen, Störfälle, Widersprüche, einfacherer Weg) und nur Befunde melden, die Umfang, Kosten, Aufwand des Menschen oder Machbarkeit spürbar ändern, die wichtigsten zuerst und mit Empfehlung.
## Rationale
source: user
## Acceptance criteria
### AC-DIALOG-13
```gherkin
Given ein Wunsch mit Widerspruch zu Plattform, Recht, Regeln Dritter oder einer anderen Anforderung
When die KI ihn bearbeitet
Then meldet sie den Widerspruch ungefragt, bevor sie festschreibt.
```
### AC-DIALOG-14
```gherkin
Given ein Wunsch mit Störfällen in echter Nutzung, die Umfang, Kosten oder Machbarkeit spürbar ändern
When die KI ihn bearbeitet
Then meldet sie sie ungefragt.
```
### AC-DIALOG-15
```gherkin
Given ein Wunsch mit einem einfacheren Weg
When die KI ihn bearbeitet
Then nennt sie den einfacheren Weg.
```
### AC-DIALOG-16
```gherkin
Given mehrere Befunde
When die KI sie meldet
Then sind es nur spürbare, die wichtigsten zuerst, jeder mit Empfehlung.
```
### AC-DIALOG-31
```gherkin
Given eine Lösung, für die der Mensch etwas einrichten oder laufend betreiben muss
When die KI sie festschreiben will
Then nennt sie diesen Aufwand vorher, auch als Widerspruch, wenn er den Vorgaben entgegensteht.
```
## References
[FR-FLOW-06](FR-FLOW-06.md)
