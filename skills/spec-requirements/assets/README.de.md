## IDs lesen

Jede ID hat die Form Art-Gruppe-Nummer. Eine vergebene ID ändert sich nie und wird nie neu vergeben.

| Art | Bedeutung |
|---|---|
| FR | Anforderung |
| DES | Designanforderung |
| SEC | Sicherheitsanforderung |
| AC | Abnahmekriterium einer Anforderung |
| ADR | Architekturentscheidung |
| OQ | offene Frage |
| WP | Arbeitspaket |

| Status | Bedeutung |
|---|---|
| draft, proposed | noch nicht zugestimmt |
| confirmed, accepted | gilt |
| superseded | durch eine neuere Entscheidung ersetzt |
| open | Paket noch nicht fertig; mit `round` hat jemand begonnen |
| review | Paket wartet auf die Abnahme |
| done | Paket gebaut und von jemand anderem abgenommen |
| dropped | Paket entfällt |

| Gruppe | Thema |
|---|---|

## Specification

Zuerst lesen: [REQUIREMENTS.md](REQUIREMENTS.md) sagt, was gebaut wird und warum. Wer bauen will, nimmt ein Paket aus WORK_PACKAGES.md, sobald es Pakete gibt.

Etwas von Hand ändern: die Datei der Anforderung im Texteditor ändern, dann `node scripts/spec-check.mjs` ausführen. Das Skript erneuert alle erzeugten Stellen, prüft die Dokumente und sagt, was noch zu tun ist.

Weiterplanen: Sage deinem Agenten „Mach mit der Spezifikation weiter“. Er liest den Stand aus den Dateien.

Freigaben:
