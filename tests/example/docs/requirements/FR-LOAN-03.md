# FR-LOAN-03 – Liste für den Ladendienst

- Topic: Ausleihe
- Source: user ("Der Ladendienst muss morgens wissen, was er zurücklegt.")
- Approved: project-lead (seal ylbeku)

## Statement

Während der Ladendienst angemeldet ist, muss die Website ihm zeigen, welche Gegenstände für den nächsten Öffnungstag zurückzulegen sind.

## Why

Der Ladendienst packt am Vorabend, oft nur mit dem Telefon in der Hand.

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
