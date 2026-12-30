# FR-SPEC-12 – Jeder Mensch kann die Dokumente lesen und pflegen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Ein Mensch ohne Vorwissen aus dem Projekt muss jedes Dokument beim Lesen verstehen, ohne eine ID nachzuschlagen, und es mit einem Texteditor pflegen können.
## Rationale
Jede Aussage wird nur an einer Stelle gepflegt. Lesbar wiederholen darf sie nur das Prüfskript, das sie aus der Quelle erzeugt; so widersprechen sich Kopien nicht dauerhaft, und niemand muss sie von Hand nachziehen. Erzeugtes zählt nicht zur Textgrenze.
source: user
## Acceptance criteria
### AC-SPEC-34 – Keine ID ohne Worte
```gherkin
Given eine ID in einem Text, einer Übersicht oder einer Meldung des Prüfskripts
When man die Stelle liest
Then steht daneben in Worten, worum es geht, und in Dokumenten ist es ein Link; nur maschinenlesbare Felder nennen die bloße ID.
```
### AC-SPEC-42 – Verstehen ohne nachzuschlagen
```gherkin
Given ein Mensch, der das Fach kennt, aber nicht am Gespräch beteiligt war
When er ein Dokument liest, ohne einen Link zu öffnen
Then kann er richtig in eigenen Worten sagen, was gilt und was zu tun ist.
```
### AC-SPEC-43 – Erzeugtes ist erkennbar
```gherkin
Given ein erzeugter Abschnitt
When man ihn liest
Then steht darüber, aus welcher Datei er stammt, dass man nur dort ändert und dass bei Abweichung die Quelle gilt.
```
### AC-SPEC-44 – Von Hand ändern
```gherkin
Given ein Mensch, der ohne KI eine Anforderung in ihrer Datei ändert
When das Prüfskript danach läuft, spätestens bevor jemand ein Paket beginnt oder abnimmt
Then musste er keine zweite Stelle anpassen: Das Skript erneuert alle erzeugten Teile und nennt in Worten, was noch folgt, etwa eine Zustimmung oder ein neues Paket.
```
