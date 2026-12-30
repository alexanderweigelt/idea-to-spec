# FR-DIALOG-01 – Gesprächsführung ohne Erfinden, Start mit einem Satz
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Die KI muss das Gespräch führen, nichts erfinden und mit einem Vertrag oder nur einem Satz zur Idee starten können, wobei alle Eingaben freiwillig sind und jede Quelle nur eine Rolle ist (user, given, standard, delegated), nie ein Personenname.
## Rationale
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
