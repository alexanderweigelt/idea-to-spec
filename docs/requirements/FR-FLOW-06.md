# FR-FLOW-06 – Eigener Skill je Fach
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jedes Fach muss einen eigenen Skill haben, der anhand der vorhandenen Dateien arbeitet und Inhalte nur in seinen eigenen Dokumenten festlegt, beim ersten Mal wie bei jeder Änderung.
## Rationale
So kann jede Abteilung ihr Fach selbst betreuen. In kleinen Projekten übernimmt eine Person mehrere Rollen, dann gilt [Ein Start genügt, angehalten wird nur für den Menschen (FR-DIALOG-10)](FR-DIALOG-10.md).

| Rolle | Dokument | Zuständig für |
|---|---|---|
| Projektleitung | REQUIREMENTS.md | Verhalten, auch Rollen und Rechte |
| Recht | LEGAL.md | rechtliche Anforderungen (FR-LEGAL) |
| UI/UX | DESIGN.md | Gestaltung, Barrierefreiheit (DES) |
| Softwarearchitekt | ARCHITECTURE.md | Aufbau, Technik, Betrieb (ADR) |
| Sicherheit | SECURITY.md | Bedrohungen, Maßnahmen (SEC); prüft alle Fächer auf Sicherheitsfolgen |

source: user
## Acceptance criteria
### AC-FLOW-12 – Fremde Dokumente bleiben unberührt
```gherkin
Given ein Skill, dem etwas in einem fremden Fach auffällt
When er es festhält
Then trägt er dort vor der Freigabe nur eine offene Frage mit Empfehlung ein, danach nur eine kleine Annahme; Fehler des Prüfskripts in fremden Dokumenten behebt die gemeinsame Prüfung.
```
### AC-FLOW-20 – Gestaltung vor der Entscheidung sehen
```gherkin
Given eine festgelegte Gestaltung
When der Design-Skill sie dem Menschen vorstellt
Then zeigt er die wichtigste Ansicht als Wegwerfseite außerhalb des Projekts, nicht nur Text und Farbwerte.
```
## Failure cases in real use
- offene Fragen in fremden Fächern lösen Folgerunden aus → [Gemeinsame Prüfung vor den Arbeitspaketen (FR-SPEC-01)](FR-SPEC-01.md)
