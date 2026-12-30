# FR-LOAN-02 – Eine Reservierung zurücknehmen

- Topic: Ausleihe
- Source: delegated
- Approved: project-lead (seal uaoftk)

## Statement

Wenn ein Mitglied eine eigene Reservierung vor dem Öffnungstag zurücknimmt, muss die Website den Gegenstand sofort wieder freigeben.

## Why

Sonst bleibt ein Gegenstand liegen, den andere brauchen.

## Acceptance criteria

### AC-LOAN-04 – Zurückgenommen heißt wieder frei

```gherkin
Given Anna hat die Bohrmaschine für den 8. Mai 2027 reserviert
When sie die Reservierung am 7. Mai zurücknimmt
Then kann Ben sie sofort für den 8. Mai reservieren
And kann Anna sie erneut reservieren, solange niemand schneller war.
```
