# FR-PLAN-05 – Schwieriges finden und den Plan danach richten
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Bevor das Ziel feststeht, muss der Skill den echten Gebrauch aller Kernfunktionen, auch der späteren, auf versteckte Schwierigkeiten durchgehen und bei einem Fund den Plan ändern, notfalls auch das Ziel.
## Beispiel
- **Schlecht:** „Termine landen im Kalender“ klingt leicht. Viele Handys holen neue Termine aber erst nach Stunden, die Absage kommt zu spät.
- **Gut:** Der Skill merkt das vorher und plant zusätzlich eine Nachricht. Beim Thema „Hallenplan“ steht außerdem in Worten: „Geht früher: Verlässt ein Trainer den Verein, werden seine künftigen Buchungen frei.“
## Rationale
Frühere Pläne waren stimmig, aber nicht umsetzbar. Ein einfaches Wort wie „erkennt“ verdeckte ein ganzes Handwerk, und Risiken standen in Listen, ohne etwas zu ändern. Ein Fund ist, was eine Funktion kosten oder Fertiges umwerfen könnte. Zweimal wurde übersehen, dass jemand früher geht: Die Frage nannte drei Fälle zugleich, beantwortet wurde einer, und ein vergessener Fall sah genauso aus wie ein bedachter. In einer anderen Probe wurde ein Wunsch in derselben Nachricht verkleinert, in der nach dem Rettenden gefragt wurde; die Antwort hätte ihn gerettet, geändert wurde nichts. Je Anforderung beantwortet wären es bei 200 Anforderungen 1.400 Antworten, meist bloße Verweise. Der Fall betrifft ohnehin das ganze Thema: Wer geht, hinterlässt Buchungen, Schlüssel und offene Rechnungen zugleich.
source: user, delegated
## Acceptance criteria
### AC-PLAN-16 – Der echte Gebrauch wird durchgespielt
```gherkin
Given eine neue, geänderte oder beim Bauen gescheiterte Kernfunktion
When der Skill sie plant oder für später vormerkt
Then geht er sie Schritt für Schritt durch mit echten Daten, fremden Geräten und Diensten, mehreren Nutzern im selben Moment, besonderen Tagen und Zuständen wie Ferien oder Zeitumstellung und Menschen, die etwas vergessen, später dazukommen oder früher gehen
And hat je Thema der Etappe einmal jeder feste Fall eine eigene Antwort; für Späteres hält er aus denselben Fällen nur fest, was Schweres anrichten könnte. Die Fälle: später dazu, früher weg, zurück, zwei zugleich, unterbrochen oder wiederholt, nachträglich berichtigt, besonderer Tag oder besondere Menge; sie sagt in Worten, was dann geschieht, und nennt das Kriterium, das es regelt, oder warum der Fall nicht vorkommt
And nimmt das Prüfskript ohne diese Antworten keine Freigabe an und legt sie bei jeder Änderung einer Anforderung des Themas wieder vor
And prüft er, ob es dafür eigene Produkte gibt und ob sich Grenzen gegenseitig ausschließen.
```
### AC-PLAN-17 – Ein Fund ändert etwas
```gherkin
Given ein Fund
When der Rahmen der Etappe steht
Then ist er mit seiner Folge festgehalten: fertiges Produkt, anderer Weg, kleinerer Umfang, früher Versuch oder geänderte Zusage
And verschwindet keine Notiz über Schwieriges unbemerkt: Beim Sichern nennt das Prüfskript jede, die ohne Entsprechung wegfällt
And steht eine kleinere Schwierigkeit, die keinen Umbau verlangt, wenigstens als Kriterium in der Anforderung.
```
### AC-PLAN-18 – Kein unhaltbares Versprechen
```gherkin
Given Ziel und Zusagen nach der Suche
When man jede gegen die Funde hält
Then ist sie haltbar formuliert, und eine verbleibende Grenze steht direkt bei ihr, nicht nur im Gespräch
And verspricht sie nichts, was an einer offenen Frage, einem Versuch oder einer ungelösten schweren Schwierigkeit hängt, oder sie nennt diese Bedingung
And hat die Projektleitung einer geänderten Zusage zugestimmt.
```

### AC-PLAN-42 – Erst retten, dann verkleinern

```gherkin
Given ein Wunsch, den das Vorhaben so nicht halten kann
When der Skill ihn kleiner zusagt
Then hat er vorher gesucht, was ihn retten könnte, zuerst bei dem, was die Menschen schon tun, messen oder besitzen, und es der Projektleitung genannt
And steht bei der Zusage, was sie nicht bekommt, warum und was es dafür bräuchte; fehlt das Rettende, beanstandet es das Prüfskript, und die Freigabe zeigt es
And prüft er nach jeder Antwort, ob die Grenze noch nötig ist.
```
### AC-PLAN-19 – Früheres Scheitern zuerst verstehen
```gherkin
Given ein früherer Versuch an derselben Sache
When der Skill sie plant
Then hat er dessen Code auf allen Branches und die Mängel gelesen und nennt die Ursache; eine unbekannte Ursache zählt als Fund.
```
### AC-PLAN-20 – Ohne Fund kein Text
```gherkin
Given eine Kernfunktion ohne Fund
When man Gespräch und Dokumente liest
Then gibt es dazu weder Frage noch Bericht; nur die Antworten auf die festen Fälle stehen beim Thema, bei Text ohne Eingaben genügt eine Zeile für alle.
```
