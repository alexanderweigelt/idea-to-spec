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
