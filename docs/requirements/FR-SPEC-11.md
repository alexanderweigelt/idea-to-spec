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

Ein geänderter Anforderungssatz ändert alle seine Kriterien. Das Skript vergleicht mit dem abgenommenen Wortlaut im fertigen Paket und ignoriert dabei nur Leerraum.
source: delegated
## Acceptance criteria
### AC-SPEC-33 – Fertiges Kriterium geändert
```gherkin
Given ein Kriterium, das nach dem Abschluss seiner Pakete geändert wurde
When das Prüfskript läuft
Then führt es dieses Kriterium als „ohne Paket“
And endet das, sobald ein neues Paket es nennt oder jemand anderes als der Autor der Änderung sie als gleichbedeutend bestätigt.
```
### AC-SPEC-38 – Gebautes wird gestrichen oder verschoben
```gherkin
Given eine gestrichene oder verschobene Funktion, die schon gebaut ist
When die Änderung eingearbeitet ist
Then verlangt ihr Kriterium, dass die Funktion fehlt, und nennt den Verbleib ihrer Daten
And entfällt die Anforderung erst nach dem Rückbau oder wird dann eine Zeile unter „Later“.
```
### AC-SPEC-39 – Umbau ohne geändertes Kriterium
```gherkin
Given eine geänderte Vorgabe ohne Kriterium, die Gebautes betrifft, etwa eine ersetzte Architekturentscheidung oder eine Farbe
When das Fach sie einarbeitet
Then legt es ein Umbaupaket an, das die Vorgabe verspricht und den Verbleib der Daten und die erneut zu prüfenden Kriterien nennt
And meldet das Skript eine [Vorgabe ohne Umbau (FR-SPEC-13)](FR-SPEC-13.md), außer eine neue Architekturentscheidung nennt selbst den Grund, warum nichts umzubauen ist.
```
### AC-SPEC-40 – Änderung nach der Veröffentlichung
```gherkin
Given eine Änderung an schon Veröffentlichtem
When ihr Paket entsteht
Then gehört es zur laufenden Etappe; ist diese schon fertig, wird sie wieder geöffnet
And steht es an erster Stelle und darf vorab veröffentlicht werden, wenn es eine Gefahr behebt.
```
