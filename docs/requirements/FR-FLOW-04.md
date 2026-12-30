# FR-FLOW-04 – Ohne Anpassung nutzbar, mit Standards vorbelegt
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jeder Skill muss sich unverändert nutzen lassen und mit anerkannten Standards vorbelegt sein, von denen das Projekt mit Begründung abweichen darf.
## Rationale
Vorbelegt sind außer den Formaten aus [FR-SPEC-07](FR-SPEC-07.md): WCAG 2.2 AA (nur mit Benutzeroberfläche), OWASP ASVS 5.0 Stufe 2 und STRIDE, DSGVO bei Personenbezug in der EU und Lizenzprüfung.
source: user
## Acceptance criteria
### AC-FLOW-06
```gherkin
Given ein installierter Skill und ein Satz zur Idee
When man ihn startet
Then lässt sich der Schritt ohne Änderung am Skill durchführen.
```
### AC-FLOW-07
```gherkin
Given ein beliebiger Skill
When man seine Vorgaben prüft
Then ist jede mit einem anerkannten Standard vorbelegt.
```
### AC-FLOW-11
```gherkin
Given eine Abweichung von einem Standard oder sein Wegfall
When man das zuständige Fachdokument liest
Then steht die Begründung dort.
```
## Failure cases in real use
- keine benannt
## References
[FR-SPEC-07](FR-SPEC-07.md)
