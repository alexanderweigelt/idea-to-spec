# FR-PLAN-08 – Gemeinsame Prüfung und eine Freigabe
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Bevor Arbeitspakete für eine Etappe entstehen, muss eine gemeinsame Prüfung Widersprüche und Lücken zwischen den Fächern lösen und die Projektleitung die Etappe freigeben.
## Beispiel
- **Schlecht:** Das Design zeigt einen Knopf „Absage zurücknehmen“, die Technik löscht abgesagte Termine sofort. Beim Bauen fällt es auf.
- **Gut:** Die Prüfung findet das vorher. Die Projektleitung liest danach eine Seite und sagt Ja.
## Rationale
Jedes Fach sieht nur sein Stück. Nur dieser Schritt darf Inhalte mehrerer Fächer ändern, mit Zustimmung der Verantwortlichen, wenn sich ihre Zusagen ändern. Vollständig heißt nicht lückenlos: In einer Probe halfen von 28 gemeldeten Stellen etwa acht, und das Ausarbeiten der übrigen brachte neue Mängel. Deshalb liest nur eine unbeteiligte Person oder ein unbeteiligter Agent.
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
And hat er nur gemeldet, wo Leute verschieden urteilen würden, Daten verloren gingen oder das Ergebnis unbrauchbar wäre, das Schlimmste zuerst.
```
### AC-PLAN-31 – Freigabe auf einer Seite
```gherkin
Given die Bitte um Freigabe
When die Projektleitung sie liest
Then sieht sie in einer einzigen kurzen Nachricht Zweck, Umfang, Ausschlüsse, Grenzen der Zusagen, offene Risiken, wichtige Annahmen und jede seit ihrer letzten Zustimmung geänderte Zusage; fiel die unbeteiligte Lesung aus, steht auch das da
And gilt ihr Ja nur dafür: Was sie nicht gesehen hat, vor allem ältere Annahmen, bleibt offen, und das Prüfskript nennt es.
```
### AC-PLAN-32 – Ohne Freigabe keine Baupakete
```gherkin
Given eine Etappe ohne Freigabe oder mit einer offenen schädlichen Lücke
When der Skill für Arbeitspakete startet
Then sagt er, was fehlt, und legt keine Pakete zum Bauen an.
```
