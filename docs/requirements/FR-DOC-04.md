# FR-DOC-04 – Ein Skript prüft und rechnet ohne KI
Owner: REQUIREMENTS.md · Group: DOC · Status: draft
## Statement
Ein mitgeliefertes Prüfskript muss ohne KI und in Sekunden melden, was gegen feste Regeln verstößt, und alles erzeugen, was sich aus den Dateien berechnen lässt.
## Beispiel
- **Schlecht:** Neben einer Regel steht „Zugestimmt: Projektleitung“, obwohl der Entwickler gestern eine eigene Vermutung hineingeschrieben hat.
- **Gut:** Daneben steht „Dieser Vermutung hat noch niemand zugestimmt“.
## Rationale
Von Hand gepflegte Listen wichen ab, der Stand der Pakete stand an drei Stellen. Das Skript erkennt nur Wortlaut, nie Sinn. Was Urteil braucht, legt es jemandem vor.
source: user, delegated
## Acceptance criteria
### AC-DOC-12 – Übersichten entstehen von selbst
```gherkin
Given geänderte Einzeldateien
When das Skript läuft
Then erneuert es Übersichten und eingesetzte Texte und nennt nicht Gesichertes, den nächsten Schritt, Pakete, die jemand bauen kann, getrennt davon, was ein Mensch klären muss, laufende und angehaltene Pakete, Ungeprüftes, notierte Mängel und Kriterien ohne Paket oder Test
And stellt es jedem Fach in einem Stück zusammen, was es wissen muss, ohne Linkadressen und Verwaltung; von Regeln, die es nicht im Wortlaut braucht, nennt es den Titel, und der Wortlaut ist einzeln abrufbar
And meldet es „gesichert“ nur, wenn jedes Dokument der Spezifikation gesichert ist, und beanstandet eines am falschen Ort, das sonst niemand läse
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
And heißt etwas nur dann „zugestimmt“, wenn jemand genau diesem Wortlaut zugestimmt hat; eine Technikregel, die niemand einzeln gesehen hat, gilt als vom Fach entschieden, nicht als von der Projektleitung zugestimmt; an einer neuen Annahme steht überall, dass sie noch niemand bestätigt hat.
```
### AC-DOC-17 – Eigenes geht nie verloren
```gherkin
Given Text von Hand an einer Stelle, die das Skript erzeugt, oder eine beschädigte Marke
When das Skript oder das Einrichten läuft
Then bleibt dieser Text stehen, und das Skript nennt die Stelle und wohin er gehört
And liegt von allem, was es ersetzt und was noch nicht in Git steht, vorher eine Kopie bereit, deren Ort es nennt
And schreibt es nie durch eine Verknüpfung in einen Ordner außerhalb des Projekts, und ein abgelehnter Befehl ändert nichts.
```
