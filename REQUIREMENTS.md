# Requirements

Zuständig für die Anforderungen an die Skills von „Idea to Spec“ und ihr einziger Maßstab. Diese Seite erklärt das Ganze. Die Einzelanforderungen darunter machen es prüfbar und folgen demselben Weg.

## Goal

Idea to Spec erzeugt eine Spezifikation mit Arbeitspaketen, mit der ein Entwickler oder ein Coding Agent problemlos arbeiten kann: ohne Rückfragen bauen, eindeutig prüfen, jederzeit weitergeben. In früheren Projekten ging das nie sauber. Sie blieben in der Planung stecken, oder beim Bauen zeigten sich gravierende Lücken.

## Users

- **Projektleitung und Fachleute** für Recht, Design, Architektur und Sicherheit legen fest, was gilt. Jedes Fach hat seinen eigenen Skill und seine eigenen Dokumente.
- **Entwickler und Coding Agents** bauen und prüfen nach den Arbeitspaketen.
- **Jeder von ihnen** kann die Dokumente lesen, ohne Kürzel nachzuschlagen, und notfalls von Hand pflegen.

## Der Weg

1. **Einstieg.** Entweder liegt ein unterschriebener Vertrag vor. Dann entstehen die Anforderungen daraus, und nichts Geschuldetes geht verloren. Oder es gibt nur eine grobe Idee. Dann führt der Skill mit gut vorbereiteten Fragen zu fertigen Anforderungen. Er fragt nur, was das Ergebnis spürbar ändert und nur der Mensch wissen kann.
2. **Versteckte Schwierigkeiten.** Oft verdeckt ein einfaches Wort ein ganzes Handwerk. Die KI geht deshalb jede Kernfunktion durch, bevor sie plant. Findet sie so etwas, ändert sich der Plan: ein fertiges Produkt, weniger Umfang, eine frühe Prüfung unter echten Bedingungen. Könnte das Vorhaben daran ganz scheitern, wird es zuerst ausprobiert.
3. **Fächer.** Die Fachrichtungen legen nacheinander ihre Rahmenbedingungen fest, immer nur für den nächsten nutzbaren Teil, die Etappe.
4. **Gemeinsame Prüfung.** Widersprüche und Lücken werden gelöst, dann gibt die Projektleitung die Etappe frei.
5. **Arbeitspakete.** Die Etappe wird in wenige Pakete geteilt.
6. **Bauen und abnehmen.** Ein Entwickler nimmt sich ein Paket, oder ein Agent arbeitet eines nach dem anderen ab. Jemand anderes probiert das Ergebnis aus. Jede Abnahme kommt zu einem Ende. Geht der Plan nicht auf, hält das Paket an, und die Planung ändert ihn.
7. **Leben.** Nach der Veröffentlichung geht es weiter. Anforderungen kommen hinzu, fallen weg oder werden verschoben, Design, Sicherheit und Architektur ändern sich. Dafür gibt es jederzeit denselben Weg: an einer Stelle ändern, Betroffenes erkennen, zustimmen lassen, daraus Pakete machen. Eine kleine Änderung bleibt ein kleiner Vorgang.

## Wie es sich für den Menschen anfühlt

Ein Satz genügt zum Start, danach geht es im selben Gespräch weiter, auch wenn eine Person alle Rollen hat. Angehalten wird nur, wenn der Mensch etwas beantworten, ausprobieren oder freigeben muss. Er weiß immer, wo er steht, sieht, was für ihn entschieden wurde, und kann jederzeit aufhören und später weitermachen. Der Aufwand und der Verbrauch wachsen mit dem Vorhaben: Eine kleine Seite ist schnell geplant, ein großes Portal wird von keiner festen Zahl aufgehalten.

## Was ein Arbeitspaket ist

Ein Ticket, wie in Jira. Es liefert eine neue Sache, die man ausprobieren kann, und ist für sich allein verständlich: was zu bauen ist, woran man erkennt, dass es fertig ist, was dafür schon gilt und was noch nicht. Es ist eindeutig und erschöpfend, niemand muss etwas dazu erfinden.

## Wann das Ziel erreicht ist

