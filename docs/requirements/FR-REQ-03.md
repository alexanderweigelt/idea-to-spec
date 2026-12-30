# FR-REQ-03 – Themen der Anforderungsklärung
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Der Anforderungs-Skill muss zuerst den Rahmen des ganzen Vorhabens klären und danach die Einzelheiten der nächsten Etappe.
## Rationale
Zum Rahmen gehören Ziel und zentraler Nutzen, Nutzer, Vorgaben, Kernfunktionen, Ausschlüsse und [versteckte Schwierigkeiten (FR-FLOW-11)](FR-FLOW-11.md). Zu den Einzelheiten gehören Abläufe, Rollen und Rechte und Qualitätsziele. Sie folgen erst, wenn kein Versuch mehr aussteht. Eine Vorgabe geht vor dem Standard, der Standard vor der Frage.
Eine Vorgabe ist ein Lastenheft, ein Wunsch wie „kein Konto“ oder, welche Geräte der Mensch zum Prüfen hat. Scheitert ein Versuch, wären ausführliche Anforderungen umsonst. Kleine Projekte lassen weg, was nicht zutrifft.
source: user
## Acceptance criteria
### AC-REQ-06 – Alle Themen behandelt
```gherkin
Given abgeschlossene Anforderungen einer Etappe
When man die Themen durchgeht
Then ist jedes beantwortet oder als nicht zutreffend benannt.
```
### AC-REQ-07 – Nichts Selbstverständliches
```gherkin
Given ein kleines Projekt
When man seine Anforderungen liest
Then enthält keine etwas, das sich für jede Fachkraft von selbst versteht.
```
### AC-REQ-08 – Mehrdeutige Vorgaben früh klären
```gherkin
Given mehrere Vorgaben
When der Skill sie festhält
Then hat er sie zusammen geprüft und mehrdeutige früh geklärt, etwa ob „kein Konto“ auch für den gilt, der es bereitstellt.
```
### AC-REQ-09 – Vorgaben lassen kaum einen Weg
```gherkin
Given Vorgaben, die zusammen kaum einen Weg lassen
When der Skill sie vorlegt
Then zeigt er, welche einzelne Lockerung welchen Weg öffnet, und deutet keine selbst um.
```
