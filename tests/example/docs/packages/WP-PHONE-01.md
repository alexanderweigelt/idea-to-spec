# WP-PHONE-01 – Liste mit Vorlesefunktion auf dem iPhone prüfen

- Kind: clarify
- Status: ready
- Round: 0
- Needs: [Der Ladendienst sieht, was zurückzulegen ist (WP-LOAN-02)](WP-LOAN-02.md)
- Topics: Ausleihe

## Goal

Danach ist bestätigt, dass der Ladendienst die Liste auch mit VoiceOver benutzen kann.

## Who

Jemand vom Ladendienst mit eigenem iPhone, etwa zehn Minuten.

## Criteria
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal zyckwp) -->

### AC-LOAN-06 – Auf dem iPhone mit Vorlesefunktion bedienbar
- From: [Liste für den Ladendienst (FR-LOAN-03)](../requirements/FR-LOAN-03.md)
- Topic: Ausleihe

> Während der Ladendienst angemeldet ist, muss die Website ihm zeigen, welche Gegenstände für den nächsten Öffnungstag zurückzulegen sind.

<!-- wording rajhmr -->
```gherkin
Given ein iPhone mit eingeschaltetem VoiceOver und drei Reservierungen für Samstag
When der Ladendienst die Liste durchgeht
Then liest VoiceOver zu jeder Zeile zuerst den Gegenstand und dann den Namen vor.
```
<!-- end -->
<!-- entry epdgpc -->
