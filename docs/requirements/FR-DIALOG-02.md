# FR-DIALOG-02 – Nur Wichtiges und begrenzt fragen, Rest als Annahme
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Die KI darf nur fragen, was keine Vorgabe und kein Standard beantwortet und was Umfang, Kosten, Machbarkeit oder Prüfbarkeit ändert.
## Rationale
Alles andere wird eine markierte Annahme, auch jede eigene Folgerung. Je Etappe stellt der Anforderungs-Skill höchstens 9 Fragen, jeder weitere höchstens 3.
Ein simulierter Lauf stellte 100 Fragen. Die Grenzen sind Startwerte (delegated) und gelten je Skill, damit jeder sie ohne gemeinsamen Zähler einhält. Zusammen sind es höchstens 30 je Etappe.
source: user
## Acceptance criteria
### AC-DIALOG-03 – Geregeltes wird nicht gefragt
```gherkin
Given ein Punkt, den eine Vorgabe oder ein Standard beantwortet
When die KI ihn behandelt
Then stellt sie dazu keine Frage.
```
### AC-DIALOG-04 – Unwichtiges wird Annahme
```gherkin
Given ein offener Punkt ohne Einfluss auf Umfang, Kosten, Machbarkeit oder Prüfbarkeit
When die KI ihn behandelt
Then setzt sie eine markierte Annahme statt einer Frage
And lässt sie ganz weg, was [dem Bauenden freisteht (FR-SPEC-01)](FR-SPEC-01.md).
```
### AC-DIALOG-05 – Annahmen gesammelt bestätigen
```gherkin
Given mehrere Annahmen
When die KI sie vorlegt
Then nennt sie die mit spürbaren Folgen einzeln, die übrigen nur mit Anzahl und Fundort, und der Mensch kann alle gesammelt bestätigen.
```
### AC-DIALOG-06 – Nichts zweimal fragen
```gherkin
Given ein bereits beantworteter Punkt
When das Gespräch weitergeht
Then fragt die KI ihn nicht erneut.
```
### AC-DIALOG-25 – Gefolgertes ist keine Entscheidung
```gherkin
Given ein Detail, das die KI aus einer Entscheidung folgert, ohne dass der Mensch es gesagt hat
When sie es festhält
Then ist es eine markierte Annahme und keine Entscheidung mit Quelle „user“.
```
### AC-DIALOG-28 – Höchstzahl an Fragen erreicht
```gherkin
Given eine erreichte Höchstzahl an Fragen
When noch etwas offen ist
Then setzt die KI ihre Empfehlung als markierte Annahme und nennt jede mit spürbaren Kosten sofort im Gespräch.
```
## Failure cases in real use
- Alarm nach der letzten Frage → [Alarme sofort (FR-DIALOG-06)](FR-DIALOG-06.md)
