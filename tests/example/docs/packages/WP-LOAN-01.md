# WP-LOAN-01 – Einen Gegenstand reservieren und zurücknehmen

- Kind: build
- Status: ready
- Round: 0
- Needs: [Anmelden und die Gegenstände sehen (WP-MEMBER-01)](WP-MEMBER-01.md)
- Topics: Ausleihe

## Goal

Ein Mitglied reserviert einen Gegenstand für einen Öffnungstag, findet ihn unter „Meine Reservierungen“ und kann ihn wieder freigeben.

## Not part of this package

- Die Liste für den Ladendienst: kommt mit [Der Ladendienst sieht, was zurückzulegen ist (WP-LOAN-02)](WP-LOAN-02.md).

## Check it with

Zwei Browser, angemeldet als Anna und als Ben. Das heutige Datum lässt sich für Tests einstellen.

## Criteria
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal ywhoaf) -->

### AC-LOAN-01 – Reserviert heißt für andere belegt
- From: [Einen Gegenstand reservieren (FR-LOAN-01)](../requirements/FR-LOAN-01.md)
- Topic: Ausleihe

> Wenn ein angemeldetes Mitglied einen freien Gegenstand und einen Öffnungstag wählt, muss die Website den Gegenstand für dieses Mitglied und diesen Tag zurücklegen.

<!-- wording rvbwkt -->
```gherkin
Given die Bohrmaschine ist am Samstag, dem 8. Mai 2027, frei
When Anna sie für diesen Tag reserviert
Then sieht Anna sie unter „Meine Reservierungen“, auch nach dem Schließen des Browsers
And steht sie bei Ben für diesen Tag als belegt, ohne Annas Namen.
```
<!-- end -->

### AC-LOAN-02 – Im selben Moment gewinnt nur einer
- From: [Einen Gegenstand reservieren (FR-LOAN-01)](../requirements/FR-LOAN-01.md)
- Topic: Ausleihe

<!-- wording lvcvjk -->
```gherkin
Given Anna und Ben haben beide die freie Bohrmaschine für denselben Tag geöffnet
When beide im selben Moment „Reservieren“ drücken
Then bekommt genau einer die Reservierung
And liest der andere „Gerade vergeben“ und sieht die nächsten drei freien Tage.
```
<!-- end -->

### AC-LOAN-03 – Nur an Öffnungstagen
- From: [Einen Gegenstand reservieren (FR-LOAN-01)](../requirements/FR-LOAN-01.md)
- Topic: Ausleihe

<!-- wording rdjnlt -->
```gherkin
Given der Laden öffnet samstags, ist aber am 1. Mai 2027 und vom 24. Juli bis 5. September 2027 geschlossen
When ein Mitglied im April 2027 einen Tag auswählt
Then lassen sich nur Samstage außerhalb dieser Tage wählen.
```

Assumption (agreed): Reservieren geht höchstens drei Monate im Voraus. Die Schließtage stehen in einer Datei, die pflegt, wer die Website betreut.
<!-- end -->

### AC-LOAN-04 – Zurückgenommen heißt wieder frei
- From: [Eine Reservierung zurücknehmen (FR-LOAN-02)](../requirements/FR-LOAN-02.md)
- Topic: Ausleihe

> Wenn ein Mitglied eine eigene Reservierung vor dem Öffnungstag zurücknimmt, muss die Website den Gegenstand sofort wieder freigeben.

<!-- wording ffwnpu -->
```gherkin
Given Anna hat die Bohrmaschine für den 8. Mai 2027 reserviert
When sie die Reservierung am 7. Mai zurücknimmt
Then kann Ben sie sofort für den 8. Mai reservieren
And kann Anna sie erneut reservieren, solange niemand schneller war.
```
<!-- end -->

## Rules
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal oyhnfm) -->

