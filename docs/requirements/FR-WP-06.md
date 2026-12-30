# FR-WP-06 – Was der Bauende nicht prüfen kann, sperrt das Bauen nicht
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Ein Kriterium, das der Bauende nicht prüfen kann, darf nur die Umsetzungspakete aufhalten, die auf einer als schwierig erkannten Stelle aufbauen.
## Rationale
Gemeint sind Prüfungen, die nur ein Mensch kann, etwa mit einem Konto, einem echten Gerät oder bei Rechtsfragen, und Prüfungen in einer Umgebung, die hier fehlt. In der ersten Probe hielt so eine Prüfung alles auf. Hängt eine Bauentscheidung daran, gilt bis dahin die Empfehlung. Würde ein Scheitern den ganzen Nutzen kosten, ist vorher ein [Versuch (FR-WP-04)](FR-WP-04.md) nötig. Die Ausnahme gilt nur für Kriterien, die unter „Risks“ mit `early:` stehen: Scheitert so eine Prüfung spät, muss alles darauf Gebaute neu gemacht werden. Alles andere wird weitergebaut, damit ein Mensch nicht zum Engpass wird. Was eine Adresse braucht, wird an einer Testadresse geprüft; das ist noch keine Veröffentlichung.
source: user (Schwieriges früh), delegated
## Acceptance criteria
### AC-WP-24 – Eigenes Paket für solche Prüfungen
```gherkin
Given ein solches Kriterium, auch wenn es sich erst beim Bauen zeigt
When es erkannt ist
Then steht es im offenen Klärungspaket der Rolle, die es prüft, mit Erfolgskriterium und Vorbereitung durch Agenten
And steht es zusätzlich im Umsetzungspaket, das etwas dafür baut
And wartet kein Umsetzungspaket auf das Klärungspaket, außer bei einer frühen Prüfung
And wird es auch abgenommen, wenn nur eine Umgebung fehlt, etwa ein Browser.
```
### AC-WP-46 – Schwieriges wird geprüft, bevor anderes darauf aufbaut
```gherkin
Given ein Kriterium, das unter „Risks“ als frühe Prüfung steht
When die Pakete geschnitten sind
Then baut kein Paket auf seinem Ergebnis auf, bevor es unter echten Bedingungen bestanden ist
And hat eine Prüfung durch Menschen dafür ein eigenes Klärungspaket, gleich nach dem Paket, das die Sache baut
And meldet das Prüfskript jedes Paket, das darauf aufbaut, ohne darauf zu warten
And bleiben alle anderen Pakete bereit.
```
### AC-WP-25 – Ungeprüftes bleibt sichtbar
```gherkin
Given ein solches Kriterium in einem Umsetzungspaket
When man die Übersicht der Pakete liest, auch nach „done“
Then steht das Kriterium dort mit Titel als noch nicht geprüft.
```
### AC-WP-26 – Etappe erst nach der Prüfung fertig
```gherkin
Given ein ungeprüftes Kriterium oder eines, das sich nach der Prüfung geändert hat
When das Prüfskript läuft
Then nennt es die Etappe nicht fertig
And wird sie weder veröffentlicht noch die nächste begonnen.
```
### AC-WP-39 – Risiko bewusst annehmen
```gherkin
Given ein Kriterium, das der Mensch nicht prüfen kann oder will
When er die Folgen kennt und das Risiko ausdrücklich annimmt
Then steht es mit Rolle und Grund als „Risiko angenommen“ im Klärungspaket und bleibt in der Übersicht sichtbar
And kann die Etappe fertig werden
And nimmt ein Agent ein solches Risiko nie selbst an.
```
### AC-WP-42 – Ungeprüftes wird nie automatisch veröffentlicht
```gherkin
Given eine gebaute Änderung, die ein Mensch noch prüfen muss, auch lange nach der ersten Veröffentlichung
When eine automatische Veröffentlichung startet
Then fragt sie zuerst das Prüfskript, und dieses hält sie auf.
```
## Failure cases in real use
- Mensch findet einen Mangel → [Was eine Änderung mit Paketen macht (FR-SPEC-11)](FR-SPEC-11.md)
