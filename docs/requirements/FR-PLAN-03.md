# FR-PLAN-03 – Nur ausplanen, was als Nächstes gebaut wird
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Die Skills dürfen nur die nächste Etappe ausarbeiten, also den kleinsten Teil, den jemand sinnvoll nutzen kann.
## Beispiel
- **Schlecht:** Die Statistik für den Vorstand wird genau beschrieben, bevor jemand eine Stunde buchen kann.
- **Gut:** Geplant werden Buchen und Absagen. Unter „Später“ steht: „Statistik für den Vorstand“.
## Rationale
Wer alles vorab plante, kam nie zum Bauen. Eine Etappe darf mehrere Themen berühren: „Rechnung ansehen“ braucht Anmeldung und Rechnungen. Normalerweise läuft eine Etappe nach der anderen. Arbeiten mehrere Teams, dürfen es auf ihren Wunsch mehrere zugleich sein.
source: user, delegated
## Acceptance criteria
### AC-PLAN-08 – Späteres ist nur eine Zeile
```gherkin
Given ein Wunsch, der nicht zur nächsten Etappe gehört
When man die Dokumente liest
Then steht er nur als eine Zeile unter „Später“, mit Thema und bei einem Vertrag mit der Vertragsstelle.
```
### AC-PLAN-09 – Erst fertig, dann weiter
```gherkin
Given eine Etappe, die noch nicht fertig ist
When jemand die nächste planen will
Then nennt der Skill, was noch offen ist, und beginnt sie nicht, außer ein weiteres Team soll sie übernehmen.
```
### AC-PLAN-10 – Mehrere Teams kommen sich nicht in die Quere
```gherkin
Given zwei Etappen zugleich
When die zweite beginnt
Then gehört jedes Thema zu höchstens einer der beiden, und eine Änderung an der Grundlage stimmen beide ab
And ist vorher entschieden, was sie an gemeinsamer Grundlage brauchen, und wer ein belegtes Thema ändern will, gibt den Wunsch an dessen Etappe oder wartet.
```
### AC-PLAN-11 – Fertig heißt, das Ganze funktioniert
```gherkin
Given eine Etappe, deren Pakete alle fertig sind
When sie abgeschlossen werden soll
Then hat ein Unbeteiligter ihre Abläufe einmal über alle Pakete hinweg ausprobiert, auch mit dem schon früher Gebauten
And sind gefundene Verstöße behoben, und jedes nicht geprüfte Kriterium ist nachgeholt oder als Risiko angenommen.
```
