# FR-PACK-04 – Für nicht Prüfbares entscheidet ein Mensch
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Wenn ein Kriterium oder eine Regel hier niemand prüfen kann, muss das sichtbar ungeprüft bleiben, bis es jemand nachholt oder die Projektleitung das Risiko ausdrücklich annimmt.
## Beispiel
- **Schlecht:** Der Tester hat kein iPhone und hakt trotzdem alles ab.
- **Gut:** Im Paket steht „auf dem iPhone ungeprüft“. Die Projektleitung leiht ein iPhone oder sagt: „Das Risiko nehmen wir in Kauf.“
## Rationale
Oft fehlt ein Gerät, ein Browser oder ein Konto. Auch Regeln trifft das, etwa Sichern und Zurückspielen ohne passenden Server. Früher hielt das alles auf, oder das Paket galt still als geprüft. Ausgenommen sind [früh zu prüfende Schwierigkeiten (FR-PLAN-06)](FR-PLAN-06.md): Auf ihnen baut nichts auf, bevor sie bestanden sind.
source: user, delegated
## Acceptance criteria
### AC-PACK-13 – Das Bauen geht weiter
```gherkin
Given ein Paket, bei dem nur solche Kriterien oder Regeln offen sind
When es abgenommen wird
Then wird es ohne Meldung des Prüfskripts fertig, und jedes Ungeprüfte steht mit dem, was fehlt, im Paket und in der Übersicht
And ordnet es die Planung, nicht der Abnehmende, einem Klärungspaket für diese Person oder dieses Gerät zu; das Prüfskript nennt es, bis das geschehen ist
And bleibt am fertigen Paket stehen, was die Abnahme ergab: Ändert später jemand die Felder für Ausgang, Versuchenden oder Voraussetzungen, den eingesetzten Wortlaut oder welche Kriterien und Regeln als ungeprüft, gescheitert, Ausnahme oder mit bekanntem Mangel dastehen, meldet es das Prüfskript, bis es zurückgenommen oder das Paket neu abgenommen ist; die Begründungen dahinter darf man ergänzen.
```
### AC-PACK-26 – Ein Betroffener versucht es vor dem Ernstfall
```gherkin
Given das früheste Paket, das für sich allein schon nützt
When die Pakete geschnitten werden
Then gibt es ein Klärungspaket, in dem jemand, der diese Arbeit heute tut, seinen ärgerlichsten Fall mit eigenem Material wiederholt, in einem großen Projekt je Hauptrolle einer
And nennt das Prüfskript bei der Veröffentlichung jede Rolle ohne eigenen Versuch; ob das reicht, beurteilt ein Mensch, denn was eine Hauptrolle ist, steht in keinem Feld
And geht vorher nichts davon in den echten Gebrauch.
```
### AC-PACK-14 – Jemand entscheidet
```gherkin
Given ein ungeprüftes Kriterium oder eine ungeprüfte Regel am Ende der Etappe
When es niemand prüfen kann oder will
Then legt der Agent der Projektleitung die möglichen Folgen vor, und sie lässt es prüfen, ändert die Zusage oder nimmt das Risiko mit Grund an
And steht die Annahme sichtbar an derselben Stelle, und kein Agent trifft sie selbst.
```
### AC-PACK-15 – Hinaus geht nur, was nachweislich geprüft ist
```gherkin
Given der ganze Stand, der hinaus soll
When eine Veröffentlichung startet, auch eine automatische
Then lässt das Prüfskript sie nur zu, wenn für jedes Kriterium und jede Regel, nach der gebaut wurde, das letzte Ergebnis „geprüft“ lautet, mit dem heutigen Wortlaut, oder die Projektleitung das Risiko angenommen hat
And muss alles freigegeben, jedes Paket fertig, jeder gescheiterte Versuch beantwortet, jedes Risiko angenommen, und der Versuch des Betroffenen bestanden sein
And müssen mehrere Baupakete in einem einzigen Gesamtversuch zusammen ausprobiert sein; nach einem späteren Baupaket ist ein neuer nötig, der auf dem früheren aufbauen darf, und ein Versuch gilt erst, wenn alles fertig ist, was er voraussetzt
And nennt es jede Regel, die kein Paket geprüft hat, etwa eine reine Planungsregel; ob sie eingehalten ist, beurteilt ein Mensch
And hält alles, was es nicht lesen oder nicht vergleichen kann, die Veröffentlichung auf; es nennt jede Stelle
And gilt das immer für alles zusammen, eine einzelne Etappe geht nicht für sich hinaus
And sagt es dabei, dass es nur feste Felder gelesen hat; ob die Veröffentlichung sicher ist, entscheidet ein Mensch.
```
