# FR-TALK-04 – Ein Weg, den man jederzeit unterbrechen kann
Owner: REQUIREMENTS.md · Group: TALK · Status: draft
## Statement
Die Skills müssen nach einem einzigen Start von selbst aufeinander folgen und dürfen nur anhalten, wenn ein Mensch antworten, etwas ausprobieren, freigeben oder sein Fach übernehmen muss.
## Beispiel
- **Schlecht:** Nach zehn Minuten Pause fragt der Skill alles noch einmal. Oder der Rechner geht kaputt, und sieben Antworten sind weg.
- **Gut:** Am nächsten Tag sagt die Projektleitung „Mach weiter“. Alles Beantwortete ist da, auch auf einem anderen Rechner.
## Rationale
Der Weg zur Spezifikation war für Menschen eine Qual: sieben einzelne Starts, wiederholte Bestätigungen, kein Überblick. In kleinen Projekten hat eine Person alle Rollen, in großen betreut jede Abteilung ihr Fach.
source: user, delegated
## Acceptance criteria
### AC-TALK-13 – Ein Start genügt
```gherkin
Given eine Person ohne weitere Fachkollegen
When ein Skill fertig ist
Then beginnt im selben Gespräch der nächste, bis die Pakete und die Regeln für bauende Agenten da sind.
```
### AC-TALK-14 – Ein Fach gehört jemand anderem
```gherkin
Given ein Fach, das laut Projekt jemand anderes betreut
When es an der Reihe ist
Then hält der Agent an und nennt den Satz, mit dem diese Person beginnt
And bekommt sie nur Fragen aus ihrem Fach.
```
### AC-TALK-15 – Aufhören ohne Verlust
```gherkin
Given ein Gespräch, das nach einer Antwort abbricht
When jemand später in einem neuen „Mach weiter“ sagt
Then steht alles Beantwortete schon in den Dateien, und es geht beim nächsten offenen Schritt weiter, ohne Wiederholung
And ist es vor jeder Nachricht ohne Rückfrage in Git gesichert, wo es einen gemeinsamen Speicherort gibt, auch dort, und getrennt vom Hauptstand, bis der Plan vollständig ist
And zeigt das Prüfskript dem Skill vorher jede Datei, jeden Commit und das Ziel und lädt nur genau das hoch; fremde Arbeit darunter geht nur mit, wenn der Mensch zustimmt, und lässt sich das Ziel nicht feststellen, bleibt es beim Sichern auf diesem Rechner
And weist der Skill darauf hin, wenn die Dateien veraltet sind.
```
### AC-TALK-16 – Entschiedenes sehen und ändern
```gherkin
Given Entscheidungen, die ein Skill selbst getroffen hat
When die nächste Nachricht ohnehin ansteht, spätestens die Bitte um Freigabe
Then nennt sie jede, die der Mensch im Ergebnis bemerken würde, und ein Satz genügt, um sie zu ändern
And schickt ein Fach, das nichts zu fragen hat, dafür keine eigene Nachricht.
```
