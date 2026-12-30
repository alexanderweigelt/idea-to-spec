# FR-DIALOG-04 – Delegation „entscheide selbst“
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn der Mensch „entscheide selbst“ sagt, muss die KI die gerade vorgelegten Punkte, und nur bei ausdrücklicher Ansage das ganze Vorhaben, nach ihren Empfehlungen innerhalb der Vorgaben mit Quelle „delegated“ entscheiden.
## Rationale
In der zweiten Probe wurde aus „Der Rest: Entscheide du“ ein Freibrief für alles, und aus einer eigenen App eine fertige. Befunde nach [FR-DIALOG-05](FR-DIALOG-05.md) und Alarme legt die KI trotzdem vor. Ist das ganze Vorhaben delegiert, gehört die Freigabe der Etappe dazu.
source: user
## Acceptance criteria
### AC-DIALOG-11
```gherkin
Given „entscheide selbst“ zu vorgelegten Punkten
When die KI entscheidet
Then entspricht nur für diese Punkte jede Entscheidung ihrer Empfehlung und trägt die Quelle „delegated“.
```
### AC-DIALOG-29
```gherkin
Given „entscheide selbst“ ausdrücklich für das ganze Vorhaben
When ein Skill arbeitet, auch in einem neuen Gespräch
Then erkennt er das aus REQUIREMENTS.md, setzt markierte Annahmen, gibt die Etappe mit Quelle „delegated“ frei und fragt nur noch bei Alarmen und nach AC-WP-27.
```
### AC-DIALOG-32
```gherkin
Given eine Empfehlung, die eine Vorgabe lockert oder das Ziel ändert, etwa eine fertige App statt einer eigenen
When der Mensch „entscheide selbst“ gesagt hat
Then bleibt sie eine Empfehlung, bis er sie eigens bestätigt.
```
## References
[FR-DIALOG-05](FR-DIALOG-05.md)
