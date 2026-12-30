# Requirements

Dieses Dokument ist zuständig für die Anforderungen an die Skills von „Idea to Spec“ und ihr einziger Maßstab. Die abgelösten Prompts in lib/ werden nicht mehr daran gemessen; sie entfallen samt ihren Tests, sobald die Skills da sind.

Zum Einstieg: [FR-SCOPE-01](docs/requirements/FR-SCOPE-01.md) (Zweck), [FR-SCOPE-02](docs/requirements/FR-SCOPE-02.md) (Abgrenzung), [FR-FLOW-01](docs/requirements/FR-FLOW-01.md) (Ablauf).

## Catalog

| ID | Group | Title | Status |
|---|---|---|---|
| [FR-SCOPE-01](docs/requirements/FR-SCOPE-01.md) | SCOPE | Zweck | draft |
| [FR-SCOPE-02](docs/requirements/FR-SCOPE-02.md) | SCOPE | Abgrenzung | draft |
| [FR-FLOW-01](docs/requirements/FR-FLOW-01.md) | FLOW | Reihenfolge der Fächer | draft |
| [FR-FLOW-02](docs/requirements/FR-FLOW-02.md) | FLOW | Einheitlicher Aufbau je Skill | draft |
| [FR-FLOW-03](docs/requirements/FR-FLOW-03.md) | FLOW | Dokumentbezüge je Skill | draft |
| [FR-FLOW-04](docs/requirements/FR-FLOW-04.md) | FLOW | Ohne Anpassung nutzbar, mit Standards vorbelegt | draft |
| [FR-FLOW-05](docs/requirements/FR-FLOW-05.md) | FLOW | Höchstens 8 Skills im Kernablauf | draft |
| [FR-FLOW-06](docs/requirements/FR-FLOW-06.md) | FLOW | Eigener Skill je Fach | draft |
| [FR-FLOW-07](docs/requirements/FR-FLOW-07.md) | FLOW | Welche Sprache gilt wo | draft |
| [FR-DIALOG-01](docs/requirements/FR-DIALOG-01.md) | DIALOG | Gesprächsführung ohne Erfinden, Start mit einem Satz | draft |
| [FR-DIALOG-02](docs/requirements/FR-DIALOG-02.md) | DIALOG | Nur Wichtiges fragen, Rest als Annahme | draft |
| [FR-DIALOG-03](docs/requirements/FR-DIALOG-03.md) | DIALOG | Form der Fragen | confirmed |
| [FR-DIALOG-04](docs/requirements/FR-DIALOG-04.md) | DIALOG | Delegation „entscheide selbst“ | draft |
| [FR-DIALOG-05](docs/requirements/FR-DIALOG-05.md) | DIALOG | Fachprüfung vor dem Festschreiben | draft |
| [FR-DIALOG-06](docs/requirements/FR-DIALOG-06.md) | DIALOG | Alarme sofort, Machbarkeitsprobe zuerst | draft |
| [FR-DIALOG-07](docs/requirements/FR-DIALOG-07.md) | DIALOG | Themenliste je Fragerunde | confirmed |
| [FR-DIALOG-09](docs/requirements/FR-DIALOG-09.md) | DIALOG | Fachbegriffe erklären | draft |
| [FR-REQ-01](docs/requirements/FR-REQ-01.md) | REQ | ID und Ja/Nein-Prüfbarkeit | confirmed |
| [FR-REQ-02](docs/requirements/FR-REQ-02.md) | REQ | Erlaubte ID-Arten, sprechend und stabil | draft |
| [FR-REQ-03](docs/requirements/FR-REQ-03.md) | REQ | Themen der Anforderungsklärung | draft |
| [FR-SPEC-01](docs/requirements/FR-SPEC-01.md) | SPEC | Gemeinsame Prüfung vor den Arbeitspaketen | draft |
| [FR-SPEC-02](docs/requirements/FR-SPEC-02.md) | SPEC | Wann die Spezifikation fertig ist | draft |
| [FR-SPEC-03](docs/requirements/FR-SPEC-03.md) | SPEC | Änderungen einarbeiten ohne Neuaufbau | draft |
| [FR-SPEC-04](docs/requirements/FR-SPEC-04.md) | SPEC | Einheitliches Dokumentgerüst | draft |
| [FR-SPEC-05](docs/requirements/FR-SPEC-05.md) | SPEC | Jede Aussage hat eine ID | draft |
| [FR-SPEC-06](docs/requirements/FR-SPEC-06.md) | SPEC | Eine Datei je Anforderung, höchstens ca. 40 Zeilen | draft |
| [FR-SPEC-07](docs/requirements/FR-SPEC-07.md) | SPEC | Feste Formate, die Menschen lesen können | draft |
| [FR-SPEC-08](docs/requirements/FR-SPEC-08.md) | SPEC | Nur der geltende Stand | draft |
| [FR-SPEC-09](docs/requirements/FR-SPEC-09.md) | SPEC | Prüfskript ohne KI | draft |
| [FR-WP-01](docs/requirements/FR-WP-01.md) | WP | Verweise und Abdeckung | confirmed |
| [FR-WP-02](docs/requirements/FR-WP-02.md) | WP | Inhalt eines Arbeitspakets | draft |
| [FR-WP-03](docs/requirements/FR-WP-03.md) | WP | Ein Paket ist eine Funktion zum Ausprobieren | draft |
| [FR-WP-04](docs/requirements/FR-WP-04.md) | WP | Größtes Risiko zuerst | draft |
| [FR-WP-05](docs/requirements/FR-WP-05.md) | WP | Offene Fragen werden Klärungspakete | draft |
| [FR-RULES-01](docs/requirements/FR-RULES-01.md) | RULES | Eigener Skill für Agentenregeln | draft |
| [FR-RULES-02](docs/requirements/FR-RULES-02.md) | RULES | Agentenregeln bleiben klein | draft |
| [FR-RULES-03](docs/requirements/FR-RULES-03.md) | RULES | Agentenregeln begrenzen die Tests | draft |
| [FR-USE-01](docs/requirements/FR-USE-01.md) | USE | Übersprungener Schritt wird erkannt | draft |
| [FR-USE-02](docs/requirements/FR-USE-02.md) | USE | Skills nach offenem Standard | draft |
| [FR-USE-03](docs/requirements/FR-USE-03.md) | USE | Struktur im Zielprojekt anlegen und pflegen | draft |
| [FR-USE-04](docs/requirements/FR-USE-04.md) | USE | Nur nötige Regeln | draft |
| [FR-USE-05](docs/requirements/FR-USE-05.md) | USE | An einem echten Projekt bewährt | draft |

## Open questions

- [ ] <a id="oq-dialog-04"></a>**OQ-DIALOG-04** – Wie behält man den Überblick über alles Offene und macht in einem neuen Gespräch weiter?
  - recommendation: Keine eigene Datei; Offenes steht als OQ im Fachdokument, und das Prüfskript listet es auf.
- [ ] <a id="oq-rules-01"></a>**OQ-RULES-01** – assumption: Genügen 4 KB je AGENTS.md und 12 KB für alle zusammen als Startwerte?
  - recommendation: Ja, und nach dem ersten echten Projekt anpassen.
- [ ] <a id="oq-rules-02"></a>**OQ-RULES-02** – Soll AGENTS.md weiterhin eigene Sicherheitsregeln je Technik enthalten?
  - recommendation: Nein, nur ein Verweis auf SECURITY.md; so steht jede Regel an einer Stelle.
