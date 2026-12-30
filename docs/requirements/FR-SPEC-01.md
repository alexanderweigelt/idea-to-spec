# FR-SPEC-01 – Gemeinsame Prüfung vor den Arbeitspaketen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Bevor die Pakete einer Etappe entstehen, muss ein Prüf-Skill Widersprüche, Lücken und offene Fragen aller Fächer finden und lösen.
## Rationale
Was Umfang, Kosten, Machbarkeit oder Richtung ändert, entscheidet die Projektleitung, den Rest der Skill. Er gibt nichts an die Fach-Skills zurück.
Vollständig heißt nicht lückenlos: In der sechsten Probe meldeten zwei Leser 28 Stellen zum ersten Paket. Etwa 8 halfen. Das Ausarbeiten der übrigen verlängerte den Text um ein Viertel und brachte die beiden einzigen Mängel.
Früher brauchten 12 Befunde vier Fachläufe, und jeder Lauf erzeugte neue Fragen. Nur hier darf ein Skill Inhalte mehrerer Fächer ändern. Alle Fachverantwortlichen können teilnehmen.
source: user, delegated (Lesung und Freiheit des Bauenden)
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
And hat jeder die schädlichen Stellen gemeldet, die schlimmste zuerst, je mit dem Schaden
And zählt nur, wo zwei Leute ein Kriterium verschieden beurteilen würden, Daten verloren gehen oder das Ergebnis unbrauchbar wird
And steht das bei der Freigabe, sonst legt das Prüfskript die Etappe nicht zum Schneiden frei.
```
### AC-SPEC-51 – Ein Weg für später Bemerktes
```gherkin
Given etwas, das nach der Freigabe fehlt oder unklar ist
When jemand beim Schneiden oder Bauen darauf stößt
Then entscheidet es, wer baut, ohne es festzuhalten, solange es niemandem schadet
And steht es als markierte Annahme im zuständigen Dokument, wenn zwei Leute ein Kriterium sonst verschieden beurteilen würden, Daten verloren gingen oder das Ergebnis unbrauchbar würde
And löst die gemeinsame Prüfung, was Umfang, Kosten, Machbarkeit oder Richtung ändert.
```
### AC-SPEC-52 – Prüfung nach Abbruch fortsetzen
```gherkin
Given gelöste Befunde vor der Lesung durch Unbeteiligte
When ein neuer Agent weitermacht
Then findet er den gesicherten Stand und den Vermerk, dass als Nächstes gelesen wird, und beginnt dort
And steht keine ältere Freigabe der Etappe mehr da.
```
### AC-SPEC-53 – Geänderte Kriterien werden vorgelegt
```gherkin
Given Kriterien, die die gemeinsame Prüfung geändert hat
When sie um Freigabe bittet
Then zeigt sie jedes mit altem und neuem Wortlaut.
```
## Failure cases in real use
- Kriterien bestehen, ohne dass es dem Nutzer hilft → [Kriterien messen den Nutzen (FR-SPEC-14)](FR-SPEC-14.md)
- Frage nur durch einen Versuch klärbar → [Riskantes sofort erproben (FR-WP-04)](FR-WP-04.md)
