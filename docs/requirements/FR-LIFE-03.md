# FR-LIFE-03 – Neu ordnen statt flicken
Owner: REQUIREMENTS.md · Group: LIFE · Status: draft
## Statement
Wenn eine Änderung nur noch als weiterer Flicken möglich wäre, muss der Skill das betroffene Thema als Ganzes neu schreiben, bevor er die Änderung aufnimmt.
## Beispiel
- **Schlecht:** Trainer dürfen buchen, außer in den Ferien, außer der Cheftrainer, außer mittwochs.
- **Gut:** Vor der nächsten Ausnahme wird „Wer darf wann buchen?“ einmal im Ganzen neu geschrieben, etwa als kleine Tabelle.
## Rationale
Die Anforderungen dieses Projekts wuchsen durch viele einzelne Ergänzungen auf 50 Dateien mit 188 Kriterien. Dasselbe droht jedem Projekt, das über Jahre gepflegt wird. Ein Wunsch über mehrere Themen ist kein Anlass, er wird [aufgeteilt (FR-LIFE-01)](FR-LIFE-01.md). Was eine Gefahr behebt, wird sofort eingearbeitet und erst danach neu geordnet.
source: user, delegated
## Acceptance criteria
### AC-LIFE-09 – Woran man es erkennt
```gherkin
Given eine Änderung
When der Skill sie einarbeiten will
Then ordnet er neu, wenn sie nur als Ausnahme von einer bestehenden Aussage ginge oder wenn dieselbe Stelle wegen desselben Problems zum zweiten Mal dran wäre
And ordnet er nur das kleinste Stück neu, das die Ursache beseitigt; mehr als ein Thema nur, wenn die Projektleitung nach einer Schätzung des Aufwands zustimmt.
```
### AC-LIFE-10 – Vom Zweck aus neu schreiben
```gherkin
Given ein Thema, das neu geordnet wird
When der Skill schreibt
Then geht er von Zweck, Vorgaben, Entscheidungen und bekannten Problemen aus und nimmt den alten Text erst danach zur Kontrolle.
```
### AC-LIFE-11 – Nichts geht still verloren
```gherkin
Given der alte und der neue Text
When beide verglichen werden
Then ist jede alte Aussage zugeordnet: bleibt, ging auf, steht woanders oder entfällt mit Grund
And stimmt jeder Verantwortliche zu, dessen Aussage entfällt oder ihren Sinn ändert, auch wenn sie einem anderen Fach gehört.
```
### AC-LIFE-12 – In einem Schritt ersetzt
```gherkin
Given ein neu geordnetes Thema
When es das alte ersetzt
Then geschieht das in einer einzigen Änderung ohne Nebeneinander, und kein Paket des Themas ist gerade in Arbeit
And behält Gleichbedeutendes seine Kennung und wird nach der Prüfung auf gleichen Sinn nicht neu gebaut.
```
