# WP-LOAN-02 – Der Ladendienst sieht, was zurückzulegen ist

- Kind: build
- Status: ready
- Round: 0
- Needs: [Einen Gegenstand reservieren und zurücknehmen (WP-LOAN-01)](WP-LOAN-01.md)
- Topics: Ausleihe

## Goal

Der Ladendienst öffnet am Telefon die Liste für den nächsten Öffnungstag und packt danach. Weil die Seite danach wirklich benutzt wird, liefert das Paket auch Veröffentlichen und Zurückkehren.

## Not part of this package

- Abhaken beim Ausgeben: niemand hat es bisher verlangt.

## Unchecked

- [Auf dem iPhone mit Vorlesefunktion bedienbar (AC-LOAN-06)](../requirements/FR-LOAN-03.md#ac-loan-06--auf-dem-iphone-mit-vorlesefunktion-bedienbar) – missing: ein iPhone; checked in [Liste mit Vorlesefunktion auf dem iPhone prüfen (WP-PHONE-01)](WP-PHONE-01.md)

## Criteria
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal xiwysr) -->

### AC-LOAN-05 – Alles für den nächsten Öffnungstag
- From: [Liste für den Ladendienst (FR-LOAN-03)](../requirements/FR-LOAN-03.md)
- Topic: Ausleihe

> Während der Ladendienst angemeldet ist, muss die Website ihm zeigen, welche Gegenstände für den nächsten Öffnungstag zurückzulegen sind.

<!-- wording ltilps -->
```gherkin
Given drei Reservierungen für Samstag und eine für den Samstag danach
When der Ladendienst am Freitag die Liste öffnet
Then sieht er genau die drei, jeweils mit Gegenstand und Name des Mitglieds
And sieht ein Mitglied ohne Ladendienst diese Seite nicht, auch nicht über ihre Adresse.
```
<!-- end -->
<!-- entry ugbieh -->

### AC-LOAN-06 – Auf dem iPhone mit Vorlesefunktion bedienbar
- From: [Liste für den Ladendienst (FR-LOAN-03)](../requirements/FR-LOAN-03.md)
- Topic: Ausleihe

<!-- wording rajhmr -->
```gherkin
Given ein iPhone mit eingeschaltetem VoiceOver und drei Reservierungen für Samstag
When der Ladendienst die Liste durchgeht
Then liest VoiceOver zu jeder Zeile zuerst den Gegenstand und dann den Namen vor.
```
<!-- end -->
<!-- entry crivkl -->

## Rules
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal nbcalu) -->

### LEG-DATA-01 – Nur nötige Daten der Mitglieder
- From: [LEGAL.md](../../LEGAL.md#leg-data-01--nur-nötige-daten-der-mitglieder)

<!-- wording mflrxt -->
Gespeichert werden Name, E-Mail-Adresse und Reservierungen. Reservierungen werden 12 Monate nach dem Öffnungstag gelöscht.
<!-- end -->
<!-- entry putczb -->

### UI-COLOR-01 – Farben haben feste Bedeutungen
- From: [DESIGN.md](../../DESIGN.md#ui-color-01--farben-haben-feste-bedeutungen)

<!-- wording arhros -->
Text ist colors.text (#1B1B1B) auf colors.background (#FFFFFF), Knöpfe sind colors.primary (#1F5F4A) mit weißer Schrift, Fehler colors.error (#A32020). Jede Meldung sagt auch in Worten, was los ist.
<!-- end -->
<!-- entry yhbitx -->

### UI-TYPE-01 – Lesbar am kleinen Telefon
- From: [DESIGN.md](../../DESIGN.md#ui-type-01--lesbar-am-kleinen-telefon)

<!-- wording qczinn -->
Fließtext: typography.body (fontFamily system-ui, fontSize 16px, lineHeight 1.5). Bei 320 Pixel Breite und bei 200 % Schriftgröße ist nichts abgeschnitten. Bedienelemente sind mindestens 24 × 24 Pixel groß und mit der Tastatur erreichbar.
<!-- end -->
<!-- entry fdqqbs -->

### UI-STATE-01 – Leer, geklappt, schiefgegangen
- From: [DESIGN.md](../../DESIGN.md#ui-state-01--leer-geklappt-schiefgegangen)

<!-- wording vkapjy -->
- Leer: ein Satz sagt, was hier stehen wird, mit Knopf zum nächsten Schritt.
- Geklappt: Die geänderte Zeile zeigt den neuen Stand, eine Meldung darüber nennt ihn in Worten.
- Schiefgegangen: Die Meldung steht direkt beim Knopf, Eingaben bleiben erhalten.
<!-- end -->
<!-- entry ahfazy -->

### ARC-DATA-01 – Mitgliedsdaten gehören dem Thema Mitglieder
- From: [ARCHITECTURE.md](../../ARCHITECTURE.md#arc-data-01--mitgliedsdaten-gehören-dem-thema-mitglieder)

<!-- wording mxbgws -->
Name, E-Mail-Adresse und Rolle pflegt nur das Thema „Mitglieder“. „Ausleihe“ speichert zu jeder Reservierung nur die Nummer des Mitglieds und liest den Namen dort nach. Niemand löscht ein Mitglied, solange es offene Reservierungen hat.
<!-- end -->
<!-- entry zkbzen -->

### ARC-PUBLISH-01 – Veröffentlichen und zurückkehren
- From: [ARCHITECTURE.md](../../ARCHITECTURE.md#arc-publish-01--veröffentlichen-und-zurückkehren)

<!-- wording rsnjwv -->
- Veröffentlichen: `npm run release`; der Befehl beginnt mit `node scripts/spec-check.mjs --release` und sichert vorher die Datenbankdatei
- Zurückkehren: `npm run rollback` startet die vorige Version mit der gesicherten Datei; spätere Reservierungen gehen dabei verloren und werden vorher ausgegeben
<!-- end -->
<!-- entry teyqbf -->

### SEC-ACCESS-01 – Jede Anfrage prüft die Rechte auf dem Server
- From: [SECURITY.md](../../SECURITY.md#sec-access-01--jede-anfrage-prüft-die-rechte-auf-dem-server)

<!-- wording ncwchs -->
Wer ohne Anmeldung oder mit fremder Nummer etwas abruft oder ändert, bekommt „Nicht gefunden“, und es ändert sich nichts.
<!-- end -->
<!-- entry rignqw -->

### ADR-STORE-01 – Eine Datenbankdatei auf dem Server
- From: [decision record](../decisions/ADR-STORE-01.md)

<!-- wording lzyxio -->
SQLite über das in Node eingebaute Modul `node:sqlite`, weil es ohne zweiten Dienst auskommt.
<!-- end -->
<!-- entry ozwtbh -->