An einem echten Projekt haben andere als die Autoren der Skills die Pakete einer Etappe ohne inhaltliche Rückfragen gebaut und geprüft, und ein unbeteiligter Mensch hat ein Paket allein verstanden. Das Gleiche gelingt danach mit einer Änderung.

## Stage

Erste Etappe: alle Skills außer dem für Recht samt Vorlagen und Prüfskript. Recht folgt, wenn sie sich so bewährt haben. Die alten Prompts in lib/ gelten nicht mehr und entfallen samt ihren Tests, sobald alle Skills da sind.

## Catalog

### Ziel und Grenzen

| Requirement | ID | Status |
|---|---|---|
| [Zweck](docs/requirements/FR-SCOPE-01.md) | FR-SCOPE-01 | draft |
| [Abgrenzung](docs/requirements/FR-SCOPE-02.md) | FR-SCOPE-02 | draft |
| [Fertig heißt: Andere können damit arbeiten](docs/requirements/FR-USE-05.md) | FR-USE-05 | draft |

### Einstieg: Vertrag oder Idee

| Requirement | ID | Status |
|---|---|---|
| [Ein Vertrag als bindender Einstieg](docs/requirements/FR-REQ-04.md) | FR-REQ-04 | draft |
| [Gesprächsführung ohne Erfinden, Start mit einem Satz](docs/requirements/FR-DIALOG-01.md) | FR-DIALOG-01 | draft |
| [Themen der Anforderungsklärung](docs/requirements/FR-REQ-03.md) | FR-REQ-03 | draft |
| [Nur fragen, was zählt, Rest als Annahme](docs/requirements/FR-DIALOG-02.md) | FR-DIALOG-02 | draft |
| [Form der Fragen](docs/requirements/FR-DIALOG-03.md) | FR-DIALOG-03 | draft |
| [Delegation „entscheide selbst“](docs/requirements/FR-DIALOG-04.md) | FR-DIALOG-04 | draft |
| [Fachprüfung vor dem Festschreiben](docs/requirements/FR-DIALOG-05.md) | FR-DIALOG-05 | draft |
| [Alarme sofort](docs/requirements/FR-DIALOG-06.md) | FR-DIALOG-06 | draft |
| [Ein Start genügt, angehalten wird nur für den Menschen](docs/requirements/FR-DIALOG-10.md) | FR-DIALOG-10 | draft |
| [Der Mensch weiß, wo er steht und was für ihn entschieden wurde](docs/requirements/FR-DIALOG-11.md) | FR-DIALOG-11 | draft |

### Etappen, Risiko und Fächer

| Requirement | ID | Status |
|---|---|---|
| [Planen in Etappen](docs/requirements/FR-FLOW-08.md) | FR-FLOW-08 | draft |
| [Versteckte Schwierigkeiten finden und den Plan danach richten](docs/requirements/FR-FLOW-11.md) | FR-FLOW-11 | draft |
| [Riskantes sofort erproben](docs/requirements/FR-WP-04.md) | FR-WP-04 | draft |
| [Reihenfolge der Fächer](docs/requirements/FR-FLOW-01.md) | FR-FLOW-01 | draft |
| [Eigener Skill je Fach](docs/requirements/FR-FLOW-06.md) | FR-FLOW-06 | draft |
| [Ohne Anpassung nutzbar, mit Standards vorbelegt](docs/requirements/FR-FLOW-04.md) | FR-FLOW-04 | draft |
| [Der Aufwand wächst mit dem Vorhaben](docs/requirements/FR-FLOW-09.md) | FR-FLOW-09 | draft |
| [Was jedes Fach mindestens bedenkt](docs/requirements/FR-FLOW-10.md) | FR-FLOW-10 | draft |

### Gemeinsame Prüfung und Freigabe

| Requirement | ID | Status |
|---|---|---|
| [Gemeinsame Prüfung vor den Arbeitspaketen](docs/requirements/FR-SPEC-01.md) | FR-SPEC-01 | draft |
| [Kriterien messen den Nutzen](docs/requirements/FR-SPEC-14.md) | FR-SPEC-14 | draft |
| [Wann eine Etappe zum Bauen frei ist](docs/requirements/FR-SPEC-02.md) | FR-SPEC-02 | draft |

