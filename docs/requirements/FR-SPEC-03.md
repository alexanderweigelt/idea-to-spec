# FR-SPEC-03 – Ändern ist der Normalfall, ein Weg für alle Fächer
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Wenn sich in irgendeinem Fach etwas ändert, auch mitten in einer Etappe oder nach der Veröffentlichung, muss das zuständige Fach die Änderung an ihrer Stelle einarbeiten und nur das Betroffene angepasst, geprüft und freigegeben werden.
## Rationale
Die Spezifikation lebt so lange wie das Produkt: Anforderungen kommen hinzu, fallen weg oder wandern, Design, Sicherheit und Architektur ändern sich. Ein Auftrag zur Änderung gilt als Freigabe genau dieser Änderung (delegated). Für Pakete gibt es [eine Tabelle je nach Stand (FR-SPEC-11)](FR-SPEC-11.md).
source: user
## Acceptance criteria
### AC-SPEC-06 – Unbetroffenes bleibt unverändert
```gherkin
Given eine bestehende Spezifikation und eine Änderung
When sie eingearbeitet ist
Then sind alle davon nicht betroffenen Dokumente und Freigaben unverändert.
```
### AC-SPEC-36 – Kleine Änderung, kleiner Vorgang
```gherkin
Given eine Änderung, die nur ein Fach betrifft
When dessen Skill sie einarbeitet
Then passt er in einem Gespräch das Dokument und die betroffenen Pakete an, und kein weiterer Skill ist nötig.
```
### AC-SPEC-37 – Betroffenes zuerst nennen
```gherkin
Given eine Änderung, die weitere Fächer, eine Vorgabe oder das größte Risiko berührt
When sie eingearbeitet wird
Then nennt der Skill zuerst alles Betroffene mit ID, und die gemeinsame Prüfung löst nur das; ein berührtes Risiko wird neu bewertet.
```
### AC-SPEC-16 – Folgen brauchen Zustimmung
```gherkin
Given eine Änderung oder Folge für Umfang, Kosten, Machbarkeit oder Richtung, die die Projektleitung nicht selbst verlangt hat
When man die betroffene Anforderung liest
Then steht sie auf „draft“, bis die Projektleitung zugestimmt hat.
```
### AC-SPEC-41 – Neues mitten in der Etappe
```gherkin
Given eine neue Anforderung mitten in einer Etappe
When der Skill sie aufnimmt
Then empfiehlt er „Later“ oder jetzt und nennt, was dafür weichen muss, wenn die Etappe zu groß würde.
```
