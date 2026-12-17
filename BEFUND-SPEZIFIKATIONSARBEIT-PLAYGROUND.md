# Befund: Spezifikationsarbeit im Payload-Playground

Stand: 2026-12-16. Quelle der Beauftragung: user. Untersuchter Playground-Stand: `d262e19`; Promptbibliothek zuletzt geprüft auf `b949b71`.

Dies ist eine Befundnotiz und ein Vorschlag. Die Konsolidierung ist nicht zur Umsetzung freigegeben. Keine Fachprompts, Anforderungen oder Produktdateien wurden für diese Notiz geändert.

## Beobachtungen

- Die fünf Hauptdokumente REQUIREMENTS, DESIGN, ARCHITECTURE, SECURITY und WORK_PACKAGES enthalten zusammen rund 329.000 Zeichen (Messung vor der laufenden Weiterentwicklung). Hinzu kommen 114 Arbeitspaketdateien und 108 Anforderungsdateien. Dateibestand ist nicht gleich tatsächlich geladener Kontext; vergangener Tokenverbrauch wurde nicht gemessen.
- Im gemessenen REQUIREMENTS-Stand entfallen 87 Prozent des Textes auf den Fragenbereich. Antworten enthalten teilweise abgelöste Vorgaben neben den geltenden Entscheidungen, etwa Testausschluss und gemeinsame Lösungsdateien. Die Umsetzung muss die gültige Aussage rekonstruieren.
- Der Review-Prompt verlangt noch Belegdateien, obwohl AGENTS.md inzwischen Tests verlangt. Er beauftragt außerdem erneut Prüfungen, für die der ausführende Agent bereits Gate-Ergebnisse erstellt.
- Das Laufprotokoll dokumentiert wiederholte Reviews und Nacharbeiten an Nachweisen. Die Reviews fanden auch echte Fehler. Eine pauschale Abschaffung der Kontrolle wäre durch diese Untersuchung nicht begründet.
- Playwright liefert wiederholbare Prüfungen und hat einen zuvor übersehenen Link-Fehler sichtbar gemacht. Testhilfen enthalten jedoch auch Wiederholungen von Eingaben; solche Hilfen können die Aussage einer Prüfung gegen Eingabeverlust abschwächen. Keine neuen Browserläufe für diese Untersuchung.

Beispiele im [Playground](../payload-tabellen-playground/): [Regeln](../payload-tabellen-playground/AGENTS.md), [Review-Auftrag](../payload-tabellen-playground/docs/lauf-2/review-prompt.md), [Protokoll](../payload-tabellen-playground/docs/lauf-2/PROTOKOLL-lauf-2.md), [Link-Hilfe](../payload-tabellen-playground/tests/support/option2.ts).

## Passende Mechanismen in der heutigen Promptbibliothek

- [requirements.md](lib/requirements.md): nichttechnische Entscheidungen bleiben als geschlossene OQs; Änderungen an fremden Fachdokumenten werden an deren Prompt weitergegeben.
- [review.md](lib/review.md): geschlossene Befunde bleiben erhalten; jede Änderung eines freigegebenen Dokuments macht die Freigabe ungültig und verlangt erneute Prüfung.
- [work-packages.md](lib/work-packages.md): formale Teilungsgrenzen, insbesondere höchstens fünf ACs, ein Systemteil und ein Ziel ohne „und“.

Diese Regeln passen zu den beobachteten Wachstums- und Prüfschleifen. Ihr einzelner Anteil am Verbrauch und die genaue damals verwendete Promptfassung wurden nicht nachgewiesen. Keine allgemeine Bewertung aller Einsatzfälle der Bibliothek.

## Vorschlag für den Playground