### LEG-DATA-01 – Nur nötige Daten der Mitglieder
- From: [LEGAL.md](../../LEGAL.md#leg-data-01--nur-nötige-daten-der-mitglieder)

<!-- wording mflrxt -->
Gespeichert werden Name, E-Mail-Adresse und Reservierungen. Reservierungen werden 12 Monate nach dem Öffnungstag gelöscht.
<!-- end -->

### UI-COLOR-01 – Farben haben feste Bedeutungen
- From: [DESIGN.md](../../DESIGN.md#ui-color-01--farben-haben-feste-bedeutungen)

<!-- wording arhros -->
Text ist colors.text (#1B1B1B) auf colors.background (#FFFFFF), Knöpfe sind colors.primary (#1F5F4A) mit weißer Schrift, Fehler colors.error (#A32020). Jede Meldung sagt auch in Worten, was los ist.
<!-- end -->

### UI-TYPE-01 – Lesbar am kleinen Telefon
- From: [DESIGN.md](../../DESIGN.md#ui-type-01--lesbar-am-kleinen-telefon)

<!-- wording qczinn -->
Fließtext: typography.body (fontFamily system-ui, fontSize 16px, lineHeight 1.5). Bei 320 Pixel Breite und bei 200 % Schriftgröße ist nichts abgeschnitten. Bedienelemente sind mindestens 24 × 24 Pixel groß und mit der Tastatur erreichbar.
<!-- end -->

### UI-STATE-01 – Leer, geklappt, schiefgegangen
- From: [DESIGN.md](../../DESIGN.md#ui-state-01--leer-geklappt-schiefgegangen)

<!-- wording vkapjy -->
- Leer: ein Satz sagt, was hier stehen wird, mit Knopf zum nächsten Schritt.
- Geklappt: Die geänderte Zeile zeigt den neuen Stand, eine Meldung darüber nennt ihn in Worten.
- Schiefgegangen: Die Meldung steht direkt beim Knopf, Eingaben bleiben erhalten.
<!-- end -->

### ARC-DATA-01 – Mitgliedsdaten gehören dem Thema Mitglieder
- From: [ARCHITECTURE.md](../../ARCHITECTURE.md#arc-data-01--mitgliedsdaten-gehören-dem-thema-mitglieder)

<!-- wording mxbgws -->
Name, E-Mail-Adresse und Rolle pflegt nur das Thema „Mitglieder“. „Ausleihe“ speichert zu jeder Reservierung nur die Nummer des Mitglieds und liest den Namen dort nach. Niemand löscht ein Mitglied, solange es offene Reservierungen hat.
<!-- end -->

### ARC-RUN-01 – Starten, testen, veröffentlichen, zurückkehren
- From: [ARCHITECTURE.md](../../ARCHITECTURE.md#arc-run-01--starten-testen-veröffentlichen-zurückkehren)

<!-- wording bihafq -->
- Starten: `npm start`
- Testen: ein Paket mit `npm test -- <Datei>`, alles mit `npm test`
- Veröffentlichen: `npm run release`; der Befehl beginnt mit `node scripts/spec-check.mjs --release` und sichert vorher die Datenbankdatei
- Zurückkehren: `npm run rollback` startet die vorige Version mit der gesicherten Datei; spätere Reservierungen gehen dabei verloren und werden vorher ausgegeben
<!-- end -->

### SEC-ACCESS-01 – Jede Anfrage prüft die Rechte auf dem Server
- From: [SECURITY.md](../../SECURITY.md#sec-access-01--jede-anfrage-prüft-die-rechte-auf-dem-server)

<!-- wording ncwchs -->
Wer ohne Anmeldung oder mit fremder Nummer etwas abruft oder ändert, bekommt „Nicht gefunden“, und es ändert sich nichts.
<!-- end -->

### ADR-STORE-01 – Eine Datenbankdatei auf dem Server
- From: [decision record](../decisions/ADR-STORE-01.md)

<!-- wording avjwkz -->
SQLite über das in Node eingebaute Modul `node:sqlite`, weil es ohne zweiten Dienst auskommt. Ein eindeutiger Schlüssel aus Gegenstand und Tag verhindert doppelte Reservierungen, nicht eine Abfrage vorher.
<!-- end -->
