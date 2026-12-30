# FR-DIALOG-05 – Fachprüfung vor dem Festschreiben
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Bevor ein Skill etwas festschreibt, muss er es in seinem Fach prüfen und spürbare Befunde mit Empfehlung melden.
## Rationale
Geprüft werden Machbarkeit, Kosten, Aufwand des Menschen, Störfälle, Widersprüche und ein einfacherer Weg.
source: user
## Acceptance criteria
### AC-DIALOG-13 – Widersprüche ungefragt melden
```gherkin
Given ein Wunsch mit Widerspruch zu Plattform, Recht, Regeln Dritter oder einer anderen Anforderung
When die KI ihn bearbeitet
Then meldet sie den Widerspruch ungefragt, bevor sie festschreibt.
```
### AC-DIALOG-15 – Einfacheren Weg nennen
```gherkin
Given ein Wunsch mit einem einfacheren Weg
When die KI ihn bearbeitet
Then nennt sie den einfacheren Weg.
```
### AC-DIALOG-16 – Nur Spürbares, mit Empfehlung
```gherkin
Given mehrere Befunde
When die KI sie meldet
Then sind es nur spürbare, die wichtigsten zuerst, jeder mit Empfehlung.
```
### AC-DIALOG-31 – Aufwand des Menschen nennen
```gherkin
Given eine Lösung, für die der Mensch etwas einrichten oder laufend betreiben muss
When die KI sie festschreiben will
Then nennt sie diesen Aufwand vorher, auch als Widerspruch, wenn er den Vorgaben entgegensteht.
```
