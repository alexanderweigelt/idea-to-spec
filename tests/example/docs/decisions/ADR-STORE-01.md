---
status: accepted
---
# ADR-STORE-01 – Eine Datenbankdatei auf dem Server

- Applies to: everything
- Source: delegated
- Approved: delegated (seal zudgax)

## Context and Problem Statement

Reservierungen müssen gleichzeitige Zugriffe überstehen. Betreiben soll das eine Person für höchstens 10 € im Monat.

## Considered Options

* SQLite in einer Datei
* PostgreSQL als eigener Dienst

## Decision Outcome

SQLite über das in Node eingebaute Modul `node:sqlite`, weil es ohne zweiten Dienst auskommt.

### Consequences

* Sichern heißt eine Datei kopieren.
* Mehrere Server gleichzeitig sind nicht möglich. Neu entscheiden, wenn mehr als ein Laden mitmacht.
