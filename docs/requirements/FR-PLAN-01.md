# FR-PLAN-01 – Ein Skill je Fach, in fester Reihenfolge
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Jedes Fach muss einen eigenen Skill haben, der seine Rahmenbedingungen nur in seinen eigenen Dokumenten festlegt, bei der ersten Planung wie bei jeder Änderung.
## Beispiel
- **Schlecht:** Der Design-Skill ändert nebenbei, wer buchen darf.
- **Gut:** Er trägt bei den Anforderungen die Frage ein: „Dürfen Eltern auch buchen? Der Entwurf hätte Platz dafür.“
## Rationale
So betreut jede Abteilung ihr Fach selbst. Die Reihenfolge: Anforderungen, Recht, Design, Architektur, Sicherheit, gemeinsame Prüfung, Arbeitspakete, Regeln für bauende Agenten. Ab der zweiten Etappe arbeiten nur Fächer, für die sich etwas ändert.

| Verantwortlich | Dokument | Inhalt |
|---|---|---|
| Projektleitung | REQUIREMENTS.md | was die Software tut, Rollen und Rechte |
| Recht | LEGAL.md | rechtliche Pflichten |
| Design | DESIGN.md | Gestaltung, Barrierefreiheit |
| Architektur | ARCHITECTURE.md | Aufbau, Technik, Daten, Betrieb |
| Sicherheit | SECURITY.md | Bedrohungen und Maßnahmen, auch für die anderen Fächer |

source: user
## Acceptance criteria
### AC-PLAN-01 – Fremde Dokumente bleiben unberührt
```gherkin
Given ein Skill, dem etwas in einem anderen Fach auffällt
When er es festhält
Then trägt er dort nur eine offene Frage mit Empfehlung ein; Inhalte mehrerer Fächer ändert nur die gemeinsame Prüfung.
```
### AC-PLAN-02 – Fehlendes und Unnötiges wird genannt
```gherkin
Given ein fehlendes Dokument oder ein Fach, das nicht gebraucht wird, etwa Design ohne Benutzeroberfläche
When der nächste Skill startet
Then sagt er, was fehlt und wer es liefert, oder warum das Fach entfällt.
```
### AC-PLAN-03 – Recht hat immer einen Weg
```gherkin
Given personenbezogene Daten, fremde Inhalte, Dienste Dritter oder gesetzliche Regeln des Fachs selbst, etwa ein Kontaktformular oder die Ausgabe von Leihgeräten
When die Anforderungen stehen
Then nennt der Skill die rechtlichen Fragen, und eine Fachperson beantwortet sie, solange es keinen eigenen Skill dafür gibt; der Anforderungs-Skill trägt die Antworten in LEGAL.md ein und schließt das Fach ab
And bleibt etwas offen, entscheidet die Projektleitung vor der Freigabe ausdrücklich über das Risiko.
```
