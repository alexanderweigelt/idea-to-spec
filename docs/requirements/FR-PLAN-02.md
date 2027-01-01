# FR-PLAN-02 – Fächer entscheiden nach Standards und echtem Gebrauch
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Jedes Fach muss von anerkannten Standards und vorhandenen Lösungen ausgehen und nur festlegen, was für den echten Gebrauch des nächsten Teils nötig ist.
## Beispiel
- **Schlecht:** Die Projektleitung sagt Ja zu einem Bild mit großen Überschriften. Im Design steht davon nichts, und gebaut werden kleine.
- **Schlecht:** Die Technik schreibt in 470 Wörtern vor, wie Formulare Kennungen verwalten. Jede Ausnahme wird zum Mangel.
- **Gut:** „Jede Buchung entsteht je Absenden genau einmal.“ Wie, entscheidet, wer baut.
- **Gut:** Das Bild benutzt genau die Größen aus dem Design. Was ihr daran gefällt, steht dort als Wert.
## Rationale
Vorbelegt sind WCAG 2.2 AA für Oberflächen, die DSGVO bei Personenbezug in der EU, eine Lizenzprüfung und OWASP ASVS 5.0 für Sicherheit: Stufe 1, bei Anmeldung, Zahlungen oder gespeicherten personenbezogenen Daten Stufe 2 mit Bedrohungsanalyse nach STRIDE. Ein Kontaktformular, das nur eine E-Mail schickt, bleibt bei Stufe 1. Was sich daraus für alles ergibt, gehört zur [gemeinsamen Grundlage (FR-PLAN-04)](FR-PLAN-04.md).

In einer Probe stammten 25 von 30 Regeln nicht von der Nutzerin. Sie machten drei Viertel jedes Pakets aus, und jede Behebung machte sie länger.
source: delegated
## Acceptance criteria
### AC-PLAN-04 – Abweichung nur mit Grund
```gherkin
Given ein Standard, von dem das Projekt abweicht
When man das Dokument des Fachs liest
Then steht der Grund dort.
```
### AC-PLAN-05 – Vorhandenes und Einfaches zuerst
```gherkin
Given ein vorhandenes Design, eine vorhandene Technik oder ein fertiges Produkt für die Aufgabe
When ein Fach entscheidet
Then behält oder nutzt es das Vorhandene, wenn es passt, und nimmt sonst die wenigsten gut gepflegten Teile
And stammen Versionen, Preise, Lizenzen und Grenzen aus einer aktuellen Quelle, nicht aus dem Gedächtnis.
```
### AC-PLAN-06 – Das Design zeigt den Gebrauch
```gherkin
Given ein Ablauf des nächsten Teils
When das Design fertig ist
Then hat der Mensch die wichtigste Ansicht als Bild oder Wegwerfseite gesehen, die nur Werte und Regeln aus dem Design benutzt
And ist er einmal um alles gebeten worden, was nur er hat und eine Ansicht zeigt, etwa Name, Logo, Kontakt und Texte; bis es da ist, steht ein gekennzeichneter Platzhalter
And steht alles, was er daran bemerken würde, in den Regeln, sodass jemand ohne das Bild dasselbe baut
And steht fest, was bei leerem Inhalt, bei Erfolg und bei einem Fehler erscheint und wie man etwas rückgängig macht.
```
### AC-PLAN-07 – Technik und Sicherheit sind vollständig genug zum Arbeiten
```gherkin
Given fertige Dokumente für Architektur und Sicherheit
When man sie liest
Then steht dort, wie man startet, testet, veröffentlicht und zurückkehrt und was später schwer zu ändern ist
And hat jede Bedrohung mit schwerer Folge eine prüfbare Maßnahme mit Quelle oder ein ausdrücklich angenommenes Risiko.
```
### AC-PLAN-33 – Zusage oder Technikregel
```gherkin
Given etwas, das für den Bau feststehen soll
When ein Fach es aufschreibt
Then ist es ein Kriterium, wenn die Nutzer es merken und sich darauf verlassen
And ist es nur dann eine Regel, wenn zwei Bauende sonst verschieden entscheiden und daraus Schweres oder sichtbar Uneinheitliches folgt oder ein Gesetz, eine Vorgabe oder ein Standard es verlangt
And enthält die Regel eine Pflicht und nennt das Ergebnis und woran man es sieht, nicht den Bauweg.
```
