# Requirements

Zuständig für die Anforderungen an die Skills von „Idea to Spec“ und ihr einziger Maßstab. Diese Seite erklärt das Ganze, die Dateien darunter machen es prüfbar.

## Goal

Idea to Spec ist eine Sammlung von Skills, also Anleitungen für einen KI-Agenten. Sie führen von einem Vertrag oder einer groben Idee zu einer Spezifikation mit Arbeitspaketen. Damit kann ein Mensch oder ein Coding Agent ohne Rückfragen bauen, prüfen und das Projekt über Jahre weiterentwickeln. Früheren Projekten gelang das nie sauber: Sie blieben in der Planung stecken, oder beim Bauen zeigten sich gravierende Lücken.

## Users

- **Projektleitung und Fachleute** für Recht, Design, Architektur und Sicherheit legen fest, was gilt. In kleinen Projekten ist das oft eine einzige Person.
- **Entwickler und Coding Agents** bauen nach den Arbeitspaketen, andere nehmen das Ergebnis ab.
- **Wer Jahre später etwas ändert**, war bei alledem nicht dabei.

## Die fünf Grundgedanken

Aus ihnen folgen die meisten Anforderungen. Ist etwas nicht geregelt, entscheiden sie. Alle Beispiele hier und in den Anforderungen erzählen vom selben ausgedachten Vorhaben: Ein Sportverein will einen Hallenplan im Internet, in dem Trainer die Halle buchen.

1. **Geschrieben für jemanden, der nicht dabei war.** Er hat nur das Dokument vor sich und muss damit handeln können. *„Siehe FR-12“ hilft ihm nicht, „Absagen kommen in fünf Minuten an“ schon.*
2. **Jede Aussage hat einen Ort und einen Verantwortlichen.** Der Ort ist ein Thema oder die gemeinsame Grundlage. Dort steht, was heute gilt, und nur mit Zustimmung des Verantwortlichen ändert es sich. *Wer buchen darf, steht an einer Stelle, und nur die Projektleitung ändert es.*
3. **Aufwand nur, wo er im Ergebnis etwas ändert.** Das gilt für Fragen, Text, Regeln, Prüfungen und Verbrauch, bei jeder Projektgröße. Gemessen wird am [Schaden (FR-SKILL-01)](docs/requirements/FR-SKILL-01.md), den ein Fehler anrichten würde. *„Darf jeder Trainer sofort buchen?“ ist eine Frage wert, „Punkt oder Strich im Datum?“ nicht.*
4. **Erst die Wirklichkeit entscheidet.** Was scheitern könnte, wird früh unter echten Bedingungen geprüft. Hält eine Zusage nicht stand, ändert sich der Plan und notfalls das Ziel. Was niemand prüfen kann, nimmt ein Mensch ausdrücklich in Kauf. *Bevor die Absage-Nachricht gebaut wird, bekommen drei echte Handys eine zum Test.*
5. **Ändern ist der Normalfall.** Offene Arbeit ist der Unterschied zwischen dem, was gelten soll, und dem, was zuletzt abgenommen wurde. Der erste Plan ist nur die erste Änderung. *Dürfen nun auch Eltern den Plan sehen, ändert man diesen Satz, und die Übersicht zeigt, dass das noch nicht gebaut ist.*

## Wichtige Wörter

