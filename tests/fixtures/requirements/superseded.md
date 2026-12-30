# Abgelöste Kriterien für die Tests der alten Prompts

Gilt nicht mehr als Anforderung, maßgeblich ist nur REQUIREMENTS.md. Diese Datei entfällt zusammen mit lib/ und seinen Tests.

### AC-DIALOG-01 – Ein Satz genügt zum Start
```gherkin
Given nur ein Satz zur Idee und sonst leere Eingabefelder
When das Gespräch beginnt
Then führt die KI das Gespräch, ohne weitere Pflichteingaben zu verlangen.
```
### AC-DIALOG-02 – Jede Aussage hat eine Herkunft
```gherkin
Given ein Ergebnisdokument
When man jede Aussage prüft
Then ist jede eine Entscheidung mit Quelle (user, given, standard oder delegated, nie ein Personenname), eine markierte Annahme oder eine offene Frage.
```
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
Then steht am Anfang eine kurze nummerierte Liste der noch offenen Themen nach Wichtigkeit, je mit dem Grund, warum es zählt.
```
### AC-DIALOG-13 – Widersprüche ungefragt melden
```gherkin
Given ein Wunsch mit Widerspruch zu Plattform, Recht, Regeln Dritter oder einer anderen Anforderung
When die KI ihn bearbeitet
Then meldet sie den Widerspruch ungefragt, bevor sie festschreibt.
```
### AC-DIALOG-16 – Nur Spürbares, mit Empfehlung
```gherkin
Given mehrere Befunde
When die KI sie meldet
Then sind es nur spürbare, die wichtigsten zuerst, jeder mit Empfehlung.
```
### AC-DIALOG-17 – Gefahr sofort vorlegen
```gherkin
Given ein Befund, der Machbarkeit oder Umfang gefährdet
When er auftritt
Then legt die KI ihn sofort vor, nicht erst am Ende der Runde.
```
### AC-FLOW-06 – Skill läuft ohne Anpassung
```gherkin
Given ein installierter Skill und ein Satz zur Idee
When man ihn startet
Then lässt sich der Schritt ohne Änderung am Skill durchführen.
```
### AC-REQ-02 – Mit Ja oder Nein prüfbar
```gherkin
Given eine beliebige Anforderung
When man ihre Erfüllung prüft
Then lässt sich das mit Ja oder Nein beantworten.
```
### AC-REQ-04 – Gruppen sind erklärt
```gherkin
Given eine beliebige ID
When man sie liest
Then ist ihre Gruppe im README-Abschnitt „IDs lesen“ erklärt.
```
### AC-SPEC-13 – Höchstens eine Bildschirmseite
```gherkin
Given eine beliebige Anforderungsdatei
When man ihre Zeilen zählt
Then sind es höchstens ca. 40.
```
### AC-DIALOG-23 – Fachbegriffe werden erklärt
```gherkin
Given eine Entscheidungsfrage des Anforderungs-Skills mit einem nötigen Fachbegriff
When man sie liest
Then erklärt ein Halbsatz den Begriff.
```
