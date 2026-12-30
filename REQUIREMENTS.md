# Anforderungen

Einziger Maßstab für dieses Projekt. Gilt für die Skills, die lib/ ablösen. lib/ bleibt mit seinen Tests und den alten Anforderungsdateien in docs/requirements/ als alter Stand liegen und wird nicht mehr daran gemessen.

## Ziel

Jemand mit einer groben Idee für ein Webprojekt kommt mit einem KI-Agenten zu Software, die tut, was vereinbart wurde. Die Spezifikation ist dabei eine kurze Arbeitsgrundlage, die sich täglich ändern darf, und kein Protokoll.

- Nutzer: Entwickler und Produktverantwortliche, die mit einem Agenten mit Dateizugriff arbeiten.
- Anlass der Neufassung: Im ersten echten Projekt entstanden fast 120 Pakete für rund 4.100 Zeilen Code, 77 % der Änderungen betrafen nur Dokumente.
- Nicht enthalten: Projekte außerhalb des Webs, Rechtsberatung, Nutzung in einem Chat ohne Dateizugriff.

## Lesart

Jede Anforderung hat Prüfsätze, die man mit Ja oder Nein beantwortet. „Quelle“ nennt nur eine Rolle: user (vom Menschen entschieden) oder delegated (Vorschlag des Agenten, gilt mit der Freigabe). Eine geänderte Anforderung wird überschrieben, eine beantwortete Frage verschwindet. Die Geschichte steht in Git. Eine vergebene ID wird nicht neu vergeben.

## Form der Lieferung

### FR-FORM-01 – Nur Skills
Das Projekt liefert Skills nach dem offenen SKILL.md-Standard, keine Kopierprompts.
- Prüfung: Ein Agent, der SKILL.md unterstützt, kann jeden Skill ohne Anpassung nutzen.
- Quelle: user

### FR-FORM-02 – Nur Regeln, die nötig sind
Eine Anweisung steht nur da, wenn ein Agent es ohne sie nachweislich falsch macht. Was ein Skript prüfen kann, prüft ein Skript.
- Prüfung: Zu jeder Anweisung lässt sich der Schaden nennen, den sie verhindert.
- Quelle: user

### FR-FORM-03 – Am echten Projekt bewährt
Ein Skill gilt erst als fertig, wenn ein frischer Agent ohne Vorwissen damit an einem echten Projekt gearbeitet hat.
- Prüfung: Es gibt einen solchen Lauf, und jemand anderes als der Autor hat ihn beurteilt.
- Quelle: delegated

## Struktur im Zielprojekt

### FR-STRUCT-01 – Ein Skill legt die Struktur an und pflegt sie
Er erzeugt eine kurze AGENTS.md im Hauptordner, je eine in den Ordnern für Anforderungen, Entscheidungen und Pakete, Vorlagen und ein Prüfskript. Vorhandenes bleibt erhalten.
- Prüfung: Ein neuer Agent findet allein über die AGENTS.md, was er für seine Aufgabe lesen muss.
- Quelle: user

### FR-STRUCT-02 – Nur der geltende Stand, an einer Stelle
Jede Aussage steht genau einmal. Testläufe, Belege, Review-Verlauf und Übergabenotizen kommen nicht in die Dateien, sondern in den Pull Request.
- Prüfung: Die Dateien enthalten keine beantworteten Fragen, abgelösten Aussagen, Protokolle oder Commit-Hashes.
- Prüfung: Welcher Commit zu einem Paket gehört, findet man über die Paket-ID in der Commit-Nachricht.
- Quelle: user (Größe und Weg über die Commit-Nachricht: delegated)

### FR-STRUCT-03 – Prüfskript ohne KI
Das Skript prüft in Sekunden Form, Größengrenzen, Abdeckung, Abhängigkeiten und Personennamen. Es berechnet, welche Pakete bereit oder blockiert sind.
- Prüfung: Niemand trägt „blockiert“ oder „abgedeckt“ von Hand ein. Der Status steht nur in der Paketdatei.
- Quelle: user (Größengrenzen: delegated)

### FR-STRUCT-04 – Keine Personennamen
Wer entschieden hat, steht nur als Rolle da.
- Prüfung: Keine erzeugte Datei nennt einen Namen als Entscheider.
- Quelle: user

## Klären

### FR-CLARIFY-01 – Beraten statt abfragen
Der Agent erfindet nichts und fragt nur, was Umfang, Kosten, Machbarkeit oder Richtung ändert: ein Thema nach dem anderen, einfach erklärt, mit Auswahl und Empfehlung. Den Rest legt er gesammelt als Annahmen vor. „Entscheide selbst“ ist erlaubt.
- Prüfung: Ein einziger Satz zur Idee genügt als Start.
- Prüfung: Keine Frage, deren Antwort schon in den Dateien steht.
- Quelle: user

