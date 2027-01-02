# FR-DOC-04 – Ein Skript prüft und rechnet ohne KI
Owner: REQUIREMENTS.md · Group: DOC · Status: draft
## Statement
Ein mitgeliefertes Prüfskript muss ohne KI und in Sekunden melden, was gegen feste Regeln verstößt, und alles erzeugen, was sich aus den Dateien berechnen lässt.
## Beispiel
- **Schlecht:** Neben einer Regel steht „Zugestimmt: Projektleitung“, obwohl der Entwickler gestern eine eigene Vermutung hineingeschrieben hat.
- **Gut:** Daneben steht „Dieser Vermutung hat noch niemand zugestimmt“.
## Rationale
Von Hand gepflegte Listen wichen ab, der Stand der Pakete stand an drei Stellen. Das Skript ist ein Hilfsmittel. Es liest feste Felder und vergleicht Wortlaut, den Sinn erkennt es nicht. Eine frühere Fassung deutete freien Text, und jede neue Absicherung brachte neue Fehler. Deshalb behauptet es lieber wenig als etwas Falsches. Was Urteil braucht, legt es jemandem vor.
source: user, delegated
## Acceptance criteria
### AC-DOC-12 – Übersichten entstehen von selbst
```gherkin
Given geänderte Einzeldateien
When das Skript läuft
Then erneuert es Übersichten und eingesetzte Texte und nennt nicht Gesichertes, den nächsten Schritt, Pakete, die jemand bauen kann, getrennt davon, was ein Mensch klären muss, laufende und angehaltene Pakete, Ungeprüftes, notierte Mängel und Kriterien ohne Paket oder Test
And stellt es jedem Fach in einem Stück zusammen, was es wissen muss, ohne Linkadressen und Verwaltung; von Regeln, die es nicht im Wortlaut braucht, nennt es den Titel, und der Wortlaut ist einzeln abrufbar
And sichert es auf Wunsch die Spezifikation in Git auf diesem Rechner, nennt, was gesichert ist und was nicht, und lädt nie etwas hoch
And beanstandet es ein Dokument am falschen Ort und einen doppelten Abschnitt, die sonst niemand läse
And zeigt es Bauenden auf Wunsch nur ihr Paket oder nur die Pakete, samt Warnung vor einer veralteten Kopie
And steht über allem Erzeugten, woher es stammt und dass man es nur dort ändert.
```
### AC-DOC-13 – Meldungen helfen weiter
```gherkin
Given ein Verstoß gegen Format, Verweise, Kennungen, Länge eines Dokuments oder das Verbot von Protokollen und Personennamen
When das Skript läuft
Then nennt es Stelle, Verstoß und Abhilfe in verständlichen Worten.
```
### AC-DOC-14 – Planungsfehler halten Begonnenes nicht auf
```gherkin
Given ein Verstoß in einem Planungsdokument
When jemand ein begonnenes Paket weiterbaut
Then kann er das, nur neue Pakete warten auf die Behebung.
```
### AC-DOC-15 – Das Skript entscheidet nicht über Sinn
```gherkin
Given ein geänderter Satz oder ein Dokument mit auffällig viel Text
When das Skript es bemerkt
Then zeigt es die Stelle und wer urteilen muss, und stuft selbst nichts als gleichbedeutend, erledigt oder unwichtig ein
And behauptet es nur, was in einem festen Feld steht; kann es ein Feld nicht lesen, sagt es das und nimmt nichts an
And heißt etwas nur dann „zugestimmt“, wenn jemand genau diesem Wortlaut zugestimmt hat; eine Technikregel, die niemand einzeln gesehen hat, gilt als vom Fach entschieden, nicht als von der Projektleitung zugestimmt; an einer neuen Annahme steht überall, dass sie noch niemand bestätigt hat
And gehört zum Wortlaut auch die volle Adresse eines Verweises, und einen Verweis, den das Skript nicht selbst gesetzt hat, schreibt es nie um; ändert sich nur ein Titel oder der Inhalt der verlinkten Datei, bemerkt es das nicht, darauf achtet der Skill.
```
### AC-DOC-17 – Eigenes geht nie verloren
```gherkin
Given Text von Hand an einer Stelle, die das Skript erzeugt, oder eine beschädigte Marke
When das Skript oder das Einrichten läuft
Then bleibt die ganze Stelle stehen, wie sie ist, und das Skript nennt sie und wohin der Text gehört
And ersetzt es nur, was erkennbar unverändert von ihm stammt; ist das nicht zu erkennen, fragt es nach, statt zu ersetzen
And liest und schreibt es nie durch eine Verknüpfung in einen Ordner außerhalb des Projekts
And hält eine vorgemerkte Fassung, die von der Datei abweicht, das Sichern auf, und ein abgelehntes Sichern lässt Vorgemerktes vorgemerkt
And ändert ein abgelehnter Befehl an den Dokumenten nichts, was jemand geschrieben hat; Erzeugtes darf er auffrischen
And schreibt es nichts, wenn jemand währenddessen eine der Dateien gespeichert hat.
```
