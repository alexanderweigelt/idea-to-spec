# FR-PLAN-08 – Gemeinsame Prüfung und eine Freigabe
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Bevor Arbeitspakete für eine Etappe entstehen, muss eine gemeinsame Prüfung Widersprüche und Lücken zwischen den Fächern lösen und die Projektleitung die Etappe freigeben.
## Beispiel
- **Schlecht:** Das Design zeigt einen Knopf „Absage zurücknehmen“, die Technik löscht abgesagte Termine sofort. Beim Bauen fällt es auf.
- **Gut:** Die Prüfung findet das vorher. Die Projektleitung liest danach eine Seite und sagt Ja.
## Rationale
Jedes Fach sieht nur sein Stück. Nur dieser Schritt darf Inhalte mehrerer Fächer ändern, mit Zustimmung der Verantwortlichen, wenn sich ihre Zusagen ändern. Vollständig heißt nicht lückenlos: In einer Probe halfen von 28 gemeldeten Stellen etwa acht, und das Ausarbeiten der übrigen brachte neue Mängel. Deshalb liest nur eine unbeteiligte Person oder ein unbeteiligter Agent. In einer anderen Probe wuchs eine Regel nach jedem Lesefund weiter, von 198 auf 474 Wörter, und gab der Abnahme jedes Mal neue Ränder. Und bei allen 30 Regeln stand die Zustimmung der Projektleitung, obwohl sie kaum eine gesehen hatte.
Eine eingebaute Abschwächung des Ziels fiel zwei Lesern nicht auf: Sie sahen nur den neuen Satz und hatten nichts zum Vergleichen.
In einer weiteren Probe wurde die Etappe schon nach den Anforderungen freigegeben. Jeder Fund der Fächer danach war eine Änderung an Freigegebenem und brauchte eine eigene Seite, zusammen las die Projektleitung doppelt so viel wie nötig.

In einer Probe brachten die Korrekturen nach dem Lesen mindestens vier der sechs größten Fehler erst hinein, denn danach las niemand mehr. Eine zweite Lesung kostet mehr als ein Viertel der ganzen Planung. Deshalb rechnet nach, wer ändert, und nur an dem, was er geändert hat.

Eine Zeit lang zeigte eine zweite Seite nur die Unterschiede zur ersten, und ein „Ja, aber“ galt ohne neue Seite. Dabei rutschten Einschränkungen und ungesehene Sätze durch. Jetzt gibt es nur eine vollständige Seite. Das kostet beim „Ja, aber“ ein zweites Lesen.

