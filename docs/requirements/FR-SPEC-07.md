# FR-SPEC-07 – Feste Formate, die Menschen lesen können
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Die Dokumente müssen in festen, anerkannten Formaten geschrieben sein, die ein Mensch ohne KI versteht und die der Agent nicht selbst wählt.
## Rationale
Am Projekt arbeiten auch Menschen, und Gherkin dient den automatisierten Tests.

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
## Failure cases in real use
- keine benannt
## References
[FR-FLOW-04](FR-FLOW-04.md), [FR-SPEC-06](FR-SPEC-06.md)