- Erhalten: bestätigte Produktentscheidungen und Grenzen, Sicherheitsanforderungen, geltende Architekturentscheidungen, alle bestehenden IDs und benötigten Verweise, Lösungsdateien, brauchbare Tests, Handprüfungen, Abnahmefälle und gültige bisherige Belege.
- Zusammenführen: jede geltende Vorgabe vollständig an ihrem fachlich zuständigen Ort; die vorhandenen Hauptdokumente als kurze Orientierung mit aktuellem Querschnitt. Wiederholungen zwischen Fragenantwort, Anforderung, Paket und Matrix durch präzise Verweise ersetzen, ohne IDs oder Prüfaussagen zu verlieren.
- Aus der täglichen Pflichtlektüre nehmen: abgelöste Antworten, geschlossene Review-Diskussionen, frühere Fehlversuche, lange Laufprotokolle und alte Ablaufpläne. Weiter gezielt nachschlagbar halten. Bereits vorhandene Archive unverändert lassen. Erledigte Paketdateien und bestehende Belegziele nicht pauschal verschieben.
- AGENTS.md auf dauerhaft nötige Leitplanken und eine gezielte Leseanweisung reduzieren. Arbeitsziel als Entwurf: etwa 50 bis 70 kurze Zeilen beziehungsweise 3 bis 5 KiB. Das ist eine projektspezifische Zielgröße, keine Herstellergrenze. Testbefehle und Ablaufdetails haben eine zentrale Prüfanleitung und ausführbare Skripte; aktuelle Befunde und Laufhistorie gehören nicht in AGENTS.md.
- Änderungen gemeinsam über die betroffenen Dokumente einarbeiten; Nachprüfung auf betroffene Aussagen und Verweise begrenzen. Ein Review prüft Produktfehler und belastbare Nachweise. Akzeptierte Entscheidungen werden nur bei neuen Belegen oder betroffenen Änderungen erneut geöffnet.
- Keine zusätzliche verbindliche Kurzfassung neben alten verbindlichen Aussagen erzeugen. Vor einer späteren Umstellung festhalten, wohin jede gültige Aussage und jede referenzierte ID geht; anschließend die Erhaltung prüfen.

## Einordnung der Größenangabe

Die Playground-AGENTS.md umfasst aktuell 20.724 Bytes, rund 20,2 KiB. OpenAI dokumentiert für Codex standardmäßig 32 KiB als gemeinsames Ladebudget der Projektanweisungen (`project_doc_max_bytes`), nicht 40 MB als empfohlene Dateigröße. Diese Grenze ist keine Empfehlung, sie auszuschöpfen. Das konkrete Budget der verwendeten IDE-Integration wurde nicht geprüft.

Quelle: [OpenAI: Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md), geprüft am 2026-12-16.

Offen zur weiteren Abstimmung: konkrete Konsolidierung, Planung und Abhängigkeiten, Prüfung der Testhilfen sowie die angekündigte Zweitmeinung. Verbesserungen an idea-to-spec benötigen einen eigenen Auftrag; diese Notiz erteilt keine Umsetzungserlaubnis.

## Nachtrag 2026-12-17: Lösungsversuche im Playground und Folgen für lib/

Quelle der Beauftragung: user. Ergänzt das Bild um den aktuellen Stand. Nur Probleme im Arbeitsprozess, keine Produktfehler. Weiterhin kein Umsetzungsauftrag für lib/.

Stand im Playground: Die Vorschläge oben wurden im Branch `docs/agentenregeln-entwurf` (`b21697a`) umgesetzt und im darauf aufbauenden `docs/status-pruefung` (`f882275`) weitergeführt. Beide sind nicht gemergt. Die Regeln sind ein Entwurf; erprobt wurden sie bisher mit einer Statusprüfung aller Pakete. Die Fundorte unten liegen auf `docs/status-pruefung`.

Angaben „gemessen“ sind am Repo geprüft. Angaben „laut Projektführung“ stammen aus der Begleitung der Arbeit und sind nicht im Repo belegt.

### Weitere Beobachtungen seit dem 16.12.

