# FR-REQ-04 – Ein Vertrag als bindender Einstieg
Owner: REQUIREMENTS.md · Group: REQ · Status: draft
## Statement
Wenn die Projektleitung einen Vertrag oder ein Lastenheft übergibt, muss der Anforderungs-Skill die Anforderungen daraus bilden.
## Rationale
Jede geschuldete Leistung bleibt sichtbar, bis sie erbracht oder ausdrücklich erlassen ist.
Ohne Vertrag führt der Skill von der groben Idee aus mit Rückfragen ([Gesprächsführung ohne Erfinden, Start mit einem Satz (FR-DIALOG-01)](FR-DIALOG-01.md)). Ein Vertrag bindet auch gegenüber dem Kunden, deshalb reicht „entscheide selbst“ hier nie.
source: user
## Acceptance criteria
### AC-REQ-11 – Jede geschuldete Leistung ist auffindbar
```gherkin
Given ein übergebener Vertrag
When der Skill die erste Etappe festlegt
Then steht jede geschuldete Leistung mit ihrer Vertragsstelle in einer Anforderung oder unter „Later“
And stehen Fristen und Abnahmebedingungen unter den Vorgaben
And hat die Projektleitung die Zuordnung gesehen.
```
### AC-REQ-12 – Nur nach Lücken fragen
```gherkin
Given ein Vertrag mit Lücken, Widersprüchen oder einem Risiko für die Machbarkeit
When der Skill fragt
Then fragt er nur dazu und nicht nach dem, was der Vertrag regelt.
```
### AC-REQ-13 – Geschuldetes fällt nie still weg
```gherkin
Given eine geschuldete Leistung
When ein Skill sie streichen, verschieben oder abschwächen will
Then bleibt sie unverändert, bis die Projektleitung genau das bestätigt, nachdem er auf den Vertrag hingewiesen hat.
```
### AC-REQ-14 – Vertrauliches bleibt draußen
```gherkin
Given ein Vertrag
When der Skill etwas ins Projekt schreibt
Then übernimmt er ohne Auftrag weder den Vertragstext noch Personen, Firmen oder Preise.
```
