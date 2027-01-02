# FR-TALK-02 – Nur fragen, was zählt
Owner: REQUIREMENTS.md · Group: TALK · Status: draft
## Statement
Ein Skill darf nur fragen, was das Ergebnis spürbar ändert, was keine Unterlage beantwortet und was nur dieser Mensch aus seinem Fach wissen kann.
## Beispiel
- **Schlecht:** „Soll das Datum mit Punkt oder Strich geschrieben werden?“ oder „Soll ich den Plan speichern?“
- **Gut:** „Darf jeder Trainer sofort buchen, oder muss jemand zustimmen?“ Das ändert die ganze App.
## Rationale
Früher drifteten die Fragen in belanglose Einzelheiten ab, ein Lauf stellte 100. Eine Höchstzahl hilft nicht: Sie wäre für ein riesiges Projekt zu klein und für eine kleine Seite zu groß. Später betrafen viele von 45 Fragen Geld und Rechte, keine den Ablauf, und gerade dort fehlte etwas. Spürbar ist, was Umfang, Kosten, Machbarkeit, Prüfbarkeit oder das Erleben der Nutzer ändert.
source: user
## Acceptance criteria
### AC-TALK-05 – Beide Antworten machen einen Unterschied
```gherkin
Given eine Frage eines Skills, auch im kleinsten Projekt
When man jede mögliche Antwort durchspielt
Then würde der Mensch im Ergebnis einen Unterschied bemerken
And betrifft sie nicht die Arbeitsweise der Skills, etwa Dateien oder Kennungen.
```
### AC-TALK-06 – Bekanntes wird nicht gefragt
```gherkin
Given ein Punkt, den eine Vorgabe, ein Standard, ein Dokument oder eine frühere Antwort klärt
When der Skill ihn behandelt
Then fragt er nicht danach, auch nicht in anderen Worten
And nennt er, was aus dem Erzählten klar ist, etwa das Land, im Vorschlag, statt danach zu fragen.
```
### AC-TALK-07 – Der Rest wird Annahme oder bleibt frei
```gherkin
Given ein offener Punkt, der keine Frage wert ist
When der Skill ihn behandelt
Then zeigt er, was nur eine vernünftige Antwort hat, als Vorschlag im erzählten Tag statt als Frage
And hält er ihn nur dann als Annahme fest, wenn ein Irrtum schadet oder kostet, kennzeichnet kleinere Zusätze als hinzugefügt und überlässt alles andere dem, der baut
And legt er Annahmen nur einmal gesammelt vor, bei der Freigabe; das Ja zu dieser Seite gilt auch für sie.
```
### AC-TALK-08 – Wichtiges kommt ungefragt und sofort
```gherkin
Given ein Widerspruch, eine Gefahr für Machbarkeit oder Umfang, ein spürbarer Aufwand für den Menschen oder ein deutlich einfacherer Weg
When der Skill es bemerkt
Then sagt er es, bevor er etwas festschreibt, mit einer Empfehlung
And hält er genanntes Geld und genannte Termine gegen den Umfang, sobald die Etappe geschnitten wird, auch was der Betrieb jedes Jahr kostet, gerechnet mit dem oberen Ende jeder Spanne, und sagt, ob es reicht und worauf seine Schätzung beruht
And zeigt er bei Vorgaben, die zusammen kaum einen Weg lassen, welche Lockerung welchen Weg öffnet.
```
