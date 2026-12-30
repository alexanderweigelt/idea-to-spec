# FR-SPEC-14 – Kriterien messen den Nutzen
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Ein wichtiges Kriterium darf nicht bestehen können, wenn der Nutzer nichts davon hat.
## Rationale
In einem früheren Projekt galt „lesbar“ als erfüllt, wenn der Kontrast stimmte. Das Bild war vorher schwarz-weiß gemacht worden, also bestand auch unlesbarer Buchstabensalat. Das Testbild war sauber, und in den Tests ersetzte eine Attrappe die Bildverarbeitung. Wichtig ist ein Kriterium, wenn der zentrale Nutzen oder ein Eintrag unter „Risks“ daran hängt.
source: user, delegated
## Acceptance criteria
### AC-SPEC-54 – Jedes wichtige Kriterium wird umgedreht
```gherkin
Given ein wichtiges Kriterium
When der Skill es festhält
Then hat er gefragt, wie es bestehen könnte, obwohl der Nutzer nichts davon hat
And hat er Maß oder Beispiel geändert, bis ihm kein solcher Weg mehr einfällt.
```
### AC-SPEC-55 – Der schwierige Alltagsfall ist dabei
```gherkin
Given ein wichtiges Kriterium mit Prüfbeispielen
When man die Beispiele ansieht
Then ist der schwierige Alltagsfall darunter, mit echtem Material, und es steht dabei, woher es kommt.
```
### AC-SPEC-56 – Keine Attrappe für das Schwierige
```gherkin
Given ein Test zu einem wichtigen Kriterium
When jemand das Paket abnimmt
Then lief der schwierige Teil wirklich, mit den Beispielen des Kriteriums
And ist ein Test mit Attrappe oder nur sauberem Muster dafür kein Nachweis.
```
### AC-SPEC-57 – Unbeteiligte suchen danach
```gherkin
Given die Lesung vor der Freigabe
When die Unbeteiligten schädliche Stellen melden
Then gehört dazu, wo alles bestehen könnte und der Nutzer trotzdem nichts davon hätte.
```
