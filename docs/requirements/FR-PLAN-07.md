# FR-PLAN-07 – Kriterien messen den Nutzen
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Jedes Abnahmekriterium muss mit Ja oder Nein prüfbar sein und darf nicht bestehen können, wenn der Nutzer nichts davon hat.
## Beispiel
- **Schlecht:** „Nach der Absage wird eine Nachricht verschickt.“ Das stimmt auch, wenn sie leer ist. Oder: „Der Plan ist übersichtlich.“ Ein Tester sagt Ja, der andere Nein.
- **Gut:** „Der Trainer liest auf seinem Handy, welches Training an welchem Tag ausfällt.“
## Rationale
In einem Projekt galt „lesbar“ als erfüllt, sobald der Kontrast stimmte. Das bestand auch unlesbarer Buchstabensalat, geprüft an einem sauberen Musterbild. Besonders gründlich geht der Skill bei allem vor, woran der zentrale Nutzen oder eine gefundene Schwierigkeit hängt.
source: user, delegated
## Acceptance criteria
### AC-PLAN-25 – Zwei Prüfer, ein Urteil
```gherkin
Given zwei Prüfer, die nichts voneinander wissen
When beide dasselbe Ergebnis gegen ein Kriterium prüfen
Then kommen sie zum selben Ja oder Nein.
```
### AC-PLAN-26 – Jedes wichtige Kriterium wird umgedreht
```gherkin
Given ein wichtiges Kriterium
When der Skill es festhält
Then hat er gefragt, wie es bestehen könnte, ohne dass es dem Nutzer hilft, und es geändert, bis ihm kein solcher Weg mehr einfällt.
```
### AC-PLAN-27 – Der schwierige Alltagsfall gehört dazu
```gherkin
Given ein wichtiges Kriterium
When man seine Beispiele ansieht
Then ist der schwierige Alltagsfall dabei, mit echtem Material und dessen Herkunft
And zählt ein Test, der gerade das Schwierige durch eine Attrappe ersetzt, nicht als Nachweis.
```
### AC-PLAN-28 – Messwerte sind messbar
```gherkin
Given ein Messwert, etwa eine Ladezeit
When man das Kriterium liest
Then nennt es Zahl, Bedingung und Messweg; eine unsichere Zahl ist als Annahme markiert, die nach dem ersten Messen bestätigt oder mit Zustimmung geändert wird.
```
