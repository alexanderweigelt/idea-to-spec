# FR-SCOPE-02 – Abgrenzung
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen sich auf das Planen von Software beschränken, die über den Browser oder Webprotokolle wie HTTP genutzt wird.
## Rationale
Für die Umsetzung erzeugen sie nur kurze Agentenregeln.
Das Bauen, Testen und Abnehmen selbst leitet kein Skill an. Projekttypen werden nicht unterschieden. Machbarkeit wird nicht garantiert, Risiken werden früh sichtbar. Der Skill für Recht ersetzt keine Rechtsberatung.
source: user
## Acceptance criteria
### AC-SCOPE-02 – Skills bauen nicht
```gherkin
Given alle Skills
When man ihre Anweisungen liest
Then baut, testet oder nimmt keiner ein Paket ab; Regeln dafür erzeugt nur der Skill für Agentenregeln.
```
