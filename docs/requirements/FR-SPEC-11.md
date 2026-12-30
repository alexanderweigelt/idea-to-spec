# FR-SPEC-11 – Was eine Änderung mit Paketen macht
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Wenn sich ein Kriterium oder eine Vorgabe ändert, muss jedes betroffene Paket nach seinem Stand behandelt werden, und ein fertiges bleibt fertig.
## Rationale
| Änderung | Paket offen | in Arbeit | fertig |
|---|---|---|---|
| neu | in ein passendes oder ein neues Paket | neues Paket | neues Paket |
| geändert | neue Fassung gilt | neue Fassung gilt, das ist kein Mangel | neues Paket |
| gestrichen, verschoben | fällt heraus, ein leeres Paket wird „dropped“ | fällt heraus, sein Code wird nicht übernommen | Rückbau als neues Paket |

Ein geänderter Anforderungssatz ändert alle seine Kriterien. Das Skript vergleicht mit dem abgenommenen Wortlaut im fertigen Paket.
source: delegated
## Acceptance criteria
### AC-SPEC-33 – Fertiges Kriterium geändert
```gherkin
Given ein Kriterium, das nach dem Abschluss seiner Pakete geändert wurde
When das Prüfskript läuft
Then führt es nur dieses als „ohne Paket“, bis ein neues es nennt oder jemand anderes als der Autor der Änderung sie im fertigen Paket als gleichbedeutend bestätigt.
```
### AC-SPEC-38 – Gebautes wird gestrichen oder verschoben
```gherkin
Given eine gestrichene oder verschobene Funktion, die schon gebaut ist
When die Änderung eingearbeitet ist
Then verlangt ihr Kriterium das Fehlen der Funktion und nennt den Verbleib ihrer Daten; erst nach dem Rückbau entfällt die Anforderung oder wird zur Zeile unter „Later“.
```
### AC-SPEC-39 – Umbau ohne geändertes Kriterium
```gherkin
Given eine geänderte Vorgabe ohne Kriterium, etwa eine ersetzte Architekturentscheidung oder eine Farbe, die Gebautes betrifft
When das Fach sie einarbeitet
Then legt es das Umbaupaket an, das sie nennt, dazu den Verbleib der Daten und die Kriterien, die danach erneut zu prüfen sind, auch durch Menschen, und das Skript meldet eine ersetzte Entscheidung ohne Paket oder Vermerk „kein Umbau“.
```
### AC-SPEC-40 – Änderung nach der Veröffentlichung
```gherkin
Given eine Änderung an schon Veröffentlichtem
When ihr Paket entsteht
Then gehört es zur laufenden Etappe, und ist die letzte schon fertig, wird sie dafür wieder geöffnet; behebt es eine Gefahr, steht es an erster Stelle und darf vorab veröffentlicht werden.
```
