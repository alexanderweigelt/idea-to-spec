# FR-SPEC-01 – Gemeinsame Prüfung vor den Arbeitspaketen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Bevor Arbeitspakete entstehen, muss ein Prüf-Skill Widersprüche, Lücken und offene Fragen aller Fächer mit ID auflisten und in allen betroffenen Dokumenten lösen, und zwar gemeinsam mit der Projektleitung, was Umfang, Kosten, Machbarkeit oder Richtung ändert, und sonst selbst, statt sie an die Fach-Skills zurückzugeben.
## Rationale
Früher brauchten 12 Befunde vier Fachläufe, und jeder Lauf erzeugte neue Fragen. Nur hier darf ein Skill Inhalte mehrerer Fächer ändern. Alle Fachverantwortlichen können teilnehmen.
source: user
## Acceptance criteria
### AC-SPEC-01
```gherkin
Given eine Spezifikation mit einem Widerspruch
When der Prüf-Skill läuft
Then listet er den Widerspruch mit ID.
```
### AC-SPEC-02
```gherkin
Given eine Spezifikation mit einer Lücke
When der Prüf-Skill läuft
Then listet er die Lücke mit ID.
```
### AC-SPEC-14
```gherkin
Given ein gelöster Befund
When der Prüf-Skill ihn abschließt
Then hat er die betroffenen IDs in allen Dokumenten gesucht und seine Änderung im selben Lauf erneut geprüft, auch auf Sicherheitsfolgen.
```
### AC-SPEC-15
```gherkin
Given eine Frage, die nur ein Versuch klären kann
When die Prüfung endet
Then bleibt sie als einzige Art von Frage offen und wird ein Klärungspaket.
```
### AC-SPEC-25
```gherkin
Given ein Befund, dessen Lösung aus Vorgaben, Standards oder früheren Entscheidungen folgt
When der Prüf-Skill ihn bearbeitet
Then löst er ihn selbst mit Quelle „delegated“ und nennt am Ende nur die Anzahl und die betroffenen IDs.
```
## Failure cases in real use
- Prüfschleife zwischen den Fächern → [AC-SPEC-14](#ac-spec-14)
## References
[FR-FLOW-06](FR-FLOW-06.md), [FR-WP-05](FR-WP-05.md)
