# FR-SPEC-04 – Einheitliches Dokumentgerüst
Owner: REQUIREMENTS.md · Group: SPEC · Status: confirmed
## Statement
Jedes Dokument muss dem Gerüst folgen, das sein Prompt vorgibt (Zuständigkeit oben, Inhalt nach Themengruppen, Katalog mit ID, Gruppe, Titel und Status draft/confirmed sowie offene Fragen am Ende, Verweise als Link, dessen sichtbarer Text nur die ID ist, auch jede Nennung einer ID im Fließtext, in Störfällen und in Themenzeilen), ausgenommen AGENTS.md.
## Rationale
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
- ID im Fließtext, im Störfall oder in einer Themenzeile ohne Link (Prompt-Tests 14.11.2026) → [AC-SPEC-09](#ac-spec-09)
## References
[FR-SPEC-05](FR-SPEC-05.md)
