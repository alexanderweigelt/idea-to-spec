# FR-FLOW-02 – Einheitlicher Aufbau je Skill
Owner: REQUIREMENTS.md · Group: FLOW · Status: draft
## Statement
Jeder Skill muss demselben Aufbau folgen: Rolle, Ziel, Eingabe, Ausgabe und wann der Schritt fertig ist.
## Rationale
source: user
## Acceptance criteria
### AC-FLOW-03
```gherkin
Given ein beliebiger Skill
When man seine Teile prüft
Then enthält er Rolle, Ziel, Eingabe, Ausgabe und die Bedingung, wann der Schritt fertig ist.
```
### AC-FLOW-04
```gherkin
Given zwei beliebige Skills
When man ihre Gliederung vergleicht
Then folgen beide demselben Aufbau.
```
## Failure cases in real use
- keine benannt
## References
none