- **Ewiges Testen:** Ein voller Prüflauf dauerte laut Protokoll von Lauf 2 8 bis 13 Minuten (Docker/Postgres, Dev-Server, Browsertests in Firefox und Chrome, Wiederholungsläufe 10×, 20×, 30×). Er lief nach jedem Paket und oft nach jeder Review-Korrektur. Der Agent wartete und las lange Ausgaben.
- **Doppeltes Prüfen:** Belegdatei des Autors, Gate-Lauf und Review prüften denselben Stand.
- **Review-Runden:** 3 bis 7 Runden auch für kleine Pakete (gemessen im Protokoll: zum Beispiel 14, 11, 11 und 7 Befunde in vier Runden; ein Paket bis Runde 7). Ein Block wurde nach rund drei Stunden ohne Freigabe abgebrochen.
- **Autonome Nachtläufe:** viel Belegprosa, wenig Produktfortschritt. Codex und Copilot wurden fast nur als Reviewer genutzt. Rückfragen liefen über Thread, Koordinator und Mensch. Wochenlimit laut Projektführung bei 81 %.
- **Unklarer Paketstand:** Katalog und Paketdatei wichen ab, ein Merge wurde mit „fertig“ verwechselt. Eine Statusprüfung in 9 Teilen war nötig; sie setzte 80 Kriterien nicht begonnener Pakete von „nicht ok“ auf „ausstehend“.
- **Nebendokumente:** Übergabe-, Rückstell- und Wissensdateien wurden Pflichtlektüre und wichen teils von den Fachquellen ab.
- **Prompts nicht auffindbar:** Spezifikationsänderungen sollten mit den Prompts aus lib/ erfolgen. Gemessen: auf `docs/status-pruefung` verweist keine Datei auf idea-to-spec, auf `main` nur das Laufprotokoll.

### Problem, Lösungsversuch, Erkenntnis für lib/

