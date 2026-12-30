# FR-RULES-03 – Agentenregeln begrenzen Tests und Abnahme
Owner: REQUIREMENTS.md · Group: RULES · Status: draft
## Statement
Die AGENTS.md müssen die Prüfbefehle des Projekts nennen, je Paket nur die passenden Tests verlangen, die volle Testreihe einmal vor einer Veröffentlichung, und festlegen, was ein Mangel ist und wie [jede Abnahme zu einem Ende kommt (FR-WP-07)](FR-WP-07.md), mit Halt nach zwei Runden.
## Rationale
Ersetzt „alle Prüfungen für jedes Paket“; ein voller Lauf dauerte zuletzt fast zwei Stunden.
source: user
## Acceptance criteria
### AC-RULES-06 – Nur passende Tests je Paket
```gherkin
Given ein beliebiges Paket
When ein Agent es nach AGENTS.md abschließt
Then laufen nur seine Tests und die der Funktionen, deren Code es ändert.
```
### AC-RULES-07 – Volle Tests vor der Veröffentlichung
```gherkin
Given fertige Pakete, die veröffentlicht werden sollen
When ein Agent die Veröffentlichung nach AGENTS.md vorbereitet
Then läuft die volle Testreihe einmal.
```
### AC-RULES-08 – Prüfbefehle nicht erfinden
```gherkin
Given ein noch nicht festgelegter Prüfbefehl
When der Skill AGENTS.md schreibt
Then erfindet er keinen, sondern benennt die Lücke.
```
