# FR-DOC-02 – Jede Festlegung steht genau einmal
Owner: REQUIREMENTS.md · Group: DOC · Status: draft
## Statement
Alles, was für das Projekt entschieden ist, muss an genau einer zuständigen Stelle der Spezifikation stehen, und zwar nur so, wie es heute gilt.
## Beispiel
- **Schlecht:** Die Frist „fünf Minuten“ steht in der Anforderung, im Design und in der Architektur. Nach der Änderung auf zwei Minuten stimmt nur noch eine davon.
- **Gut:** Sie steht einmal in der Anforderung. Wer sie ändert, ändert eine Zeile.
## Rationale
Was nur im Gespräch oder nur in einem Skill steht, geht beim nächsten Umbau verloren. Kopien widersprechen sich bald. In einem Projekt bestanden 87 % der Anforderungsdatei aus altem Fragenverlauf. Die Geschichte liefert Git. Die zitierten Worte sind kein Protokoll, sondern der Beleg: In einer Probe standen Empfehlungen des Agenten als Wunsch der Projektleitung da, und niemand konnte es am Dokument erkennen. Drei Dinge bleiben bewusst stehen, weil man sie weiter braucht: der [abgenommene Wortlaut fertiger Pakete (FR-LIFE-02)](FR-LIFE-02.md), ersetzte Architekturentscheidungen und in einem offenen Paket der frühere Wortlaut über einem geänderten, damit wer abnimmt eine Erleichterung erkennt.
source: user
## Acceptance criteria
### AC-DOC-05 – Vom Gespräch in die Spezifikation
```gherkin
Given eine Entscheidung eines Menschen, neu oder geändert
When die Arbeit daran endet
Then steht sie an der zuständigen Stelle, mit ihrer Quelle als Rolle: user (Mensch im Gespräch, mit seinen Worten oder der gewählten Antwort), given (Vorgabe), standard oder delegated (vom Agenten entschieden)
And gilt als delegated auch, was ein Agent empfohlen und niemand ausdrücklich bejaht hat; was über die zitierten Worte hinausgeht, ist eine eigene Entscheidung
And nennt keine Stelle einen Personennamen.
```
### AC-DOC-06 – Von der Regel zur Anforderung
```gherkin
Given eine Regel in einem Skill, einer Vorlage oder dem Prüfskript von Idea to Spec
When man nach ihrem Grund sucht
Then folgt sie aus einer Anforderung in diesem Ordner, sonst wird die Anforderung ergänzt oder die Regel gestrichen.
```
### AC-DOC-07 – Gemeinsame Regeln einmal
```gherkin
Given eine Regel, die für mehrere Skills gilt
When man alle Skills nach ihr durchsucht, auch in anderen Worten
Then steht sie nur in einer der beiden gemeinsamen Dateien, die der erste Skill ins Projekt schreibt: das Schadensmaß für alle, auch für Bauende und Abnehmende, und die Planungsregeln für die Skills
And steht die Anleitung für Versuche nur in der Vorlage für Klärungspakete.
```
### AC-DOC-08 – Kein Datenmüll
```gherkin
Given alle Dokumente der Spezifikation
When man sie durchsucht
Then enthalten sie keine beantworteten Fragen, Protokolle, Prüfverläufe oder Commit-Hashes.
```
