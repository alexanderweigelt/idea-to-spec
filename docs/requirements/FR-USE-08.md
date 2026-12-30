# FR-USE-08 – Jede Festlegung steht in den Anforderungen
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Jede Festlegung der Projektleitung und jede Regel in Skills, Vorlagen, Planungsregeln und Prüfskript muss auf eine Anforderung in REQUIREMENTS.md zurückgehen.
## Rationale
Die Anforderungen sind der einzige Maßstab. Was nur in einem Gespräch oder nur in einem Skill steht, geht beim nächsten Umbau verloren. Eine Begründung im Text einer Anforderung zählt mit.
source: user
## Acceptance criteria
### AC-USE-21 – Vorwärts: Festlegung zu Anforderung
```gherkin
Given eine Festlegung der Projektleitung, neu oder geändert
When die Arbeit daran abgeschlossen wird
Then steht sie mit richtiger Quelle in einer Anforderung.
```
### AC-USE-22 – Rückwärts: Regel zu Anforderung
```gherkin
Given eine Regel in Skill, Vorlage, Planungsregeln oder Prüfskript
When man nach ihrer Anforderung sucht
Then gibt es eine, sonst wird sie ergänzt oder die Regel gestrichen.
```
