# FR-DIALOG-01 – Gesprächsführung ohne Erfinden, Start mit einem Satz
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Die KI muss mit einem Vertrag oder nur einem Satz zur Idee starten, das Gespräch führen und darf nichts erfinden.
## Rationale
Alle weiteren Eingaben sind freiwillig. Eine Quelle ist immer nur eine Rolle (user, given, standard, delegated), nie ein Personenname.
source: user
## Acceptance criteria
### AC-DIALOG-01 – Ein Satz genügt zum Start
```gherkin
Given nur ein Satz zur Idee und sonst leere Eingabefelder
When das Gespräch beginnt
Then führt die KI das Gespräch, ohne weitere Pflichteingaben zu verlangen.
```
### AC-DIALOG-02 – Jede Aussage hat eine Herkunft
```gherkin
Given ein Ergebnisdokument
When man jede Aussage prüft
Then ist jede eine Entscheidung mit Quelle (user, given, standard oder delegated, nie ein Personenname), eine markierte Annahme oder eine offene Frage.
```
