# FR-REQ-03 – Themen der Anforderungsklärung
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Der Anforderungs-Skill muss Problem, Ziel, Nutzer, Kernfunktionen, typische Abläufe, Rollen und Rechte, Rahmenbedingungen, Qualitätsziele und Ausschlüsse klären, wobei eine Vorgabe vor dem Standard und der Standard vor der Frage gilt.
## Rationale
Eine Vorgabe ist zum Beispiel ein Lastenheft. Große Projekte klären Teilbereiche nacheinander. Kleine lassen weg, was nicht zutrifft.
source: user
## Acceptance criteria
### AC-REQ-06
```gherkin
Given abgeschlossene Anforderungen
When man die Themen durchgeht
Then ist jedes durch eine Anforderung beantwortet oder als nicht zutreffend benannt.
```
### AC-REQ-07
```gherkin
Given ein kleines Projekt
When man seine Anforderungen liest
Then enthält keine etwas, das sich für jede Fachkraft von selbst versteht.
```
## Failure cases in real use
- Umfang wächst über das Projekt hinaus → [AC-REQ-07](#ac-req-07)
## References
[FR-DIALOG-02](FR-DIALOG-02.md)
