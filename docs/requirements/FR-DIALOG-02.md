# FR-DIALOG-02 – Nur fragen, was zählt, Rest als Annahme
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Die KI darf nur fragen, was keine Unterlage beantwortet, das Ergebnis spürbar ändert und nur der Mensch aus seinem Fach beantworten kann.
## Rationale
Alles andere wird eine markierte Annahme, auch jede eigene Folgerung. Unterlagen sind Vorgaben, Verträge, Dokumente und Standards. Spürbar ist, was Umfang, Kosten, Machbarkeit, Prüfbarkeit oder das Erleben der Person ändert.
Früher drifteten Fragen in belanglose Details ab, ein simulierter Lauf stellte 100. Eine feste Höchstzahl löst das nicht: Sie ist für ein riesiges Projekt zu klein und für eine winzige Seite zu groß.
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
### AC-DIALOG-28 – Jederzeit genug
```gherkin
Given offene wichtige Fragen
When der Mensch aufhören will oder den Rest der KI überlässt
Then setzt sie ihre Empfehlungen als markierte Annahmen und nennt jede mit spürbaren Folgen sofort.
```
### AC-DIALOG-41 – Nichts Belangloses
```gherkin
Given eine Frage, auch im kleinsten Projekt
When man beide Antworten durchspielt
Then würde der Mensch im Ergebnis einen Unterschied bemerken
And betrifft sie nicht die Arbeitsweise der Skills, etwa Grenzen, Dateien oder IDs.
```
## Failure cases in real use
- Alarm nach der letzten Frage → [Alarme sofort (FR-DIALOG-06)](FR-DIALOG-06.md)
