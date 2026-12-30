# FR-SPEC-01 – Gemeinsame Prüfung vor den Arbeitspaketen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Bevor die Pakete einer Etappe entstehen, muss ein Prüf-Skill ihre Widersprüche, Lücken und offenen Fragen aller Fächer mit ID auflisten und in allen betroffenen Dokumenten lösen, und zwar gemeinsam mit der Projektleitung, was Umfang, Kosten, Machbarkeit oder Richtung ändert, und sonst selbst, statt sie an die Fach-Skills zurückzugeben.
## Rationale
Früher brauchten 12 Befunde vier Fachläufe, und jeder Lauf erzeugte neue Fragen. Nur hier darf ein Skill Inhalte mehrerer Fächer ändern. Alle Fachverantwortlichen können teilnehmen.
source: user
## Acceptance criteria
### AC-SPEC-01 – Widersprüche und Lücken finden
```gherkin
Given eine Etappe mit einem Widerspruch, auch zwischen Vorgaben, die im selben Moment gelten, oder einer Lücke
When der Prüf-Skill läuft
Then listet er sie mit ID.
```
### AC-SPEC-14 – Lösung überall eintragen und nachprüfen
```gherkin
Given ein gelöster Befund
When der Prüf-Skill ihn abschließt
Then hat er die betroffenen IDs in allen Dokumenten gesucht und seine Änderung im selben Lauf einmal erneut geprüft, auch auf Sicherheitsfolgen.
```
### AC-SPEC-25 – Eindeutiges selbst lösen
```gherkin
Given ein Befund, dessen Lösung aus Vorgaben, Standards oder früheren Entscheidungen folgt
When der Prüf-Skill ihn bearbeitet
Then löst er ihn selbst mit Quelle „delegated“ und nennt am Ende nur die Anzahl und die betroffenen IDs.
```
## Failure cases in real use
- Frage nur durch einen Versuch klärbar → [Riskantes sofort erproben (FR-WP-04)](FR-WP-04.md)
