# FR-PLAN-05 – Schwieriges finden und den Plan danach richten
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Bevor es Kriterien gibt, muss der Skill erfahren, wie es heute zugeht und was dabei schiefging, vom schweren Schaden rückwärts suchen, wie es trotz des Plans dazu käme, den Alltag mit dem Produkt zusammenhängend durchspielen, auch mit den späteren Funktionen, und bei einem Fund den Plan ändern, notfalls auch das Ziel.
## Beispiel
- **Schlecht:** „Termine landen im Kalender“ klingt leicht. Viele Handys holen neue Termine aber erst nach Stunden, die Absage kommt zu spät.
- **Gut:** Der Skill bittet zuerst: „Erzählen Sie mir, wie das letzte Training ausfiel, vom ersten Moment bis zum letzten.“ Er hört, dass zwei Familien vor der Halle standen, und schreibt den Nachmittag mit dem Produkt auf: „15:10 sagt der Trainer ab. 15:30 steigen die Eltern ins Auto: Sie wissen es durch eine Nachricht.“
- **Schlecht:** „Zwei buchen dieselbe Stunde: Der Zweite bekommt eine Meldung.“ Das Kriterium gab es schon, der Fall wurde dazu passend erzählt.
- **Gut:** „Die Halle ist doppelt vergeben, und niemand hat es rechtzeitig gemerkt. Wie kam es dazu?“ So kommt heraus: Der Hausmeister hat sie am Telefon an eine Schule vergeben, und im Plan steht davon nichts.
## Rationale
Frühere Pläne waren stimmig, aber nicht umsetzbar. Ein einfaches Wort wie „erkennt“ verdeckte ein ganzes Handwerk, und Risiken standen in Listen, ohne etwas zu ändern. Ein Fund ist, was eine Funktion kosten oder Fertiges umwerfen könnte. Mehrfach fehlte danach trotzdem etwas Schweres, in jedem Vorhaben an einer anderen Stelle, und jede Verlängerung der Frageliste half nur beim letzten Mal. Der Grund: Die Dokumente sind nach Funktionen geordnet, die Menschen leben in Tagen. Was zwischen zwei Funktionen geschieht, hatte keinen Platz, niemand hatte nach dem heutigen Ablauf gefragt, und ob wirklich durchgespielt wurde, sah man nirgends. Deshalb steht der echte Tag jetzt als lesbarer Text im Dokument, und wer ihn lebt, berichtigt ihn. Das Prüfskript sieht nur, ob er vollständig ist, nicht ob er stimmt.