| Problem | Mitursache in lib/ | Lösungsversuch im Playground | Erkenntnis für lib/ |
|---|---|---|---|
| Ewiges Testen | [agents.md](lib/agents.md) Schritt 5: „all gates pass“, „Gates apply to all packages“ | `tests/AGENTS.md` „Prüfumfang“: Formkorrektur ohne Produktlauf; je Paket nur betroffene Tests (`--grep @<WP-ID>`); voller Lauf einmal am Blockende; Gesamtabnahme mit voller Matrix. `run-gates.sh` startet alles, schreibt eine Zeile je Gate in eine Datei, gelesen wird nur die Zusammenfassung | Tabelle „Art der Änderung → fällige Prüfung“ erzeugen; Definition of done mit „fällige Prüfungen“; Gate-Skript mit Ergebnisdatei und Exit-Code |
| Doppeltes Prüfen | agents.md legt nicht fest, wer was prüft | `tests/AGENTS.md` Reviewer-Auftrag Punkt 4: Ergebnisse wiederverwenden, solange Code, Tests, Konfiguration, Schema und Umgebung unverändert sind; Dokument-Commit löst keinen Lauf aus | Zuständigkeit und Gültigkeit von Prüfergebnissen festlegen |
| Belegprosa | Projektregel; lib/ sagt nicht, was ein Nachweis ist | `tests/AGENTS.md` „Proof and evidence“: keine Belegdateien; Ergebnis, Prüfstand und Testverweis in Ticket, Matrix oder Probe-OQ; AC-ID im Testnamen, `ac-abdeckung.mjs` prüft die Abdeckung | Nachweis = Test mit AC-ID oder Handprüfung mit Ergebnis im Ticket |
| Review-Runden | [review.md](lib/review.md) Schritt 1 „Read every document“, Schritt 7 „Any later change … voids the release“; als Vorbild für Paket-Reviews führt das zu Gesamtreviews | `docs/AGENTS.md` „Auftrag an den fachlichen Reviewer“: Diff und direkt Betroffenes; Form, Präzisierung und fachliche Änderung unterscheiden; nichts erfinden; Stil blockiert nicht; feste Kurzausgabe. Root-Regel: mehr als zwei Runden sind ein Warnsignal | review.md um eine Nachprüfung nur geänderter Aussagen ergänzen; agents.md erzeugt einen Paket-Review-Auftrag mit Diff-Fokus |
| Geschlossene OQs blähen auf (siehe oben) | [requirements.md](lib/requirements.md) und [review.md](lib/review.md): geschlossene OQs bleiben mit Antwort stehen | `docs/AGENTS.md` „Fragen und Entscheidungen“: Antwort zuerst in Anforderung oder ADR, dann OQ löschen, Links umleiten, ID bleibt vergeben; Commit nennt OQ, Antwort und Quelle als Rolle. Rund 170 OQs in 6 Commits überführt. Gemessen: REQUIREMENTS.md 55 statt 124 KB, die fünf Hauptdokumente 182 statt 332 KB | Beantwortete OQ wandert in die Fachquelle und verschwindet; Prüfwerkzeug sichert, dass gelöschte IDs nie neu vergeben werden (im Playground `docs/dokumentpruefung.mjs` über die Git-Historie) |
| Eine große AGENTS.md (siehe oben) | [agents.md](lib/agents.md) erzeugt genau eine Datei | Root 5,8 KB mit Lesetabelle; lokale Profile in `docs/`, `docs/requirements/`, `docs/decisions/`, `docs/work-packages/`, `playground/`, `tests/`; nur die AGENTS.md auf dem Weg zum Zielordner lesen; ein Link verlangt keine Lektüre | Kurze Root-Datei und lokale Profile für Dokumente, Code und Tests erzeugen; Dry Run zum Prüfen der Lesewege |
| Unklarer Paketstand | [work-packages.md](lib/work-packages.md): Status nur `draft`/`confirmed`, kein Ergebnis je AC | `docs/work-packages/AGENTS.md`: Ticket mit Auftrag, Abgrenzung, Voraussetzungen, Ergebnis je AC (Datum, Commit), Befunden, Folgearbeiten, Abschluss; Status `entwurf` bis `abgeschlossen`; Fach-ACs referenziert statt kopiert; Merge ersetzt keine Abnahme | Ticketformat mit Ergebnis je AC und Statusfluss erzeugen |
| Autor schließt selbst ab | keine Rollentrennung | Autor setzt höchstens `in-abnahme`, Reviewer in eigenem Thread schließt und gibt Nachfolger frei; Sammelbranch je Bereich | Rollen Autor und Reviewer aufnehmen |
| Rückfrage-Schleifen | agents.md Schritt 6: OQ „stops that part of the work“, sonst nichts | Frage als Befund `Frage` mit Empfehlung im Ticket; nur der abhängige Teil stoppt; eine Richtungsentscheidung je Runde; Kleinigkeiten entscheidet der Agent und begründet sie | Ort der Frage und Weiterarbeit am Unabhängigen festlegen |
| Tests verdecken Fehler (siehe oben, Testhilfen) | keine Testregeln | `tests/AGENTS.md`: Reviewer prüft, ob Wiederholungen Fehler verdecken; Zeitgrenze als Voraussetzung oder Sollwert einordnen; ungültige Läufe verwerfen; Teilläufe nicht zusammensetzen; Gate mit null Tests scheitert | Allgemeine Testregeln in die erzeugten Regeln aufnehmen |
| Nebendokumente | keine Regel | Wissens- und Rückstelldatei in Tickets und Fachquellen überführt und gelöscht (`ad56a84`); kein Archiv im Arbeitsbaum, keine Laufprotokolle | Wissen aus der Umsetzung gehört in Ticket oder Fachquelle |
| Prompts nicht auffindbar | erzeugte AGENTS.md nennt lib/ nicht | nicht gelöst; die Dokumentregeln ersetzen die Prompts teilweise | Lesetabelle mit Zeile „Spezifikation ändern → Prompt aus idea-to-spec, Version, Fundort“ |
| Nachtläufe, wenig Delegation | keine Regel | Experiment beendet, keine neue Regel | eher Arbeitsweise als lib/; offen |

### Beim Lesen bemerkt

- **Hausregel:** Das Ticketprofil im Playground verlangt bei Handprüfungen „Prüfer <Name>“. Bei Übernahme in lib/ als Rolle formulieren.
- **Größe:** Die lokalen AGENTS.md sind zusammen rund 44 KB, `tests/AGENTS.md` allein 18 KB. Gespart wird nur, wenn ein Auftrag wirklich auf einen Ordner begrenzt ist. Das Ziel von 3 bis 5 KiB oben gilt nur für die Root-Datei.
- **Sprache:** Die neuen Regeln mischen Deutsch und übernommene englische Abschnitte; [agents.md](lib/agents.md) legt Englisch fest.

