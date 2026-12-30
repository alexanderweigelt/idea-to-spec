# FR-FLOW-04 – Ohne Anpassung nutzbar, mit Standards vorbelegt
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jeder Skill muss sich unverändert nutzen lassen und mit anerkannten Standards vorbelegt sein, von denen das Projekt mit Begründung abweichen darf.
## Rationale
Vorbelegt sind außer den Formaten aus [Feste Formate (FR-SPEC-07)](FR-SPEC-07.md): WCAG 2.2 AA (nur mit Benutzeroberfläche), DSGVO bei Personenbezug in der EU, Lizenzprüfung und OWASP ASVS 5.0. Die Tiefe der Sicherheit richtet sich nach dem Risiko: Stufe 1 ist der Startwert, Stufe 2 und eine Bedrohungsanalyse nach STRIDE gelten bei Anmeldung, personenbezogenen Daten oder Zahlungen.
source: delegated
## Acceptance criteria
### AC-FLOW-06 – Skill läuft ohne Anpassung
```gherkin
Given ein installierter Skill und ein Satz zur Idee
When man ihn startet
Then lässt sich der Schritt ohne Änderung am Skill durchführen.
```
### AC-FLOW-11 – Abweichung vom Standard begründen
```gherkin
Given eine Abweichung von einem Standard oder sein Wegfall
When man das zuständige Fachdokument liest
Then steht die Begründung dort.
```
### AC-FLOW-15 – Sicherheit nur so tief wie nötig
```gherkin
Given ein Projekt ohne Anmeldung, personenbezogene Daten und Zahlungen
When der Sicherheits-Skill läuft
Then verlangt er weder Stufe 2 noch eine Bedrohungsanalyse nach STRIDE.
```
