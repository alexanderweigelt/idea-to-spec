---
status: accepted
---
# ADR-STORE-01 – Eine Datenbankdatei auf dem Server

- Applies to: everything
- Source: delegated
- Approved: project-lead (seal zffgke)

## Context and Problem Statement

Reservierungen müssen gleichzeitige Zugriffe überstehen. Betreiben soll das eine Person für höchstens 10 € im Monat.

## Considered Options

* SQLite in einer Datei
* PostgreSQL als eigener Dienst

## Decision Outcome

SQLite über das in Node eingebaute Modul `node:sqlite`, weil es ohne zweiten Dienst auskommt. Ein eindeutiger Schlüssel aus Gegenstand und Tag verhindert doppelte Reservierungen, nicht eine Abfrage vorher.

### Consequences

* Sichern heißt eine Datei kopieren.
* Mehrere Server gleichzeitig sind nicht möglich. Neu entscheiden, wenn mehr als ein Laden mitmacht.