| Wort | Bedeutung |
|---|---|
| Thema | ein Bereich des Produkts, etwa „Anmeldung“ oder „Rechnungen“; eine kleine Seite hat vielleicht eines, ein Portal fünfzig |
| Gemeinsame Grundlage | was für mehrere Themen gilt: Ziel, Vorgaben, Bedienbarkeit, Sicherheit, gemeinsame Daten und Technik |
| Zusage | was die Nutzer merken und worauf sie sich verlassen; steht als Kriterium in einer Anforderung, und die Projektleitung verantwortet es |
| Technikregel | was die Bauenden für ein Fach einhalten; das Fach verantwortet sie |
| Schwer | falsches Geld, verlorene oder unbemerkt veränderte Daten, Zugriff durch Unbefugte, verletztes Recht oder ein Nutzen, der im gewöhnlichen Gebrauch ausbleibt |
| Etappe | der kleinste Teil, den jemand sinnvoll nutzen kann; sie darf mehrere Themen berühren |
| Arbeitspaket | ein Auftrag wie ein Ticket: eine Sache, die man danach ausprobieren kann |
| Klärungspaket | ein Auftrag, dessen Ergebnis eine Antwort ist, etwa ein Versuch |
| Prüfskript | ein mitgeliefertes Programm ohne KI, das Regeln prüft und Übersichten erzeugt |

## Der Weg

1. **Einstieg.** Aus Vertrag oder Idee entsteht der Rahmen: Ziel, Nutzer, Vorgaben, Themen und die erste Etappe.
2. **Schwieriges.** Der Skill spielt den echten Gebrauch durch. Was scheitern könnte, ändert den Plan oder wird zuerst ausprobiert. Alles Schwere findet er nicht.
3. **Fächer.** Recht, Design, Architektur und Sicherheit legen fest, was diese Etappe braucht, das Gemeinsame zuerst.
4. **Prüfung und Freigabe.** Widersprüche werden gelöst, die Projektleitung gibt eine Seite frei.
5. **Arbeitspakete.** Einer baut, jemand anderes nimmt ab, ein Paket nach dem anderen. Beide suchen auch nach Schwerem, das kein Kriterium nennt. Auch das findet nicht alles, deshalb probiert vor dem echten Einsatz jemand, der diese Arbeit tut, seine eigenen Fälle aus. Geht der Plan nicht auf, ändert ihn die Planung.
6. **Leben.** Jede spätere Änderung nimmt denselben Weg, nur so weit wie nötig. Bevor ein Thema zum Flickwerk wird, wird es neu geschrieben.

## Constraints

Diese Vorgaben stehen fest und folgen aus keinem Grundgedanken: nur Skills nach dem SKILL.md-Standard, nur Planen, ein Skill je Fach in fester Reihenfolge, die Formate EARS, Gherkin, arc42, MADR und design.md, eine Datei je Anforderung, Pakete nacheinander, Pull Request je Paket, Abnahme auch durch andere Agenten.

## Stage

Erste Etappe: alle Skills außer dem für Recht, samt Vorlagen und Prüfskript. Den Weg für Rechtsfragen bis dahin beschreibt [Ein Skill je Fach, in fester Reihenfolge (FR-PLAN-01)](docs/requirements/FR-PLAN-01.md). Die alten Prompts in lib/ gelten nicht mehr und entfallen samt ihren Tests, sobald alle Skills da sind.

## Catalog

### Ziel und Grenzen

Wofür es Idea to Spec gibt und woran man merkt, dass es gelungen ist.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Andere können damit arbeiten](docs/requirements/FR-GOAL-01.md) | FR-GOAL-01 | draft |
| [Nur planen, nur als Skills](docs/requirements/FR-GOAL-02.md) | FR-GOAL-02 | draft |

### Gespräch

Wie aus einem Vertrag oder einem Satz Anforderungen werden, ohne dass der Weg zur Qual wird.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Einstieg mit Vertrag oder grober Idee](docs/requirements/FR-TALK-01.md) | FR-TALK-01 | draft |
| [Nur fragen, was zählt](docs/requirements/FR-TALK-02.md) | FR-TALK-02 | draft |
| [Nachrichten sind kurz und verständlich](docs/requirements/FR-TALK-03.md) | FR-TALK-03 | draft |
| [Ein Weg, den man jederzeit unterbrechen kann](docs/requirements/FR-TALK-04.md) | FR-TALK-04 | draft |
| [Versprochenes ändert nur, wer es verantwortet](docs/requirements/FR-TALK-05.md) | FR-TALK-05 | draft |