### Arbeitspakete

| Requirement | ID | Status |
|---|---|---|
| [Ein Paket ist eine Funktion zum Ausprobieren](docs/requirements/FR-WP-03.md) | FR-WP-03 | draft |
| [Inhalt eines Arbeitspakets und Abdeckung](docs/requirements/FR-WP-02.md) | FR-WP-02 | draft |

### Bauen, abnehmen, übergeben

| Requirement | ID | Status |
|---|---|---|
| [Eigener Skill für Agentenregeln](docs/requirements/FR-RULES-01.md) | FR-RULES-01 | draft |
| [Agentenregeln bleiben klein](docs/requirements/FR-RULES-02.md) | FR-RULES-02 | draft |
| [Agentenregeln begrenzen Tests und Abnahme](docs/requirements/FR-RULES-03.md) | FR-RULES-03 | draft |
| [Fertig, Mangel und Ende der Abnahme](docs/requirements/FR-WP-07.md) | FR-WP-07 | draft |
| [Was der Bauende nicht prüfen kann, sperrt das Bauen nicht](docs/requirements/FR-WP-06.md) | FR-WP-06 | draft |
| [Arbeitsstand und Erkenntnisse überstehen einen Wechsel](docs/requirements/FR-WP-08.md) | FR-WP-08 | draft |
| [Zurück in die Planung, wenn der Plan nicht aufgeht](docs/requirements/FR-WP-09.md) | FR-WP-09 | draft |

### Das lebende Projekt

| Requirement | ID | Status |
|---|---|---|
| [Ändern ist der Normalfall, ein Weg für alle Fächer](docs/requirements/FR-SPEC-03.md) | FR-SPEC-03 | draft |
| [Was eine Änderung mit Paketen macht](docs/requirements/FR-SPEC-11.md) | FR-SPEC-11 | draft |

### Wie die Dokumente aussehen

| Requirement | ID | Status |
|---|---|---|
| [Jeder Mensch kann die Dokumente lesen und pflegen](docs/requirements/FR-SPEC-12.md) | FR-SPEC-12 | draft |
| [Vorgaben sind einzeln wählbar](docs/requirements/FR-SPEC-13.md) | FR-SPEC-13 | draft |
| [Feste Formate](docs/requirements/FR-SPEC-07.md) | FR-SPEC-07 | draft |
| [Nur der geltende Stand](docs/requirements/FR-SPEC-08.md) | FR-SPEC-08 | draft |
| [Eine Datei je Anforderung, höchstens ca. 40 Zeilen](docs/requirements/FR-SPEC-06.md) | FR-SPEC-06 | draft |
| [IDs, sprechend und stabil](docs/requirements/FR-REQ-02.md) | FR-REQ-02 | draft |
| [Prüfskript ohne KI](docs/requirements/FR-SPEC-09.md) | FR-SPEC-09 | draft |
| [Zu viel Text fällt auf, sperrt aber nie](docs/requirements/FR-SPEC-10.md) | FR-SPEC-10 | draft |

### Wie die Skills geliefert werden

| Requirement | ID | Status |
|---|---|---|
| [Skills nach offenem Standard](docs/requirements/FR-USE-02.md) | FR-USE-02 | draft |
| [Fehlende Voraussetzungen werden erkannt](docs/requirements/FR-USE-01.md) | FR-USE-01 | draft |
| [Struktur im Zielprojekt anlegen und pflegen](docs/requirements/FR-USE-03.md) | FR-USE-03 | draft |
| [Gemeinsame Planungsregeln stehen einmal im Projekt](docs/requirements/FR-USE-06.md) | FR-USE-06 | draft |
| [Nur nötige Regeln](docs/requirements/FR-USE-04.md) | FR-USE-04 | draft |
| [Sparsam mit dem Nutzungslimit](docs/requirements/FR-USE-07.md) | FR-USE-07 | draft |
| [Jede Festlegung steht in den Anforderungen](docs/requirements/FR-USE-08.md) | FR-USE-08 | draft |

## Later

- FR-FLOW-12 – Mehrere Etappen zugleich, damit mehrere Teams über Jahre nicht aufeinander warten

## Open questions

Keine.
