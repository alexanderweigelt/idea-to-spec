# FR-PACK-05 – Die Arbeit übersteht jeden Wechsel
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Wer eine Arbeit übernimmt, muss ihren Stand, ihre Mängel und das Gelernte ohne das frühere Gespräch in den Dateien finden.
## Beispiel
- **Schlecht:** Der Entwickler ist krank. Sein Nachfolger weiß nicht, dass das Paket schon einmal abgelehnt wurde, und beginnt von vorn.
- **Gut:** Im Paket stehen „abgelehnt, Runde 1“ und der Mangel. Er macht genau dort weiter.
## Rationale
Ein abgelehntes Paket galt früher anderswo als bereit, sodass jemand von vorn begonnen hätte. Der Stand steht nur im Paket selbst. Geht der Plan nicht auf, soll niemand daran vorbeibauen. In einer Probe wusste weder der Behebende noch der Abnehmende, wer behobene Mängel löscht und wer die Ursache schreibt.
source: delegated
## Acceptance criteria
### AC-PACK-16 – Der Stand ist sichtbar
```gherkin
Given ein begonnenes, abgelehntes oder angehaltenes Paket, auch auf einem anderen Branch
When jemand mit einer frischen Kopie das Prüfskript startet
Then sieht er Stand, Runde und Ort, auch wenn sich der Plan inzwischen geändert hat, weil jeder sein Ergebnis gesichert hat, oder dass es sich nicht feststellen ließ
And hat jeder Abschnitt des Pakets genau eine Rolle, die ihn schreibt, und eine, die ihn wieder löscht.
```
### AC-PACK-17 – Anhalten statt vorbeibauen
```gherkin
Given ein Paket, dessen Plan nicht aufgeht, weil die Lösung nicht trägt, ein Kriterium unerfüllbar oder nutzlos ist oder etwas fehlt
When der Bauende das merkt
Then hält er es mit Grund an und nimmt eines, das nicht darauf aufbaut
And ändert die Planung Lösung, Umfang oder Zusage; danach nennt das Prüfskript den Branch, auf dem es weitergeht.
```
### AC-PACK-25 – Unvorhergesehenes hat einen Ort und einen Rückweg
```gherkin
Given etwas Schweres, das kein Kriterium und keine Regel verhindert
When es beim Bauen oder Abnehmen auffällt
Then steht es in einem eigenen Abschnitt des Pakets, und solange er dasteht, lässt das Prüfskript das Paket nicht fertig werden
And hält der Bauende nur an, wenn die Antwort umwirft, was er gerade baut; sonst baut er weiter, und die Abnahme gibt alles gesammelt an die Planung zurück
And sperrt etwas, das nur noch nicht Gebautes betrifft, als offene Frage dessen Thema und nicht dieses Paket
And fragt der Anforderungs-Skill die Projektleitung, was dann gelten soll, mit einem Vorschlag und das Schwerste zuerst; ihre Antwort genügt als Zustimmung, und sie wird Kriterium, kleinere Zusage, vermerkte spätere Gefahr oder angenommenes Risiko
And steht ein „kann nicht geschehen“ mit seinem Grund als Annahme bei der Anforderung, damit es niemand noch einmal meldet
And ändert sich nur, was davon betroffen ist, ohne neue unbeteiligte Lesung; die Runde zählt nicht weiter, und nachgeprüft wird nur das Neue und Berührte.
```
### AC-PACK-18 – Kleine Fragen halten nicht auf
```gherkin
Given eine offene Frage beim Bauen, die den Plan nicht umwirft
When die Antwort aussteht
Then baut der Agent weiter und wartet nur vor einem Schritt, den man nicht zurücknehmen kann
And baut er einfach, was Ziel, Anforderung oder Regel als einzige Antwort zulassen
And steht die Frage samt seiner Lösung als Vorschlag unter dem Unvorhergesehenen, wenn falsches Raten schweren Schaden brächte; sonst hält er sie als Annahme fest, wenn ein Irrtum etwas kostet, und entscheidet alles Übrige still.
```
### AC-PACK-19 – Fallen bleiben bekannt
```gherkin
Given eine beim Bauen oder Abnehmen bestätigte Falle, in die der Nächste wieder liefe
When das Paket fertig ist
Then steht sie als ein Satz bei ihrer Regel in der Architektur, und das Prüfskript zeigt sie jedem, für dessen Paket diese Regel gilt, bevor er beginnt; kein anderes Paket ändert sich dadurch
And zeigt ein offenes Paket die bekannten Mängel im Wortlaut nur bei dem, was es selbst neu baut; gibt es andere zu seinen Regeln, verweist es mit einem Satz auf die Übersicht, damit Pakete nicht mit jedem fertigen wachsen. Was dort harmlos war, kann hier schwer sein.
```
