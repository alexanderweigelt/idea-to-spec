# FR-WP-04 – Riskantes sofort erproben
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wenn das größte Risiko den ganzen Nutzen der Etappe kosten kann, muss ein Versuch die Gegenmaßnahme belegen, bevor weiter geplant oder gebaut wird.
## Rationale
Frühere Anläufe ließen das größte Risiko bis zuletzt ungeprüft. Bleibt beim Scheitern noch vereinbarter Nutzen übrig, geht die Planung ohne Halt weiter. Ein anderes Ziel zählt nicht als Rest. Den Versuch macht ein umsetzender Agent, auch mit Wegwerfcode. Kann es nur ein Mensch, bereitet ein Agent alles vor. Andere Fragen, die nur ein Versuch klärt, werden Klärungspakete ohne Halt.
source: user
## Acceptance criteria
### AC-WP-13 – Planung wartet auf den Versuch
```gherkin
Given ein offener oder gescheiterter Versuch oder kein gültiger Eintrag zum größten Risiko
When ein anderer Skill als der für Anforderungen startet
Then meldet das Prüfskript die Planung als gesperrt
And gibt der Skill den Grund weiter und hält an, ohne selbst etwas vorzuschlagen.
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
Then hat der Skill vorher einen erlaubten Weg ohne Versuch angeboten
And hat er den Menschen nach den Bedingungen im echten Einsatz gefragt, soweit sie nicht schon bekannt sind
And nennt das Paket diese Bedingungen als Prüffälle, die Erfolgsschwelle und wer prüft.
```
### AC-WP-22 – Ergebnis des Versuchs
```gherkin
Given ein abgeschlossener Versuch
When man sein Ergebnis sucht
Then steht es nur in seinem Paket
And klärt nach einem Scheitern der Anforderungs-Skill mit der Projektleitung, wie sich Ziel oder Lösung ändern.
```
### AC-WP-23 – Antwort auf das größte Risiko
```gherkin
Given Ziel und Vorgaben sind geklärt
When der Anforderungs-Skill das größte Risiko mit einem schwierigen Alltagsfall festhält
Then steht dort genau eine Antwort: ein Beleg, ein Versuch, ein Rest oder „kein Risiko“ mit Grund
And zeigt ein Beleg, dass die Gegenmaßnahme genau in diesem Fall funktioniert
And ist ein Rest eine Anforderung der Etappe, die beim Scheitern den Nutzen trägt.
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
Then zeigt es ihn mit seiner Aufgabe als „wartet auf einen Menschen“
And weist es darauf hin, dass ein Agent ihn zuerst vorbereitet.
```
