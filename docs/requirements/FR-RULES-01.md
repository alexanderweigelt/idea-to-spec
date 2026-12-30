# FR-RULES-01 – Eigener Skill für Agentenregeln
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Ein eigener Skill muss als letzter Schritt und als einzige zuständige Stelle alle AGENTS.md des Zielprojekts anlegen und pflegen: eine im Hauptordner und je eine in Ordnern, die eigene Regeln brauchen.
## Rationale
Anerkannte Mittel statt eigener Regeldokumente. AGENTS.md ist agentenneutral und englisch. Branch-, Merge- und Abnahmeregeln fragt der Skill beim Projekt ab; bei autonomer Arbeit darf auch ein anderer Agent als der Autor abnehmen, dafür genügt eine frische Sitzung.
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
Then steht dort die Folge: ein unbeteiligter Agent probiert einmal die ganze Funktion gegen die Kriterien aus, Lücken werden höchstens ein weiteres Paket, dann Prüfung durch Menschen, Veröffentlichung, nächste Etappe.
```
## Failure cases in real use
- Projekt hat noch keine Arbeitspakete → [Fehlende Voraussetzungen werden erkannt (FR-USE-01)](FR-USE-01.md)
