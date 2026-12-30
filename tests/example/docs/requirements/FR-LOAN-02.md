# FR-LOAN-02 – Eine Reservierung zurücknehmen

- Topic: Ausleihe
- Source: delegated
- Approved: project-lead (seal hjqhxg)

## Statement

Wenn ein Mitglied eine eigene Reservierung vor dem Öffnungstag zurücknimmt, muss die Website den Gegenstand sofort wieder freigeben.

## Why

Sonst bleibt ein Gegenstand liegen, den andere brauchen.

## Cases

- Joins later: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Leaves early: cannot happen – wer nicht mehr Mitglied ist, meldet sich nicht mehr an
- Comes back: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Two at once: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Interrupted or repeated: [Leer, geklappt, schiefgegangen (UI-STATE-01)](../../DESIGN.md#ui-state-01--leer-geklappt-schiefgegangen)
- Corrected later: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Unusual day or amount: cannot happen – zurücknehmen geht an jedem Tag davor

## Acceptance criteria

### AC-LOAN-04 – Zurückgenommen heißt wieder frei

```gherkin
Given Anna hat die Bohrmaschine für den 8. Mai 2027 reserviert
When sie die Reservierung am 7. Mai zurücknimmt
Then kann Ben sie sofort für den 8. Mai reservieren
And kann Anna sie erneut reservieren, solange niemand schneller war.
```
