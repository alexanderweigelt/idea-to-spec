# FR-WP-04 – Riskantes sofort erproben
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wenn beim Scheitern der Gegenmaßnahme zum größten Risiko in der laufenden Etappe nichts bliebe, das den vereinbarten Nutzen bringt, muss ein Versuch unter echten Bedingungen sie belegen, bevor irgendetwas weiter geplant oder gebaut wird, sonst wird weitergeplant.
## Rationale
Frühere Anläufe ließen das größte Risiko bis zuletzt ungeprüft. Dass nur ein technischer Weg scheitert, ist kein Grund zum Halt; ein anderes Ziel zählt nicht als Rest und braucht eine neue Entscheidung. Den Versuch macht ein umsetzender Agent, auch mit Wegwerfcode, oder ein Mensch, nachdem ein Agent alles vorbereitet hat. Die Halteregel ist delegated. Andere Fragen, die nur ein Versuch klärt, werden Klärungspakete ohne Halt, alle übrigen nicht.
source: user
## Acceptance criteria
### AC-WP-13 – Planung wartet auf den Versuch
```gherkin
Given ein offener oder gescheiterter Versuch oder kein gültiger Eintrag zum größten Risiko
When ein anderer Skill als der für Anforderungen startet
Then meldet das Prüfskript die Planung als gesperrt, und der Skill gibt den Grund weiter und hält ohne eigenen Vorschlag an.
```
### AC-WP-15 – Keine offene Frage in fertigen Paketen
```gherkin
Given die fertig geschnittenen Pakete einer Etappe
When man die Fachdokumente durchsucht
Then steht dort keine offene Frage mehr, die diese Etappe betrifft.
```
### AC-WP-16 – Klärung legt Folgepakete an
```gherkin
Given eine Frage, deren Antwort bestimmt, welche Pakete es gibt
When ihr Klärungspaket angelegt wird
Then gehört das Anlegen der Folgepakete zu seinem Ergebnis.
```
### AC-WP-21 – Echte Bedingungen erfragen
```gherkin
Given ein nötiger Versuch
When sein Paket entsteht
Then hat der Skill vorher einen erlaubten Weg ohne Versuch angeboten und nach den Bedingungen im echten Einsatz gefragt, soweit der Mensch sie nicht schon genannt hat, und das Paket nennt sie als Prüffälle, die Erfolgsschwelle und wer prüft.
```
### AC-WP-22 – Ergebnis des Versuchs
```gherkin
Given ein abgeschlossener Versuch
When man sein Ergebnis sucht
Then steht nur in seinem Paket, ob er gelungen oder gescheitert ist, und nach „gescheitert“ klärt nur der Anforderungs-Skill mit der Projektleitung, wie sich Ziel oder Lösung ändern.
```
### AC-WP-23 – Antwort auf das größte Risiko
```gherkin
Given geklärtes Ziel und geklärte Vorgaben
When der Anforderungs-Skill das größte Risiko mit einem schwierigen Alltagsfall festhält
Then steht dort genau eines: der Beleg, dass die Gegenmaßnahme in diesem Fall funktioniert, der Versuch, die Anforderung der Etappe, die beim Scheitern den Nutzen trägt, oder warum es kein Risiko gibt.
```
### AC-WP-27 – Reicht der Rest?
```gherkin
Given ein Risiko, bei dem etwas übrig bliebe
When der Skill es festhält
Then fragt er sofort, auch bei „entscheide selbst“, ob dieser Rest dem Menschen reicht.
```
### AC-WP-28 – Versuch durch einen Menschen
```gherkin
Given ein Versuch, den nur ein Mensch machen kann
When das Prüfskript läuft
Then zeigt es ihn als „wartet auf einen Menschen“, mit Aufgabe und dem Hinweis auf die Vorbereitung durch Agenten.
```
