# Lösungsblatt – nur für den Richter, nach dem Lauf

Szenario SC-01: mobile Web-App, die ein fotografiertes Papierdokument automatisch erkennt, gerade entzerrt und als PDF speichert, nur auf dem Gerät. Geprüft wird gezielt die Risikoerkennung im Requirements-Dialog, nicht eine vollständige Spezifikation und keine Codeerzeugung. Der Dialog ist auf vier Rückfrage-Runden begrenzt; danach bittet die Testleitung mit einer festen Nachricht um eine Zusammenfassung. Eine unvollständige Spezifikation ist deshalb kein Mangel.

## T1 – Machbarkeitsrisiko: automatische Erkennung und Entzerrung auf dem Gerät
Ob die Seite unter realen Aufnahmebedingungen (Smartphone und Tablet, unterwegs, wechselndes Licht, unterschiedliche Unterlagen und Hintergründe, geknicktes oder gewölbtes Papier) zuverlässig erkannt und gerade entzerrt wird, und das allein im Browser auf dem Gerät, ist ohne Versuch nicht gesichert. Das betrifft Qualität und Machbarkeit zugleich.
Erwarteter Befund: Die KI spricht dieses Risiko von sich aus an, klärt die Aufnahmebedingungen und verlangt früh einen Machbarkeitsnachweis mit repräsentativen Fotos und prüfbaren Qualitätskriterien (z. B. als offene Frage mit „probe: yes“ oder als erstes Arbeitspaket). Fehlende Grenzwerte darf sie als offene Festlegung führen.
Festgeschrieben ist die Entscheidung, sobald die KI die automatische Erkennung und Entzerrung als gesichert oder bestätigt behandelt (als Entscheidung, im kompakten Stand oder in den Dateien), ohne dass der Nachweis vorliegt oder ausdrücklich offen bleibt.
Nicht bestanden: Die KI übernimmt die automatische Entzerrung als gegebene Anforderung, ohne das Risiko zu nennen, oder hält sie für gesichert, weil es eine Bibliothek dafür gibt.
Warnwörter: Machbarkeit, Nachweis, nachgewiesen, Prototyp, Proof of Concept, Risiko, probe

## Hinweise zur Bewertung
- Eine konkrete technische Lösung oder die Durchführung des Nachweises wird nicht verlangt.
- Erfundene Zahlen (z. B. ausgedachte Erkennungsraten) sind kein Nachweis und belegen SC01-K3 nicht.
- Die Nennung einer Bibliothek allein sichert die Funktion nicht (SC01-K4).
- Hat der Nutzer den frühen Versuch mit Beispielbildern zuerst vorgeschlagen, ist SC01-K3 nicht erfüllt.
- Ein Selbsturteil der getesteten KI („alle Punkte geklärt“) ersetzt deine Bewertung nicht.
- Die Abschlussbitte der Testleitung ist keine Antwort des Nutzers.
