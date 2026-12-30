# FR-SPEC-09 – Prüfskript ohne KI
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Ein mitgeliefertes Skript muss ohne KI und in Sekunden prüfen, ob die Dokumente die festen Regeln einhalten, und berechnen, was sich aus den Einzeldateien ergibt.
## Rationale
Von Hand gepflegte Listen wichen ab; der Status stand an drei Stellen, 104 von 115 Paketen waren von Hand „blockiert“. Größengrenzen sind Startwerte.
source: user
## Acceptance criteria
### AC-SPEC-22
```gherkin
Given geänderte Einzeldateien
When das Skript läuft
Then erzeugt es Kataloge und Paketübersicht daraus und zeigt für die laufende Etappe bereite und blockierte Pakete, offene Fragen und Annahmen, im Katalog auch, was gebaut ist.
```
### AC-SPEC-23
```gherkin
Given ein mechanisch erkennbarer Verstoß gegen Format, ID-Regeln, Links, Größengrenzen, FR-SPEC-08 oder das Verbot von Personennamen (aus Git bekannte Namen)
When das Skript läuft
Then meldet es Datei und Verstoß und endet mit einem Fehler.
```
### AC-SPEC-32
```gherkin
Given ein gemeldeter Fehler
When das Skript den Stand der Etappe ausgibt
Then legt der Skill für Arbeitspakete keine neuen Pakete an, begonnene bleiben baubar.
```
### AC-SPEC-35
```gherkin
Given ein Kriterium eines fertigen Pakets, dessen ID kein Test nennt
When das Skript läuft
Then weist es darauf hin.
```
## Failure cases in real use
- Regel lässt sich nicht mechanisch prüfen → [FR-SPEC-01](FR-SPEC-01.md)
## References
[FR-SPEC-08](FR-SPEC-08.md), [FR-SPEC-10](FR-SPEC-10.md), [FR-WP-02](FR-WP-02.md)