### FR-CLARIFY-02 – Gefahren sofort nennen
Was die Idee kippen kann, spricht der Agent ungefragt und vor der Festlegung an: Plattform, Recht und Datenschutz, Sicherheit, Kosten, Betrieb, Nutzung unter schlechten Bedingungen.
- Prüfung: Widersprüche wie „reine Web-App“ und „im App Store“ kommen zur Sprache, bevor sie Anforderung werden.
- Quelle: user

### FR-CLARIFY-03 – Umfang passend zum Projekt
Anforderungen sind kurz, mit Ja oder Nein prüfbar und beschreiben, was sich nicht von selbst versteht.
- Prüfung: Ein Mensch kann alle Anforderungen eines kleinen Projekts in einem Zug lesen.
- Quelle: delegated

### FR-CLARIFY-04 – Ändern ist der Normalfall
Eine Änderung wird im selben Zug in allen betroffenen Dateien eingearbeitet, samt Folgen für die Sicherheit.
- Prüfung: Eine Änderung erzeugt keine Folgefragen in anderen Dokumenten und öffnet kein fertiges Paket.
- Quelle: user (kein Wiederöffnen: delegated)

## Planen

### FR-PLAN-01 – Ein Paket ist eine Funktion zum Ausprobieren
Es umfasst alles, was die Funktion braucht, samt Tests, und wird in einem Auftrag gebaut und geprüft. Die Zahl der Kriterien, Dateien oder Systemteile ist kein Grund zum Teilen.
- Prüfung: Der Titel jedes Umsetzungspakets nennt etwas, das ein Mensch danach ausprobieren kann.
- Prüfung: Jede Anforderung steckt in einem Paket.
- Quelle: user (genaue Regel: delegated)

### FR-PLAN-02 – Größtes Risiko zuerst
Was die ganze Lösung kippen kann, wird im ersten Paket unter echten Bedingungen geprüft.
- Prüfung: Vor dieser Prüfung baut kein anderes Paket darauf auf.
- Quelle: delegated

### FR-PLAN-03 – Offene Fragen werden Klärungspakete
Beim Planen verlassen offene Fragen die Fachdateien. Ein Klärungspaket kann andere Pakete blockieren. Hängt von der Antwort ab, welche Pakete es gibt, gehört das Anlegen dieser Pakete zu seinem Ergebnis. Kleinkram entscheidet der Agent im laufenden Paket.
- Prüfung: Nach dem Planen steht keine offene Frage mehr in den Fachdateien.
- Quelle: user

## Umsetzen

### FR-BUILD-01 – Verantwortung für das Ganze
Der umsetzende Agent klärt vor jedem Paket Ziel, kleinsten Weg, Tests und Grund zum Anhalten. Er entscheidet Kleinigkeiten selbst. Umfang, Richtung, Kosten, Löschen und schwer Umkehrbares bleiben beim Menschen.
- Prüfung: Nach jedem Block wird das Produkt gegen die Anforderungen ausprobiert, nicht nur Paket für Paket.
- Quelle: user

### FR-BUILD-02 – Begrenzt testen
Je Paket laufen nur die benannten Tests, die volle Reihe einmal am Blockende. Ergebnisse gelten, bis sich ihre Grundlage ändert.
- Prüfung: Kein voller Lauf je Paket oder je Korrektur.
- Prüfung: Kein Test verdeckt Fehler durch Wiederholen, ein Lauf mit null Tests gilt als gescheitert.
- Quelle: user

### FR-BUILD-03 – Abnahme durch jemand anderen
Der Autor nimmt nie selbst ab. Der Prüfer bekommt einen klaren Auftrag und sucht echte Fehler, keine Stilfragen. Bei autonomer Arbeit darf ein Agent wie Codex, OpenCode oder GitHub Copilot den Pull Request abnehmen.
- Prüfung: Nach zwei Runden ist abgenommen oder die Ursache benannt.
- Prüfung: In den Hauptzweig gelangt nichts ohne Ja des Menschen.
- Quelle: user (Halt nach zwei Runden: delegated)

## Offene Fragen

- OQ-01 – Gehört die Umsetzung zum Umfang? Früher galt: nur Regeln dafür. Empfehlung: ja, der Abschnitt „Umsetzen“ bleibt, denn dort entstand der meiste Schaden.
- OQ-02 – Bekommen Design, Architektur, Sicherheit und Recht eigene Skills? Empfehlung: nein, vorerst Teil des Klärens. Die bisherigen Maßstäbe (WCAG 2.2 AA, OWASP ASVS Stufe 2, DSGVO) bleiben als Vorgabe.
- OQ-03 – Wann entfallen lib/, seine Tests und docs/requirements/? Empfehlung: sobald FR-FORM-03 für die Skills erfüllt ist, in einem Zug.
