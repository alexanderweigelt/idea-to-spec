# FR-FLOW-11 – Versteckte Schwierigkeiten finden und den Plan danach richten
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Bevor eine Kernfunktion geplant wird, muss die KI sie auf versteckte Schwierigkeiten prüfen und bei einem Treffer den Plan ändern.
## Rationale
Frühere Pläne waren in sich stimmig, aber so nicht umsetzbar. Ein einfaches Wort verdeckte ein ganzes Handwerk, und Risiken standen in Listen, ohne etwas zu ändern. Geprüft wird jede Kernfunktion der Etappe, auch jede später hinzukommende, geänderte oder beim Bauen gescheiterte. Sechs Warnzeichen helfen dabei (delegated):

1. Für das Verb gibt es eigene Produkte, etwa „erkennt“, „gleicht ab“ oder „importiert“.
2. Das Ergebnis hängt an etwas, das niemand im Projekt steuert: Gerät, fremder Dienst, echte Daten, Verhalten von Menschen.
3. Die Prüfung könnte bestehen, und der Nutzer hätte trotzdem nichts davon.
4. Belegt ist es nur mit sauberen Beispielen oder Attrappen.
5. Zum ersten Mal echt ausprobiert wird es, wenn schon anderes darauf aufbaut.
6. Es ist schon einmal gescheitert.

Ein Zeichen zählt nur als Treffer, wenn ein Scheitern eine Funktion kosten oder Fertiges umwerfen würde. Sonst träfe es fast jede Funktion. Die KI denkt und schlägt selbst nach. Der Mensch erfährt nur, was sich dadurch ändert.
source: user, delegated
## Acceptance criteria
### AC-FLOW-29 – Jede Kernfunktion wird durchgegangen
```gherkin
Given eine neue oder geänderte Kernfunktion, in der ersten Planung oder später
When die KI sie plant
Then ist sie den Ablauf im echten Gebrauch Schritt für Schritt durchgegangen und hat die sechs Warnzeichen geprüft.
```
### AC-FLOW-30 – Ohne Treffer kein Text
```gherkin
Given eine Kernfunktion ohne Warnzeichen
When man Gespräch und Dokumente liest
Then gibt es dazu weder eine Frage noch einen Text
And genügt für eine Etappe ganz ohne Treffer eine einzige Zeile mit dem Grund.
```
### AC-FLOW-31 – Ein Treffer ändert den Plan
```gherkin
Given eine Kernfunktion mit Treffer
When der Rahmen der Etappe steht
Then ist der Plan geändert: ein fertiges Produkt statt Eigenbau, ein kleinerer Umfang, eine frühe Prüfung unter echten Bedingungen oder ein Versuch vor allem anderen
And steht diese Folge mit dem schwierigen Alltagsfall unter „Risks“
And meldet das Prüfskript einen Eintrag ohne solche Folge und gibt die Etappe nicht frei.
```
### AC-FLOW-32 – Früherer Versuch zuerst
```gherkin
Given ein früherer Versuch an derselben Sache
When die KI sie plant
Then hat sie vorher dessen Code auf allen Branches und die Beschreibung der Mängel gelesen und die Ursache des Scheiterns benannt
And gilt eine unbekannte Ursache als Treffer, den erst ein Versuch klärt.
```
### AC-FLOW-33 – Fragen nur nach dem, was der Mensch allein weiß
```gherkin
Given eine Kernfunktion mit Treffer
When die KI den Menschen dazu fragt
Then nur nach den Bedingungen im echten Einsatz, nach früheren Versuchen, von denen das Projekt nichts zeigt, oder ob ihm reicht, was beim Scheitern übrig bliebe.
```
### AC-FLOW-34 – Auch eine Lösung kann schwierig sein
```gherkin
Given eine Lösung eines Fachs, die selbst ein Warnzeichen zeigt, oder Grenzen, die gemeinsam gelten, etwa Größe und Schärfe
When das Fach sie festhält
Then hat es die Grenzen gegeneinander gerechnet und die Schwierigkeit wie jeden anderen Treffer behandelt.
```
## Failure cases in real use
- Schwierigkeit zeigt sich erst beim Bauen → [Zurück in die Planung (FR-WP-09)](FR-WP-09.md)
