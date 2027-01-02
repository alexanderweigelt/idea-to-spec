# FR-PLAN-04 – Eine gemeinsame Grundlage für alle Themen
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Was für mehrere Themen gilt, muss an genau einer Stelle in der gemeinsamen Grundlage stehen, und jeder, der an einem Thema arbeitet, muss sie mitlesen.
## Beispiel
- **Schlecht:** Hallenplan und Abrechnung führen je eine eigene Trainerliste. Eine Trainerin steht nur in einer.
- **Gut:** Einmal ist festgelegt: Der Hallenplan pflegt die Trainerliste, die Abrechnung liest sie.
## Rationale
Ein Thema ist ein Bereich wie „Anmeldung“ oder „Rechnungen“, und jede Anforderung gehört zu einem Thema oder zur Grundlage. Zur Grundlage gehören Ziel und Vorgaben, Regeln für Bedienbarkeit und Sicherheit, gemeinsame Daten und Technik. Ohne sie legt jedes Team ein eigenes Kundenmodell an, und die Teile passen nicht zusammen. Sie steht in den Dokumenten der Fächer, das jeweilige Fach verantwortet sie.
source: delegated
## Acceptance criteria
### AC-PLAN-12 – Entschieden, bevor es jemand braucht
```gherkin
Given eine Etappe, die etwas als Erste braucht, das auch andere Themen nutzen werden, etwa Kundendaten
When das zuständige Fach sie bearbeitet
Then entscheidet es das vor den Paketen dieser Etappe und berücksichtigt alle Themen, die schon bekannt sind
And legt es nicht mehr fest, als jetzt nötig ist.
```
### AC-PLAN-13 – Niemand übersieht sie
```gherkin
Given jemand, der nur ein Thema liest oder ein Paket daraus baut
When er mit der Arbeit beginnt
Then hat der Skill die Grundlage gelesen, und im Paket stehen ihre dafür geltenden Regeln im Wortlaut
And sagt jede Regel, wofür sie gilt: für einzelne Anforderungen oder Kriterien, ein Thema oder alles, und zwar so eng, wie es ohne Schaden geht; Einmaliges wie Veröffentlichen und Sichern gilt nur für das Kriterium, mit dem es gebraucht wird und schon möglich ist, also nichts auf dem Server, bevor es ihn gibt.
```
### AC-PLAN-14 – Gemeinsame Daten haben einen Verantwortlichen
```gherkin
Given Daten, die mehrere Themen nutzen
When man in der Architektur nachliest
Then steht dort, welches Thema sie pflegt und welche sie nutzen
And ändert oder löscht niemand sie, bevor die Folgen für alle Nutzenden geklärt sind.
```
### AC-PLAN-15 – Klein bleibt sie auch
```gherkin
Given ein Vorhaben mit nur einem Thema
When man seine Dokumente liest
Then besteht die Grundlage aus wenigen Sätzen in den Dokumenten der Fächer, ohne zusätzliche Dateien oder Schritte.
```
