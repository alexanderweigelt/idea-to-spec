# FR-DOC-01 – Lesbar und von Hand pflegbar
Owner: REQUIREMENTS.md · Group: DOC · Status: draft
## Statement
Ein Mensch ohne Vorwissen aus dem Projekt muss jedes Dokument beim Lesen verstehen, ohne eine Kennung nachzuschlagen, und es mit einem Texteditor ändern können.
## Beispiel
- **Schlecht:** „Für Absagen gilt FR-12 in Verbindung mit AC-7.“ Wer das liest, muss erst zwei Dateien suchen.
- **Gut:** „Eine Absage erreicht den Trainer innerhalb von fünf Minuten.“ Die Nummer steht nur zusätzlich daneben.
## Rationale
An den Projekten arbeiten Menschen und Agenten. Niemand kann Verweisen von Kennung zu Kennung folgen und dabei den Sinn behalten.
source: user
## Acceptance criteria
### AC-DOC-01 – Keine Kennung ohne Worte
```gherkin
Given eine Kennung in einem Text, einer Übersicht oder einer Meldung
When man die Stelle liest
Then steht daneben in Worten, worum es geht, und im Dokument führt ein Link dorthin.
```
### AC-DOC-02 – Verstehen ohne nachzuschlagen
```gherkin
Given ein Mensch, der das Fach kennt, aber nicht am Gespräch beteiligt war
When er ein Dokument liest, ohne einen Link zu öffnen
Then kann er in eigenen Worten richtig sagen, was gilt
And steht ein Beispiel mit echten Werten dabei, wo der Satz allein zwei Deutungen zuließe.
```
### AC-DOC-03 – Den Einstieg finden
```gherkin
Given ein Mensch, der neu ins Projekt kommt
When er das README und dann die Übersicht der Anforderungen öffnet
Then erfährt er, was das Produkt tut, wie man es startet, was er zuerst liest und wie er etwas ändert
And führt die Übersicht bei jedem Thema zu den Arbeitspaketen, und deren Liste nennt das nächste; beides erzeugt das Prüfskript
And ist die Übersicht nach Themen geordnet, jedes mit ein bis zwei Sätzen zum Zweck; wird sie zu lang, bekommt jedes Thema seine eigene Seite.
```
### AC-DOC-04 – Von Hand ändern
```gherkin
Given ein Mensch, der ohne KI eine Anforderung in ihrer Datei ändert
When danach das Prüfskript läuft
Then musste er keine zweite Stelle anpassen, und das Skript nennt in Worten, was noch zu tun ist, etwa eine Zustimmung oder ein neues Paket.
```
