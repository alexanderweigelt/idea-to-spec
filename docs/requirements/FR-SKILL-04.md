# FR-SKILL-04 – Begrenztes Testen, fremde Abnahme
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Der Umsetzungs-Skill muss je Paket nur die benannten Tests verlangen, die volle Testreihe erst am Blockende, eine Abnahme durch jemand anderen als den Autor und einen Halt nach zwei Review-Runden.
## Rationale
Bei autonomer Arbeit darf ein Agent eines anderen Anbieters den Pull Request abnehmen (user). Im ersten echten Projekt gab es bis zu 8 Runden je Paket.
source: delegated
## Acceptance criteria
### AC-SKILL-04
```gherkin
Given ein mit dem Skill umgesetztes Paket
When man seinen Pull Request liest
Then stammt die Abnahme nicht vom Autor und es gab höchstens zwei Runden oder eine benannte Ursache.
```
## Failure cases in real use
- keine benannt
## References
[OQ-SKILL-01](../../REQUIREMENTS.md#oq-skill-01)
