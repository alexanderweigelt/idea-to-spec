# FR-RULES-03 – Agentenregeln begrenzen Tests und Review-Runden
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Die AGENTS.md müssen die Prüfbefehle des Projekts nennen, je Paket nur die passenden Tests verlangen, die volle Testreihe einmal vor einer Veröffentlichung, und nach zwei Review-Runden zum Anhalten und Klären der Ursache auffordern.
## Rationale
Ersetzt „alle Prüfungen für jedes Paket“; ein voller Lauf dauerte zuletzt fast zwei Stunden, ein Paket brauchte bis zu 11 Review-Runden.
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
### AC-RULES-10
```gherkin
Given ein Paket nach zwei Review-Runden ohne Abnahme
When ein Agent in AGENTS.md nachliest
Then fordert sie ihn auf, keine dritte Runde zu starten, sondern die Ursache zu klären.
```
### AC-RULES-11
```gherkin
Given eine Abnahme, die Mängel offen lässt
When der nächste Agent das Paket liest, auch ohne Pull Request
Then stehen dort genau die noch offenen Mängel; ein behobener ist gelöscht, und mit offenen Mängeln ist das Paket nicht „done“.
```
## Failure cases in real use
- keine benannt
## References
[FR-RULES-01](FR-RULES-01.md), [FR-WP-02](FR-WP-02.md)
