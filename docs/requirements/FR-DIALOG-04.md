# FR-DIALOG-04 – Delegation „entscheide selbst“
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Wenn der Mensch „entscheide selbst“ sagt, muss die KI die gerade vorgelegten Punkte nach ihren Empfehlungen und innerhalb der Vorgaben entscheiden.
## Rationale
Dass auch neuer Umfang und leichtere Kriterien ausgenommen sind, ist delegated. Für das ganze Vorhaben gilt das nur, wenn der Mensch es ausdrücklich sagt.
In der zweiten Probe wurde aus „Der Rest: Entscheide du“ ein Freibrief für alles. Befunde aus der [Fachprüfung (FR-DIALOG-05)](FR-DIALOG-05.md) und Alarme legt die KI trotzdem vor. Ist das ganze Vorhaben delegiert, gehört die Freigabe der Etappe dazu.
source: user
## Acceptance criteria
### AC-DIALOG-11 – Gilt nur für vorgelegte Punkte
```gherkin
Given „entscheide selbst“ zu vorgelegten Punkten
When die KI entscheidet
Then entspricht nur für diese Punkte jede Entscheidung ihrer Empfehlung und trägt die Quelle „delegated“.
```
### AC-DIALOG-29 – Gilt ausdrücklich für alles
```gherkin
Given „entscheide selbst“ ausdrücklich für das ganze Vorhaben
When ein Skill arbeitet, auch in einem neuen Gespräch
Then erkennt er das aus REQUIREMENTS.md und setzt markierte Annahmen, statt zu fragen
And gibt er die Etappe mit Quelle „delegated“ frei
And fragt er nur noch bei Alarmen und ob der Rest reicht, falls das größte Risiko eintritt.
```
### AC-DIALOG-32 – Vorgaben, Umfang und Kriterien bleiben auch dann bestehen
```gherkin
Given eine Empfehlung, die eine Vorgabe lockert, ein Kriterium erleichtert, etwas Neues hinzufügt, auch nur eine Anzeige, oder das Ziel ändert
When der Mensch „entscheide selbst“ gesagt hat, auch für das ganze Vorhaben
Then bleibt sie eine Empfehlung, bis er sie eigens bestätigt
And steht Neues bis dahin unter „Later“.
```
