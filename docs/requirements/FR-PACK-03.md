# FR-PACK-03 – Jede Abnahme endet
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Wer ein Paket abnimmt, muss nach höchstens drei Runden zu einem Ergebnis kommen und darf es nur wegen eines nachstellbaren Verstoßes ablehnen.
## Beispiel
- **Schlecht:** „Grün fände ich schöner“ hält das Paket zum fünften Mal auf.
- **Gut:** „Zwei Trainer buchen Montag 18 Uhr gleichzeitig, beide bekommen eine Zusage“ ist ein Mangel. Der Weg zum Nachstellen steht dabei.
## Rationale
Ein Paket brauchte bis zu elf Runden, und Entschiedenes wurde wieder geöffnet. Abnehmen darf jeder außer dem, der gebaut hat, auch ein anderer Agent in einer neuen Sitzung.
source: user, delegated
## Acceptance criteria
### AC-PACK-09 – Was ein Mangel ist
```gherkin
Given eine Beobachtung bei der Abnahme
When sie das Paket aufhalten soll
Then verstößt sie gegen ein Kriterium oder eine geltende Regel des Pakets, und der Weg zum Nachstellen steht dabei
And wird ein neuer Wunsch nur eine Zeile unter „Später“, und Geschmackssachen bleiben frei.
```
### AC-PACK-10 – Was fertig heißt
```gherkin
Given ein fertiges Paket
When man nach dem Nachweis fragt
Then hat jemand außer dem Autor die laufende Software wie ein Nutzer bedient
And hat er dabei auch getan, was im Alltag dazwischenkommt: langsame Verbindung, zurück, neu laden, zweimal tippen; was die Seite dann verspricht, stimmt
And ist jedes prüfbare Kriterium bestätigt, von Hand oder durch einen Test, der ohne das Verhalten fehlschlägt.
```
### AC-PACK-11 – Drei Runden genügen
```gherkin
Given ein abgelehntes Paket
When die zweite Runde beginnt
Then prüft sie nur die gemeldeten Mängel und was ihre Behebung berührt hat
And wird vor einer dritten die Ursache geklärt; danach ist Erfülltes fertig, und unerfüllte Kriterien und verletzte Regeln kommen in ein neues Paket, über das die Projektleitung entscheidet.
```
### AC-PACK-12 – Niemand macht sich die Prüfung leichter
```gherkin
Given ein Kriterium oder eine Regel, die sich seit Baubeginn geändert hat
When das Paket abgenommen wird
Then sieht der Abnehmende alten und neuen Wortlaut, und bis der Verantwortliche zustimmt, gilt und zählt der alte
And zeigt ein noch nicht begonnenes Paket nur, was heute gilt.
```
