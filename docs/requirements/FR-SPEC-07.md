# FR-SPEC-07 – Feste Formate, die Menschen lesen können
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Dokumente müssen in der Sprache des Nutzers und in festen, anerkannten Formaten geschrieben sein, die ein Mensch ohne KI versteht und die der Agent nicht selbst wählt.
## Rationale
Am Projekt arbeiten auch Menschen, und Gherkin dient den automatisierten Tests. Gerüst und Form stecken in den Vorlagen, nicht in Regeltexten. Skills, AGENTS.md, IDs, Feldnamen und Code sind englisch.

| Inhalt | Format |
|---|---|
| Anforderung | EARS, ein Satz |
| Abnahmekriterium | Gherkin im Codeblock, ein Schritt je Zeile |
| Design | design.md (google-labs-code), „version: alpha“ |
| Architektur | arc42, schlank; Mermaid nur bei Bedarf |
| Architekturentscheidung | MADR 4.0.0 |

source: user
## Acceptance criteria
### AC-SPEC-20
```gherkin
Given ein beliebiges erzeugtes Dokument
When man sein Format prüft
Then ist es das in dieser Anforderung genannte.
```
### AC-SPEC-21
```gherkin
Given ein Mensch, der das Fach kennt, aber am Gespräch nicht beteiligt war
When er eine Anforderung liest
Then kann er ohne Nachfrage sagen, was erfüllt sein muss.
```
### AC-SPEC-28
```gherkin
Given ein Nutzer, der deutsch schreibt
When ein Skill mit ihm arbeitet
Then sind Gespräch und Dokumente deutsch, außer das Projekt hat eine andere Dokumentsprache festgelegt.
```
### AC-SPEC-34
```gherkin
Given ein Verweis auf eine ID im Text eines Dokuments
When man ihn liest
Then ist er ein Link, dessen Text die ID enthält; nur maschinenlesbare Felder nennen die bloße ID.
```
## References
[FR-FLOW-04](FR-FLOW-04.md), [FR-SPEC-06](FR-SPEC-06.md)
