# FR-TALK-01 – Einstieg mit Vertrag oder grober Idee
Owner: REQUIREMENTS.md · Group: TALK · Status: draft
## Statement
Der Anforderungs-Skill muss mit einem unterschriebenen Vertrag oder mit einem einzigen Satz zur Idee beginnen können und daraus Anforderungen bilden, ohne etwas zu erfinden oder etwas Geschuldetes zu verlieren.
## Beispiel
- **Schlecht:** „Bitte beschreibe zuerst Zielgruppe, Budget und Datenmodell.“
- **Gut:** Auf „Wir brauchen einen Hallenplan“ antwortet der Skill: „Zuerst könnten Trainer freie Stunden sehen und buchen, später käme eine Statistik dazu. Wie war es beim letzten Mal, als zwei dieselbe Halle wollten?“
## Rationale
Es gibt zwei echte Anfänge. Ein Vertrag oder Lastenheft bindet auch gegenüber dem Kunden. Eine Idee ist oft nur ein Satz, hier führt der Skill mit Rückfragen zum Ergebnis. Zuerst klärt er den Rahmen des ganzen Vorhabens: Ziel, Nutzer, Vorgaben, Kernfunktionen, Ausschlüsse. Einzelheiten folgen nur für den Teil, der als Nächstes gebaut wird.
source: user
## Acceptance criteria
### AC-TALK-01 – Ein Satz genügt
```gherkin
Given nur ein Satz zur Idee
When der Skill zum ersten Mal antwortet
Then beschreibt er kurz, was die Person zuerst benutzen könnte und was später käme, und bittet darum, das letzte Mal zu erzählen; weitere Pflichtangaben verlangt er nicht.
```
### AC-TALK-22 – Land, Geld, Termin und Wünsche sind erfragt
```gherkin
Given ein Vorhaben ohne freigegebenen Rahmen
When der Skill das erste Kriterium schreiben will
Then steht im Rahmen, in welchem Land es benutzt wird, welches Geld für den Bau und jedes Jahr und welcher Termin gelten und was aus jedem geäußerten Wunsch wurde, jeweils mit den Worten der Projektleitung, der Vertragsstelle oder dem Vermerk, dass danach gefragt wurde
And vermisst das Prüfskript eine fehlende Angabe; aus einem Vertrag steht statt des Preises nur die Stelle da.
```
### AC-TALK-02 – Jede geschuldete Leistung ist auffindbar
```gherkin
Given ein übergebener Vertrag
When der Rahmen steht
Then steht jede geschuldete Leistung mit ihrer Vertragsstelle in einer Anforderung oder unter „Später“, Fristen und Abnahmebedingungen stehen unter den Vorgaben
And hat die Projektleitung diese Zuordnung gesehen.
```
### AC-TALK-03 – Beim Vertrag nur nach Lücken fragen
```gherkin
Given ein Vertrag mit Lücken, Widersprüchen oder einer unhaltbaren Zusage
When der Skill fragt
Then fragt er nur dazu und nach dem heutigen Alltag, den kein Vertrag beschreibt, aber nicht nach dem, was der Vertrag regelt.
```
### AC-TALK-04 – Vertrauliches bleibt draußen
```gherkin
Given ein Vertrag
When der Skill ins Projekt schreibt
Then übernimmt er ohne Auftrag weder den Vertragstext noch Personen, Firmen oder Preise.
```
