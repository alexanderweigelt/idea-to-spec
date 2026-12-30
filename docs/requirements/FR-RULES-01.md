# FR-RULES-01 – Eigener Skill für Agentenregeln
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Ein eigener Skill muss als letzter Schritt alle AGENTS.md des Zielprojekts anlegen und pflegen.
## Rationale
Kein anderer Skill ändert sie. Es gibt eine im Hauptordner und weitere nur in Ordnern, die eigene Regeln brauchen.
Anerkannte Mittel statt eigener Regeldokumente. AGENTS.md ist agentenneutral und englisch. Liest ein Werkzeug sie nicht, verweist dessen eigene Datei darauf. Branch-, Merge- und Abnahmeregeln übernimmt der Skill vom Projekt; ohne Vorgabe gelten ein Branch und ein Pull Request je Paket; bei autonomer Arbeit darf auch ein anderer Agent als der Autor abnehmen, dafür genügt eine frische Sitzung.
source: user
## Acceptance criteria
### AC-RULES-01 – Richtige Datei sofort finden
```gherkin
Given ein Agent oder Mensch ohne Vorwissen und eine Aufgabe
When er die AGENTS.md im Hauptordner liest
Then weiß er, welche Datei er für diese Aufgabe braucht und welche nicht.
```
### AC-RULES-02 – Gewachsene Regeln aufräumen
```gherkin
Given ein Projekt mit gewachsenen AGENTS.md
When der Skill läuft
Then schlägt er vor, was zusammengelegt, ersetzt oder gestrichen wird, und ändert es nach Zustimmung.
```
### AC-RULES-09 – Paket selbst neu schneiden
```gherkin
Given ein Paket, das sich beim Bauen als zu klein oder zu groß erweist
When der umsetzende Agent in AGENTS.md nachliest
Then erlaubt sie ihm, es selbst neu zu schneiden, ohne den Menschen zu fragen.
```
### AC-RULES-12 – Was nach dem letzten Paket kommt
```gherkin
Given alle Umsetzungspakete einer Etappe sind fertig
When ein Agent in AGENTS.md nachliest
Then probiert danach ein unbeteiligter Agent die ganze Etappe einmal gegen die Kriterien aus
And werden Lücken Pakete dieser Etappe, ohne eine zweite Runde
And folgen die Prüfung durch Menschen, die Veröffentlichung und die nächste Etappe.
```
## Failure cases in real use
- Projekt hat noch keine Arbeitspakete → [Fehlende Voraussetzungen werden erkannt (FR-USE-01)](FR-USE-01.md)
