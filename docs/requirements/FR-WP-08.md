# FR-WP-08 – Arbeitsstand und Erkenntnisse überstehen einen Wechsel
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wer eine Arbeit übernimmt, muss ihren Stand und wichtige Erkenntnisse ohne das frühere Gespräch in den Dateien finden, den Stand eines Pakets nur in dessen Datei.
## Rationale
Ein auf seinem Branch gebautes und abgelehntes Paket galt auf dem Hauptzweig als bereit, sodass eine neue Sitzung von vorn begänne. Stände sind open, review, done und dropped. Früher widersprachen sich mehrere Statusorte.
source: delegated
## Acceptance criteria
### AC-WP-36 – Begonnene Pakete sind sichtbar
```gherkin
Given ein Paket, das auf einem anderen Branch in Arbeit ist
When das Prüfskript auf dem gemeinsamen Branch läuft
Then nennt es Branch, Stand (in Arbeit, wartet auf Abnahme, abgelehnt) und Runde aus der Paketdatei dort, damit es niemand ein zweites Mal beginnt, oder dass es das nicht prüfen konnte.
```
### AC-WP-37 – Bestätigte Fallen festhalten
```gherkin
Given eine beim Bauen bestätigte Erkenntnis, ohne die der Nächste in dieselbe Falle liefe
When das Paket fertig ist
Then steht sie als eine Zeile bei den übergreifenden Konzepten in ARCHITECTURE.md, ohne Verlauf.
```
### AC-WP-38 – Weiterarbeiten ohne Antwort
```gherkin
Given eine offene Frage beim Bauen
When die Antwort aussteht
Then gilt die Empfehlung als markierte Annahme, sofern sie nichts lockert, und nur ein Schritt, der sich nicht zurücknehmen lässt, wartet.
```
