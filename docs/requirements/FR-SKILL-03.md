# FR-SKILL-03 – Status an einer Stelle, Prüfbares im Skript
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Die Skills müssen den Status nur in der Paketdatei führen und Blockierung, Abdeckung, Formfehler und Größengrenzen durch ein mitgeliefertes Skript ohne KI ermitteln.
## Rationale
Im ersten echten Projekt stand der Status an drei Stellen und 104 von 115 Paketen waren von Hand auf „blockiert“ gesetzt.
source: delegated
## Acceptance criteria
### AC-SKILL-03
```gherkin
Given ein Paket, das auf ein unfertiges Paket wartet
When das Skript läuft
Then meldet es das Paket als blockiert, ohne dass dies in einer Datei steht.
```
## Failure cases in real use
- keine benannt
## References
[OQ-SKILL-01](../../REQUIREMENTS.md#oq-skill-01)
