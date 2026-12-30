# WP-MEMBER-01 – Anmelden und die Gegenstände sehen

- Kind: build
- Status: ready
- Round: 0
- Needs: [Kommen die Anmelde-Mails wirklich an? (WP-MAIL-01)](WP-MAIL-01.md)
- Topics: Mitglieder

## Goal

Ein Mitglied gibt seine Adresse ein, öffnet den Link aus der E-Mail und sieht die Liste der Gegenstände. Auch Starten, Testen und Veröffentlichen gehen danach zum ersten Mal.

## Not part of this package

- Reservieren und „Meine Reservierungen“: kommen mit [Einen Gegenstand reservieren und zurücknehmen (WP-LOAN-01)](WP-LOAN-01.md). Die Liste zeigt hier nur Name und Bild.

## Check it with

Zwei Mitglieder und fünf Gegenstände als Testdaten. E-Mails landen beim Testen in einem Ordner statt im Netz.

## Criteria
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal goxoss) -->

### AC-MEMBER-01 – Der Link meldet an
- From: [Anmelden mit einem Link per E-Mail (FR-MEMBER-01)](../requirements/FR-MEMBER-01.md)
- Topic: Mitglieder

> Wenn ein Mitglied seine E-Mail-Adresse eingibt, muss die Website ihm einen Link schicken, der es ohne Passwort anmeldet.

<!-- wording uxglwk -->
```gherkin
Given das Mitglied mit der Adresse anna@example.org hat gerade einen Link angefordert
When es den Link innerhalb von 30 Minuten auf demselben oder einem anderen Gerät öffnet
Then ist es dort angemeldet und sieht die Liste der Gegenstände
And führt derselbe Link beim zweiten Öffnen nur zur Anmeldeseite mit der Möglichkeit, einen neuen anzufordern.
```
<!-- end -->

### AC-MEMBER-02 – Unbekannte Adressen verraten nichts
- From: [Anmelden mit einem Link per E-Mail (FR-MEMBER-01)](../requirements/FR-MEMBER-01.md)
- Topic: Mitglieder

<!-- wording vatjhh -->
```gherkin
Given niemand im Verein hat die Adresse fremd@example.org
When jemand sie eingibt
Then erscheint derselbe Text wie bei einem Mitglied, und es wird keine E-Mail verschickt.
```
<!-- end -->

## Rules
<!-- Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here. (seal dhzylz) -->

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

### SEC-LOGIN-01 – Anmeldelinks taugen nur einmal
- From: [SECURITY.md](../../SECURITY.md#sec-login-01--anmeldelinks-taugen-nur-einmal)

<!-- wording kqsxql -->
Der Link enthält mindestens 128 Bit Zufall, gilt 30 Minuten und einmal. Gespeichert ist nur sein Hashwert. Nach fünf Anforderungen in einer Stunde für dieselbe Adresse geht keine weitere E-Mail hinaus.
<!-- end -->

### ADR-STORE-01 – Eine Datenbankdatei auf dem Server
- From: [decision record](../decisions/ADR-STORE-01.md)

<!-- wording avjwkz -->
SQLite über das in Node eingebaute Modul `node:sqlite`, weil es ohne zweiten Dienst auskommt. Ein eindeutiger Schlüssel aus Gegenstand und Tag verhindert doppelte Reservierungen, nicht eine Abfrage vorher.
<!-- end -->
