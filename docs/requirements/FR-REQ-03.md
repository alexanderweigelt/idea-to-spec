# FR-REQ-03 – Themen der Anforderungsklärung
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Der Anforderungs-Skill muss zuerst für das ganze Vorhaben Ziel mit zentralem Nutzen, Nutzer, Vorgaben, Kernfunktionen, Ausschlüsse und das größte Risiko klären und erst, wenn kein Versuch mehr aussteht, für die nächste Etappe Abläufe, Rollen und Rechte und Qualitätsziele, wobei eine Vorgabe vor dem Standard und der Standard vor der Frage gilt.
## Rationale
Eine Vorgabe ist ein Lastenheft oder ein Wunsch wie „kein Konto“. Scheitert ein Versuch, wären ausführliche Anforderungen umsonst. Kleine Projekte lassen weg, was nicht zutrifft.
source: user
## Acceptance criteria
### AC-REQ-06
```gherkin
Given abgeschlossene Anforderungen einer Etappe
When man die Themen durchgeht
Then ist jedes beantwortet oder als nicht zutreffend benannt.
```
### AC-REQ-07
```gherkin
Given ein kleines Projekt
When man seine Anforderungen liest
Then enthält keine etwas, das sich für jede Fachkraft von selbst versteht.
```
### AC-REQ-08
```gherkin
Given mehrere Vorgaben
When der Skill sie festhält
Then hat er sie zusammen geprüft und mehrdeutige früh geklärt, etwa ob „kein Konto“ auch für den gilt, der es bereitstellt.
```
### AC-REQ-09
```gherkin
Given Vorgaben, die zusammen kaum einen Weg lassen
When der Skill sie vorlegt
Then zeigt er, welche einzelne Lockerung welchen Weg öffnet, und deutet keine selbst um.
```
## Failure cases in real use
- Umfang wächst über das Projekt hinaus → [FR-SPEC-10](FR-SPEC-10.md)
## References
[FR-DIALOG-02](FR-DIALOG-02.md), [FR-FLOW-08](FR-FLOW-08.md)
