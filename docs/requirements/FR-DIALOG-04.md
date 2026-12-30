# FR-DIALOG-04 – Delegation „entscheide selbst“
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn der Mensch für ein Thema oder das ganze Vorhaben „entscheide selbst“ sagt, muss die KI darin nach ihren Empfehlungen mit Quelle „delegated“ entscheiden und Alarme nach [FR-DIALOG-06](FR-DIALOG-06.md) trotzdem vorlegen.
## Rationale
Ist nur ein Thema delegiert, legt sie auch Befunde nach [FR-DIALOG-05](FR-DIALOG-05.md) vor. Ist das ganze Vorhaben delegiert, gehört die Freigabe der Etappe dazu.
source: user
## Acceptance criteria
### AC-DIALOG-11
```gherkin
Given „entscheide selbst“ für ein Thema
When die KI darin entscheidet
Then entspricht jede Entscheidung ihrer Empfehlung und trägt die Quelle „delegated“.
```
### AC-DIALOG-12
```gherkin
Given ein delegiertes Thema mit einem Befund nach FR-DIALOG-05
When die KI entscheidet
Then legt sie den Befund dem Menschen vor.
```
### AC-DIALOG-29
```gherkin
Given „entscheide selbst“ für das ganze Vorhaben
When ein Skill arbeitet, auch in einem neuen Gespräch
Then erkennt er das aus REQUIREMENTS.md, stellt er keine Fragen, setzt markierte Annahmen, gibt die Etappe mit Quelle „delegated“ frei und meldet nur Alarme zu Machbarkeit und Umfang.
```
## Failure cases in real use
- keine benannt
## References
[FR-DIALOG-05](FR-DIALOG-05.md)
