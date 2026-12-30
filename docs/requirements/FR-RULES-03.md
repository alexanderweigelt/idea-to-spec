# FR-RULES-03 – Agentenregeln begrenzen die Tests
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Die AGENTS.md müssen die Prüfbefehle des Projekts nennen und je Paket nur die passenden Tests verlangen, die volle Testreihe einmal vor einer Veröffentlichung.
## Rationale
Ersetzt „alle Prüfungen für jedes Paket“; ein voller Lauf dauerte zuletzt fast zwei Stunden.
source: user
## Acceptance criteria
### AC-RULES-06
```gherkin
Given ein beliebiges Paket
When ein Agent es nach AGENTS.md abschließt
Then laufen nur die passenden Tests, und seine Abnahmekriterien sind erfüllt.
```
### AC-RULES-07
```gherkin
Given fertige Pakete, die veröffentlicht werden sollen
When ein Agent die Veröffentlichung nach AGENTS.md vorbereitet
Then läuft die volle Testreihe einmal.
```
### AC-RULES-08
```gherkin
Given ein noch nicht festgelegter Prüfbefehl
When der Skill AGENTS.md schreibt
Then erfindet er keinen, sondern benennt die Lücke.
```
## Failure cases in real use
- keine benannt
## References
[FR-RULES-01](FR-RULES-01.md), [FR-WP-02](FR-WP-02.md)
