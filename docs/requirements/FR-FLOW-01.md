# FR-FLOW-01 – Reihenfolge der Fächer
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Die Skills müssen in dieser Reihenfolge arbeiten: Anforderungen, Recht (nur bei personenbezogenen Daten, fremden Inhalten oder Diensten Dritter), Design (nur mit Benutzeroberfläche), Architektur, Sicherheit, gemeinsame Prüfung, Arbeitspakete, Agentenregeln.
## Rationale
Jedes Fach baut auf den Dateien der vorherigen auf. Sicherheit kommt nach den anderen Fächern, weil sie diese prüft. Die Reihenfolge gilt je Etappe ([Planen in Etappen (FR-FLOW-08)](FR-FLOW-08.md)). Ab der zweiten arbeiten nur die Fächer, für die sich etwas ändert.
source: user
## Acceptance criteria
### AC-FLOW-01 – Reihenfolge steht im README
```gherkin
Given das README
When man es liest
Then nennt es auf einer Seite die Reihenfolge und je Skill, wofür er da ist.
```
### AC-FLOW-10 – Unnötiges Fach auslassen
```gherkin
Given ein Fach, dessen Bedingung nicht zutrifft
When der nächste Skill startet
Then wird es ohne Nachteil ausgelassen und der Grund genannt.
```
## Failure cases in real use
- Schritt übersprungen → [Fehlende Voraussetzungen werden erkannt (FR-USE-01)](FR-USE-01.md)
