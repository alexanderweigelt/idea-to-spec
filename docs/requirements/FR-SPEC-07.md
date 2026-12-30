# FR-SPEC-07 – Feste Formate
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Dokumente müssen in der Sprache des Nutzers und in festen, anerkannten Formaten geschrieben sein, die der Agent nicht selbst wählt.
## Rationale
Am Projekt arbeiten auch Menschen, und Gherkin dient den automatisierten Tests. Gerüst und Form stecken in den Vorlagen, nicht in Regeltexten. Skills, AGENTS.md, IDs, Feldnamen, Gherkin-Schlüsselwörter und Code sind englisch (delegated).

| Inhalt | Format |
|---|---|
| Anforderung | EARS, ein Satz |
| Abnahmekriterium | ID mit Titel, darunter Gherkin im Codeblock, ein Schritt je Zeile |
| Design | design.md (google-labs-code), „version: alpha“ |
| Architektur | arc42, schlank; Mermaid nur bei Bedarf |
| Architekturentscheidung | MADR 4.0.0 |

source: user
## Acceptance criteria
### AC-SPEC-20 – Vorgeschriebenes Format
```gherkin
Given ein beliebiges erzeugtes Dokument
When man sein Format prüft
Then ist es das in dieser Anforderung genannte.
```
### AC-SPEC-28 – Sprache des Nutzers
```gherkin
Given ein Nutzer, der deutsch schreibt
When ein Skill mit ihm arbeitet
Then sind Gespräch und Dokumente deutsch, außer das Projekt hat eine andere Dokumentsprache festgelegt.
```
