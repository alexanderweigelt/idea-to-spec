# FR-USE-04 – Nur nötige Regeln
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Skills und die von ihnen erzeugten AGENTS.md dürfen nur Anweisungen enthalten, die ein Agent ohne sie falsch machen würde und die kein Skript prüft.
## Rationale
Zu viele Regeln verwirren, Wichtiges ging unter. Eine SKILL.md hat dieselbe Grenze wie eine AGENTS.md ([Agentenregeln bleiben klein (FR-RULES-02)](FR-RULES-02.md)), weil bei beiden dasselbe gilt: Was länger ist, hält ein Agent nicht mehr sauber ein (delegated).
source: user
## Acceptance criteria
### AC-USE-07 – Jede Anweisung verhindert einen Schaden
```gherkin
Given eine beliebige Anweisung
When man nach ihrem Grund fragt
Then lässt sich der Schaden nennen, den sie verhindert.
```
### AC-USE-10 – Höchstens 4 KB je Skill
```gherkin
Given eine beliebige SKILL.md
When man ihre Größe misst
Then sind es höchstens 4 KB.
```