Fundorte (lesen mit `git show docs/status-pruefung:<Pfad>`): `AGENTS.md`, `docs/AGENTS.md`, `docs/work-packages/AGENTS.md`, `docs/requirements/AGENTS.md`, `docs/decisions/AGENTS.md`, `tests/AGENTS.md`, `tests/ABNAHME-MATRIX.md`. Frühere Wissensdatei: `git show ad56a84^:docs/handover/WISSEN-FUER-WEITERARBEIT.md`. Protokoll: `git show main:docs/lauf-2/PROTOKOLL-lauf-2.md`.

## Nachtrag 2026-12-17: Ping-Pong der Fachprompts in der Spezifikationsphase

Quelle der Beauftragung: user. Betrifft die Spezifikation vor den Arbeitspaketen, nicht die Umsetzung. Weiterhin kein Umsetzungsauftrag für lib/.

- **Beobachtet (Review-Runde 10./11.12.):** 12 Review-Befunde brauchten vier Fachprompt-Läufe, und jeder Lauf erzeugte neue OQs in anderen Dokumenten (OQ-LAYOUT-06, OQ-UI-21, OQ-MEASURE-03, OQ-UI-22). Der Architektur-Lauf schränkte eine Sicherheitsanforderung ein, legte OQ-VALID-14 bei Security an und übersah AC-VALID-22 in REQUIREMENTS.md. Die Review meldete das als neuen Widerspruch (OQ-VALID-15).
- **Ursachen in lib/:**
  - Ein fremder Beitrag wird nie geändert, sondern wird OQ ([OQ-SPEC-10](REQUIREMENTS.md#oq-spec-10), [OQ-SPEC-11](REQUIREMENTS.md#oq-spec-11)). Eine Entscheidung über mehrere Dokumente zerfällt darum in Folge-OQs mit je einem eigenen Lauf.
  - Keine Regel verlangt, vor dem Schließen die betroffenen IDs in allen Dokumenten zu suchen.
  - [review.md](lib/review.md) darf nichts ändern, auch nichts Mechanisches.
  - Zwei Formate zum Schließen: Die Fachprompts schließen nach [OQ-SPEC-06](REQUIREMENTS.md#oq-spec-06) ohne „result:“, die Review mit „result:“. Was mit „from:“, „affected:“ und „owner prompt:“ passiert, regelt nichts. Im Playground fehlen danach Herkunftszeilen, und Antworten beginnen mit „answer: assumption:“.
  - [agents.md](lib/agents.md) erzeugt keinen Abschnitt „Open questions“. Die Review legte trotzdem OQ-UI-22 in AGENTS.md an.
- **Richtung (Entscheidung: user, nicht umgesetzt):**
  - Die Review ist der einzige finale Schritt vor den Arbeitspaketen und geht nicht zurück an die Fachprompts.
  - Sie löst Befunde dokumentübergreifend selbst, entschieden vom Menschen als Projektleitung oder als Runde aller Verantwortlichen. Jede Regel steht weiter an genau einer Stelle.
  - Vor dem Schließen sucht die Review die betroffenen IDs in allen Dokumenten und prüft jede eigene Änderung im selben Lauf erneut, auch die Sicherheitsfolgen (bisher allein beim Security-Prompt, [OQ-DIALOG-03](REQUIREMENTS.md#oq-dialog-03)).
  - Offen: Welche Befunde löst die Review nicht selbst? Empfehlung: nur eine neue Machbarkeitsprobe; dann entscheidet der Mensch, ob die Review die Probe selbst durchführt oder sie zurückgibt.
- **Abstimmen mit dem Nachtrag oben:** Wenn eine beantwortete OQ in die Fachquelle wandert und verschwindet, verliert das Format zum Schließen an Gewicht. Festzulegen bleibt, wo Ergebnis (resolved/accepted) und Herkunft („from: review“) danach stehen, etwa in der Commit-Nachricht, damit die Review frühere Befunde wiedererkennt.
- **Betroffen bei einer Umsetzung:**
  - REQUIREMENTS.md: OQ-SPEC-02, OQ-SPEC-06, OQ-SPEC-10, OQ-SPEC-11, OQ-DIALOG-03, OQ-WP-04, dazu ein AC für die Review.
  - lib/: review.md, agents.md und die Regel zum Schließen in allen Fachprompts.
