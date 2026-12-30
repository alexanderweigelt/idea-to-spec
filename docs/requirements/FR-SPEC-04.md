# FR-SPEC-04 – Einheitliches Dokumentgerüst
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Jedes Fachdokument muss oben seine Zuständigkeit nennen, dann den Inhalt nach Themengruppen (entfällt, wo er nur den Katalog wiederholt), den Katalog und die offenen Fragen, und jede genannte ID muss ein Link sein, dessen sichtbarer Text nur die ID ist; ausgenommen ist AGENTS.md.
## Rationale
Eigene Gerüste der Formate aus [FR-SPEC-07](FR-SPEC-07.md) gehen vor. Eine offene Frage ist ein Eintrag mit leerer Checkbox, ID und Empfehlung, eine Annahme trägt davor „assumption:“.
source: user
## Acceptance criteria
### AC-SPEC-07
```gherkin
Given ein Dokument außer AGENTS.md
When man seine Gliederung prüft
Then folgen Zuständigkeit, Themengruppen, Katalog und offene Fragen in dieser Reihenfolge.
```
### AC-SPEC-08
```gherkin
Given ein Katalog
When man seine Spalten prüft
Then sind es ID, Gruppe, Titel und Status mit den Werten draft oder confirmed.
```
### AC-SPEC-09
```gherkin
Given ein beliebiger Verweis
When man ihn liest
Then ist er ein Link, dessen sichtbarer Text nur die ID ist.
```
### AC-SPEC-10
```gherkin
Given AGENTS.md
When man sie prüft
Then ist sie eine Gebrauchsanweisung ohne Katalog, und Offenes steht als OQ im Fachdokument.
```
## Failure cases in real use
- Katalog weicht von den Dateien ab → [AC-SPEC-22](FR-SPEC-09.md#ac-spec-22)
## References
[FR-SPEC-05](FR-SPEC-05.md), [FR-SPEC-09](FR-SPEC-09.md)