Ein schwächeres Modell übersah danach immer noch Schweres, obwohl die Tage ausgeführt waren. Sie entstanden zusammen mit den Kriterien, und jede Zeile endete mit einer Kennung: So bestätigt ein Tag, was schon geplant ist, und für eine Lücke ist keine Zeile da. Ein später Warnhinweis galt als Lösung, spätere Abläufe prüfte niemand, und dass nach Land, Geld oder Wünschen nicht gefragt worden war, fiel nicht auf. Deshalb beginnt die Suche jetzt beim Schaden, der für jedes Vorhaben derselbe ist, und endet mit einem Angriff auf die eigene Lösung. Ein Nachteil bleibt: Wer plant, greift sich selbst an, und was er über das Fach nicht weiß und nicht nachschlägt, findet auch diese Suche nicht.
source: user, delegated
## Acceptance criteria
### AC-PLAN-16 – Der echte Gebrauch wird durchgespielt
```gherkin
Given eine neue, geänderte oder beim Bauen gescheiterte Kernfunktion
When der Skill sie plant
Then bittet er zuerst ohne Auswahlmöglichkeiten darum, das letzte Mal zu erzählen: wer was tat und was schiefging
And schreibt er je Ablauf einen echten Tag mit dem Produkt auf, mit Uhrzeiten vom ersten Anlass, bis alle haben, was sie wollten, und für jede Rolle ihren eigenen Tag über alle Funktionen: was sie tut, weiß und als Nächstes braucht
And zeigt er den Tag als kurze Geschichte und fragt, ob es so zugeht, wer wen vertritt, was fehlt und was man sich wünscht
And nennt jeder Schritt das Kriterium, das ihn regelt, oder wer sich außerhalb des Produkts darum kümmert
And hat alles, was heute schiefgeht, eine Antwort: Kriterium, spätere Funktion, offene Frage oder wer es außerhalb regelt
And ist derselbe Tag einmal mit jedem festen Fall gestört: später dazu, früher weg, zurück, zwei zugleich, unterbrochen oder wiederholt, nachträglich berichtigt oder rückgängig gemacht, auch lange nach dem Abschluss, besonderer Tag oder besondere Menge; die Antwort sagt in Worten, was dann geschieht, und mehrere Fälle teilen sich eine Zeile nur, wenn sie nicht eintreten können; „wie an einem anderen Tag“ ist keine Antwort, denn dahinter verschwand Schweres
And nimmt das Prüfskript keine Freigabe an, solange ein Thema der Etappe in keinem vollständigen Tag vorkommt, und legt den Tag bei jeder Änderung einer Anforderung seiner Themen wieder vor
And schlägt er einmal nach, was fertige Produkte dieses Fachs regeln, worüber ihre Nutzer klagen und welche Regeln im Land des Vorhabens gelten, und prüft, ob sich Grenzen gegenseitig ausschließen.
```
### AC-PLAN-44 – Vom Schaden rückwärts, bevor es Kriterien gibt
```gherkin
Given eine Etappe, zu der erzählt wurde, wie es heute zugeht
When der Skill das erste Kriterium schreiben will
Then steht schon zu jeder Art von Schwerem aus der gemeinsamen Gewichtung eine Geschichte da: Es ist passiert, und niemand hat es rechtzeitig gemerkt; sie reicht über alle Abläufe, auch spätere, und nennt möglichst zwei davon oder etwas außerhalb des Produkts
And hat die Projektleitung gesagt, was davon schon einmal oder beinahe passiert ist
And endet jede Geschichte nach den Kriterien damit, was den Schaden vorher verhindert und womit der Skill versucht hat, diese Lösung zu umgehen; was ihn nur nachträglich zeigt, gilt als kleinere Zusage und wird vorgelegt
And genügt für Arten, die nicht vorkommen können, eine gemeinsame Zeile mit dem Grund
And gibt das Prüfskript vorher keine Nummer für eine Anforderung oder ein Kriterium aus und nimmt ohne vollständige Geschichten keine Freigabe der Etappe an.
```
### AC-PLAN-45 – Kein späterer Ablauf verschwindet
```gherkin
Given eine spätere Funktion, die das Ziel braucht
When eine Etappe geplant wird
Then steht zu ihrem Thema, wie es heute zugeht und was schiefging, sonst nimmt das Prüfskript keine Freigabe an
And verlangt es dafür weder Schritte noch Rollen noch Störungen; was dort Schweres geschehen kann, steht nur bei der Funktion unter „Später“.
```
### AC-PLAN-17 – Ein Fund ändert etwas
```gherkin
Given ein Fund
When der Rahmen der Etappe steht
Then ist er mit seiner Folge festgehalten: fertiges Produkt, anderer Weg, kleinerer Umfang, früher Versuch oder geänderte Zusage
And verschwindet keine Notiz über Schwieriges: Das Prüfskript sichert erst, wenn zu jeder wegfallenden gesagt ist, welche Kennung sie jetzt trägt oder warum sie nicht mehr gilt
And steht bei jeder Gefahr, die unter „Später“ vermerkt ist, warum sie mit dem, was jetzt gebaut wird, noch nicht eintreten kann; sonst ist sie ein Fund dieser Etappe
And steht eine kleinere Schwierigkeit, die keinen Umbau verlangt, wenigstens als Kriterium in der Anforderung.
```
### AC-PLAN-18 – Kein unhaltbares Versprechen
```gherkin
Given Ziel und Zusagen nach der Suche
When man jede gegen die Funde hält
Then gilt jeder Satz des Ziels an jedem Schritt der echten Tage und für jede Rolle, und eine verbleibende Grenze steht direkt bei ihr, nicht nur im Gespräch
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
Then gibt es dazu weder Frage noch Bericht; nur der echte Tag und die Geschichten stehen da, bei einer kleinen Seite sind das wenige Zeilen, für alle Störungen eine und für alles Unmögliche eine.
```
