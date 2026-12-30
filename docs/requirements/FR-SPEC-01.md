# FR-SPEC-01 – Gemeinsame Prüfung vor den Arbeitspaketen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Bevor die Pakete einer Etappe entstehen, muss ein Prüf-Skill Widersprüche, Lücken und offene Fragen aller Fächer finden und lösen.
## Rationale
Was Umfang, Kosten, Machbarkeit oder Richtung ändert, entscheidet die Projektleitung, den Rest der Skill. Er gibt nichts an die Fach-Skills zurück. Für alles, was erst danach auffällt, beim Schneiden wie beim Bauen, gibt es unten genau einen Weg.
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
### AC-SPEC-50 – Zwei Unbeteiligte lesen vor der Freigabe
```gherkin
Given eine Etappe, deren Befunde gelöst sind
When die Freigabe ansteht
Then hat ein Unbeteiligter sie als Entwickler und einer als Tester gelesen, je einmal
And ist jede Stelle, an der einer raten müsste, als Befund gelöst
And steht das bei der Freigabe, sonst legt das Prüfskript die Etappe nicht zum Schneiden frei.
```
### AC-SPEC-51 – Ein Weg für später Bemerktes
```gherkin
Given etwas, das nach der Freigabe fehlt oder unklar ist
When jemand beim Schneiden oder Bauen darauf stößt
Then steht Kleines als markierte Annahme im zuständigen Dokument, und die Arbeit geht weiter
And löst die gemeinsame Prüfung, was Umfang, Kosten, Machbarkeit oder Richtung ändert.
```
## Failure cases in real use
- Frage nur durch einen Versuch klärbar → [Riskantes sofort erproben (FR-WP-04)](FR-WP-04.md)
