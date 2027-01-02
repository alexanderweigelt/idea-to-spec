# Architecture

## Introduction and Goals

Ein kleiner Server, den eine Person nebenbei betreuen kann.

## Solution Strategy

Der Server liefert fertige HTML-Seiten und speichert in einer Datei. Kein eigenes Programm im Browser.

## Crosscutting Concepts

### ARC-DATA-01 – Mitgliedsdaten gehören dem Thema Mitglieder

- Applies to: everything
- Source: delegated
- Approved: delegated (seal rqqmug)

Name, E-Mail-Adresse und Rolle pflegt nur das Thema „Mitglieder“. „Ausleihe“ speichert zu jeder Reservierung nur die Nummer des Mitglieds und liest den Namen dort nach. Niemand löscht ein Mitglied, solange es offene Reservierungen hat.

## Deployment View

### ARC-RUN-01 – Starten und testen

- Applies to: [Der Link meldet an (AC-MEMBER-01)](docs/requirements/FR-MEMBER-01.md#ac-member-01--der-link-meldet-an)
- Source: delegated
- Approved: delegated (seal qofvor)

- Starten: `npm start`
- Testen: ein Paket mit `npm test -- <Datei>`, alles mit `npm test`

### ARC-PUBLISH-01 – Veröffentlichen und zurückkehren

- Applies to: [Alles für den nächsten Öffnungstag (AC-LOAN-05)](docs/requirements/FR-LOAN-03.md#ac-loan-05--alles-für-den-nächsten-öffnungstag)
- Source: delegated
- Approved: delegated (seal pxjpdj)

- Veröffentlichen: `npm run release`; der Befehl beginnt mit `node scripts/spec-check.mjs --release` und sichert vorher die Datenbankdatei
- Zurückkehren: `npm run rollback` startet die vorige Version mit der gesicherten Datei; spätere Reservierungen gehen dabei verloren und werden vorher ausgegeben

## Risks and Technical Debts

Der Wechsel der Datenbank wäre später aufwendig.

## Open questions
