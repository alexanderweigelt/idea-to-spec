# FR-REQ-03 – Themen der Anforderungsklärung
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Der Anforderungs-Skill muss für das ganze Vorhaben Problem, Ziel, Nutzer, Kernfunktionen, Rahmenbedingungen und Ausschlüsse klären und nur für die nächste Etappe Abläufe, Rollen und Rechte und Qualitätsziele, wobei eine Vorgabe vor dem Standard und der Standard vor der Frage gilt.
## Rationale
Eine Vorgabe ist zum Beispiel ein Lastenheft. Kleine Projekte lassen weg, was nicht zutrifft.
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
## Failure cases in real use
- Umfang wächst über das Projekt hinaus → [FR-SPEC-10](FR-SPEC-10.md)
## References
[FR-DIALOG-02](FR-DIALOG-02.md), [FR-FLOW-08](FR-FLOW-08.md)
