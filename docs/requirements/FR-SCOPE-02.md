# FR-SCOPE-02 – Abgrenzung
Owner: REQUIREMENTS.md · Group: SCOPE · Status: draft
## Statement
Die Skills müssen sich auf das Planen von Software beschränken, die über einen Browser oder Webprotokolle wie HTTP bereitgestellt oder genutzt wird, und dürfen für die Umsetzung nur kurze Agentenregeln erzeugen.
## Rationale
Das Bauen, Testen und Abnehmen selbst leitet kein Skill an. Projekttypen werden nicht unterschieden. Machbarkeit wird nicht garantiert, Risiken werden früh sichtbar. Der Skill für Recht ersetzt keine Rechtsberatung.
source: user
## Acceptance criteria
### AC-SCOPE-02
```gherkin
Given alle Skills
When man ihre Anweisungen liest
Then baut, testet oder nimmt keiner ein Paket ab; Regeln dafür erzeugt nur der Skill nach FR-RULES-01.
```
## Failure cases in real use
- keine benannt
## References
[FR-RULES-01](FR-RULES-01.md)