### Planen

Wie die Fächer den nächsten nutzbaren Teil festlegen, Schwieriges früh ausprobieren und gemeinsam freigeben.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Ein Skill je Fach, in fester Reihenfolge](docs/requirements/FR-PLAN-01.md) | FR-PLAN-01 | draft |
| [Fächer entscheiden nach Standards und echtem Gebrauch](docs/requirements/FR-PLAN-02.md) | FR-PLAN-02 | draft |
| [Nur ausplanen, was als Nächstes gebaut wird](docs/requirements/FR-PLAN-03.md) | FR-PLAN-03 | draft |
| [Eine gemeinsame Grundlage für alle Themen](docs/requirements/FR-PLAN-04.md) | FR-PLAN-04 | draft |
| [Schwieriges finden und den Plan danach richten](docs/requirements/FR-PLAN-05.md) | FR-PLAN-05 | draft |
| [Schwieriges zuerst wirklich ausprobieren](docs/requirements/FR-PLAN-06.md) | FR-PLAN-06 | draft |
| [Kriterien messen den Nutzen](docs/requirements/FR-PLAN-07.md) | FR-PLAN-07 | draft |
| [Gemeinsame Prüfung und eine Freigabe](docs/requirements/FR-PLAN-08.md) | FR-PLAN-08 | draft |

### Dokumente

Wie die Spezifikation aussieht, damit Menschen, Agenten und Tests sich darauf verlassen können.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Lesbar und von Hand pflegbar](docs/requirements/FR-DOC-01.md) | FR-DOC-01 | draft |
| [Jede Festlegung steht genau einmal](docs/requirements/FR-DOC-02.md) | FR-DOC-02 | draft |
| [Feste Formate](docs/requirements/FR-DOC-03.md) | FR-DOC-03 | draft |
| [Ein Skript prüft und rechnet ohne KI](docs/requirements/FR-DOC-04.md) | FR-DOC-04 | draft |

### Arbeitspakete

Wie gebaut, abgenommen und übergeben wird, ohne nachzufragen.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Ein Paket genügt sich selbst](docs/requirements/FR-PACK-01.md) | FR-PACK-01 | draft |
| [Ein Paket ist eine Sache zum Ausprobieren](docs/requirements/FR-PACK-02.md) | FR-PACK-02 | draft |
| [Jede Abnahme endet](docs/requirements/FR-PACK-03.md) | FR-PACK-03 | draft |
| [Für nicht Prüfbares entscheidet ein Mensch](docs/requirements/FR-PACK-04.md) | FR-PACK-04 | draft |
| [Die Arbeit übersteht jeden Wechsel](docs/requirements/FR-PACK-05.md) | FR-PACK-05 | draft |
| [Kurze Regeln für bauende Agenten](docs/requirements/FR-PACK-06.md) | FR-PACK-06 | draft |

### Leben

Wie sich die Spezifikation über Jahre ändert, ohne zum Flickwerk zu werden.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Ein Weg für jede Änderung](docs/requirements/FR-LIFE-01.md) | FR-LIFE-01 | draft |
| [Der Unterschied zum Gebauten ist die offene Arbeit](docs/requirements/FR-LIFE-02.md) | FR-LIFE-02 | draft |
| [Neu ordnen statt flicken](docs/requirements/FR-LIFE-03.md) | FR-LIFE-03 | draft |

### Die Skills selbst

Wie Aufwand und Verbrauch zur Aufgabe passen und verschiedene Agenten zum gleichen Ergebnis kommen.

| Anforderung | Kennung | Stand |
|---|---|---|
| [Der Aufwand wächst mit der Aufgabe](docs/requirements/FR-SKILL-01.md) | FR-SKILL-01 | draft |
| [Jeder Skill ist eindeutig](docs/requirements/FR-SKILL-05.md) | FR-SKILL-05 | draft |

## Later

- Eigener Skill für Recht

## Open questions

Keine.
