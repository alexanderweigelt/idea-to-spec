# FR-LOAN-03 – Liste für den Ladendienst

- Topic: Ausleihe
- Source: user
- Approved: project-lead (seal yybirl)

## Statement

Während der Ladendienst angemeldet ist, muss die Website ihm zeigen, welche Gegenstände für den nächsten Öffnungstag zurückzulegen sind.

## Why

Der Ladendienst packt am Vorabend, oft nur mit dem Telefon in der Hand.

## Cases

- Joins later: [Alles für den nächsten Öffnungstag (AC-LOAN-05)](#ac-loan-05--alles-für-den-nächsten-öffnungstag)
- Leaves early: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](FR-LOAN-02.md#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Comes back: cannot happen – die Liste entsteht bei jedem Öffnen neu
- Two at once: cannot happen – die Liste wird nur gelesen
- Interrupted or repeated: [Leer, geklappt, schiefgegangen (UI-STATE-01)](../../DESIGN.md#ui-state-01--leer-geklappt-schiefgegangen)
- Corrected later: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](FR-LOAN-02.md#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Unusual day or amount: [Alles für den nächsten Öffnungstag (AC-LOAN-05)](#ac-loan-05--alles-für-den-nächsten-öffnungstag)

## Acceptance criteria

### AC-LOAN-05 – Alles für den nächsten Öffnungstag

```gherkin
Given drei Reservierungen für Samstag und eine für den Samstag danach
When der Ladendienst am Freitag die Liste öffnet
Then sieht er genau die drei, jeweils mit Gegenstand und Name des Mitglieds
And sieht ein Mitglied ohne Ladendienst diese Seite nicht, auch nicht über ihre Adresse.
```

### AC-LOAN-06 – Auf dem iPhone mit Vorlesefunktion bedienbar

```gherkin
Given ein iPhone mit eingeschaltetem VoiceOver und drei Reservierungen für Samstag
When der Ladendienst die Liste durchgeht
Then liest VoiceOver zu jeder Zeile zuerst den Gegenstand und dann den Namen vor.
```
