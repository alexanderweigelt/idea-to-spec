# FR-GOAL-02 – Nur planen, nur als Skills
Owner: REQUIREMENTS.md · Group: GOAL · Status: draft
## Statement
Das Produkt muss ausschließlich aus Skills nach dem offenen SKILL.md-Standard bestehen, die das Planen von Software für Browser und Webprotokolle anleiten.
## Beispiel
- **Schlecht:** Der Skill programmiert nebenbei schon den Hallenplan.
- **Gut:** Der Skill schreibt den Auftrag für den Hallenplan. Bauen und prüfen andere.
## Rationale
Bauen, Testen und Abnehmen leitet kein Skill an. Dafür schreibt einer nur [kurze Regeln (FR-PACK-06)](FR-PACK-06.md) ins Projekt. Es gibt keine Texte zum Kopieren und keine Nutzung in einem Chat ohne Dateizugriff. Die Skills versprechen nicht, dass ein Vorhaben gelingt, und ersetzen keine Rechtsberatung.
source: user
## Acceptance criteria
### AC-GOAL-05 – Kein Skill baut
```gherkin
Given alle Skills
When man ihre Anweisungen liest
Then baut, testet oder nimmt keiner ein Arbeitspaket ab.
```
### AC-GOAL-06 – In jedem Agenten nutzbar
```gherkin
Given ein beliebiger Agent, der Skills lesen und Dateien bearbeiten kann
When man einen Skill unverändert startet
Then funktioniert er ohne Sonderfunktion eines bestimmten Werkzeugs
And hat er für jeden Schritt einen Ersatzweg, den ein Agent vielleicht nicht kann, etwa einen zweiten Agenten starten.
```