source: user, delegated
## Acceptance criteria
### AC-PLAN-29 – Widersprüche sind gelöst
```gherkin
Given eine Etappe, deren Fächer fertig sind
When die Prüfung endet
Then ist kein Widerspruch und keine schädliche Lücke mehr offen, auch nicht zur gemeinsamen Grundlage und zu anderen laufenden Etappen
And hat der Skill Eindeutiges selbst gelöst und nur vorgelegt, was Umfang, Kosten, Machbarkeit oder Richtung ändert.
```
### AC-PLAN-30 – Ein Unbeteiligter liest einmal
```gherkin
Given eine geprüfte Etappe
When die Freigabe ansteht
Then hat jemand ohne Vorwissen sie einmal mit dem Blick von Entwickler und Tester gelesen, notfalls in einem neuen Gespräch
And hat er nur gemeldet, wo Schweres geschehen könnte oder zwei Leute im gewöhnlichen Gebrauch verschieden urteilen würden, das Schlimmste zuerst, dazu immer, auch wenn es harmlos ist, wo ein Satz mehr oder weniger sagt als die Worte in seiner Quelle und wo er etwas voraussetzt, das er nicht nennt, etwa „wie üblich“
And hat er für jede Rolle einen ganzen Tag allein aus Kriterien und Regeln durchlebt, bevor er die Tage der Planung sah, und gemeldet, wo jemand nicht weiterkommt oder den Nutzen nicht hat, obwohl alles erfüllt ist
And hat er nachgerechnet, wo zwei Kriterien dasselbe berühren, und beurteilt, ob jede Regel überall gilt, wo ihr Text es behauptet
And hat er zu jedem Ding, mit dem das Produkt umgeht, dieselben fünf Fragen gestellt wie später die Abnahme
And ist ein schwerer Fund als Kriterium oder Beispiel gelöst, nicht als längere Regel, ist nicht Schweres, das zwei Leute verschieden beurteilen, im vorhandenen Satz eindeutig gemacht, und das Übrige ohne neuen Text entfallen
And ist danach jeder geänderte oder neue Satz an einem durchgerechneten Beispiel gegen alle gehalten, die denselben Betrag, Zustand, dasselbe Recht oder dieselbe Person berühren, ohne zweite Lesung.
```
### AC-PLAN-31 – Freigabe auf einer Seite
```gherkin
Given die Bitte um Freigabe
When die Projektleitung sie liest
Then stehen Ziel, Umfang und Ausschlüsse dort im Wortlaut des Dokuments, das Ziel neben ihren eigenen Worten, sodass eine Abschwächung auffällt
And steht alles, was sie damit freigibt, im vollen Wortlaut da: Ziel, Etappe, Vorgaben, Risiken und jede Anforderung mit ihren Kriterien und dem Ziel jedes Verweises auf eigenes Material, geordnet unter deren Titeln, ohne Kennungen und Formatwörter, neben ihren eigenen Worten
And stellt das Prüfskript diese Seite aus den Dokumenten zusammen; der Skill sendet sie unverändert, übersetzt nur die Beschriftungen und ergänzt Anrede und Schlussfrage
And ist an Ort und Stelle gekennzeichnet, was niemand gesagt hat: als Annahme, wenn ein Irrtum schadet oder kostet, sonst als Zusatz
And sieht sie in derselben einzigen Nachricht ungelöste schwere Schwierigkeiten, je spätere Funktion in einer Zeile, Grenzen der Zusagen, noch nicht angenommene Risiken, offene Fragen als Fragen und jede seit ihrer letzten Zustimmung geänderte Zusage oder Änderung am Ziel, bisher und künftig; fiel die unbeteiligte Lesung aus, steht auch das da
And erfährt sie in einem Satz, was die Fächer selbst entschieden haben, und einzeln, was sie davon im Ergebnis bemerkt, bezahlt, laufend pflegen muss oder später schwer ändern kann
And gilt ihr Ja nur für diesen Wortlaut: Was nicht darauf steht, ist nicht freigegeben; findet das Prüfskript in einem der Dokumente etwas an einer Stelle, die niemand liest, gibt es weder Seite noch Freigabe; und hat sich seitdem etwas davon geändert, trägt das Prüfskript nichts ein
And ändert ein „Ja, aber“ zuerst das Dokument; danach bekommt sie eine neue vollständige Seite, und die Anrede sagt, was daran anders ist
And erscheint nicht noch einmal, was sie früher schon freigegeben hat und was gleich geblieben ist.
```
### AC-PLAN-43 – Eine Freigabe je Etappe, am Ende

```gherkin
Given eine Etappe, deren Fächer noch nicht alle fertig sind
When jemand sie freigeben lassen will
Then lehnt das Prüfskript ab und nennt, was noch fehlt; bis dahin genügen die Antworten im Gespräch
And hält ein Fach, das auf eine Auskunft wartet, die Freigabe nicht auf.
```

### AC-PLAN-32 – Ohne Freigabe keine Baupakete
```gherkin
Given eine Etappe ohne Freigabe oder mit einer offenen schädlichen Lücke
When der Skill für Arbeitspakete startet
Then sagt er, was fehlt, und legt keine Pakete zum Bauen an.
```
