# FR-PACK-03 – Jede Abnahme endet
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Wer ein Paket abnimmt, muss nach höchstens drei Runden zu einem Ergebnis kommen und darf es nur wegen eines nachstellbaren Verstoßes ablehnen, der schwer ist oder im gewöhnlichen Gebrauch stört.
## Beispiel
- **Schlecht:** „Grün fände ich schöner“ hält das Paket zum fünften Mal auf.
- **Gut:** „Zwei Trainer buchen Montag 18 Uhr gleichzeitig, beide bekommen eine Zusage“ ist ein Mangel. Der Weg zum Nachstellen steht dabei.
- **Gut:** „Bricht das Netz ab, während in einem zweiten Fenster jemand abbricht und dann neu lädt, steht ein Wunsch doppelt da“ wird notiert. Das Paket wird fertig.
## Rationale
Ein Paket brauchte bis zu elf Runden, und Entschiedenes wurde wieder geöffnet. Ohne ein [Maß für Schaden (FR-SKILL-01)](FR-SKILL-01.md) findet jede Runde einen neuen seltenen Rand. Wer nur den gezeigten Weg flickt, lässt die verwandten offen. In einer Probe kosteten zwei Mängel, die nicht schwer waren, fast so viel wie Bau und erste Abnahme: Behebender und Abnehmender lernten alles neu kennen, und eine eingetragene Annahme machte aus der Nachprüfung eine volle. Was aufhält, bleibt deshalb gleich, geprüft wird nur, was sich geändert haben kann. Abnehmen darf jeder außer dem, der gebaut hat, auch ein anderer Agent in einer neuen Sitzung.
source: user, delegated
## Acceptance criteria
### AC-PACK-09 – Was ein Mangel ist
```gherkin
Given eine Beobachtung bei der Abnahme
When sie das Paket aufhalten soll
Then ist sie schwer, auch wenn sie selten ist, oder im gewöhnlichen Gebrauch ist ein Kriterium verfehlt, kommt jemand nicht weiter, liest Falsches oder ist eine Grundlage missachtet, auf der andere Pakete aufbauen; der Weg zum Nachstellen steht dabei
And kommt jemand nicht weiter, wenn weder hilft, was die Seite sagt, noch neu laden; ein Umweg hält nicht auf, auch nicht bei zwei Tabs
And gilt Unklares als schwer, bis es geklärt ist
And wird jeder andere Verstoß im Paket notiert, bleibt in der Übersicht, bis ein späteres Paket ihn behebt, und hält weder Abnahme noch Veröffentlichung auf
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
Then hat der Behebende die Ursache aufgeschrieben und ihre weiteren gewöhnlichen oder schweren Wege mit behoben
And laufen die Tests, und geprüft werden nur die gemeldeten Mängel, ihre Ursache, was die Behebung berührt hat, und die Sätze, die seitdem anders lauten; beides nennt das Prüfskript, alles andere bleibt bestätigt
And behebt möglichst, wer gebaut hat, und prüft nach, wer abgelehnt hat, weil beide das Paket schon kennen
And hält Schweres in jeder Runde auf
And wird ein Paket mit einem schweren Mangel nie fertig und nie zusammengeführt; nach der dritten Runde hält man es an, klärt die Ursache und entscheidet den Weg neu, statt weiter nachzubessern
And darf nur nicht Schweres nach der dritten Runde in ein neues Paket wandern, über das die Projektleitung entscheidet; Erfülltes ist dann fertig.
```
### AC-PACK-12 – Niemand macht sich die Prüfung leichter
```gherkin
Given ein Kriterium oder eine Regel, die sich seit Baubeginn geändert hat
When das Paket abgenommen wird
Then sieht der Abnehmende alten und neuen Wortlaut, und bis der Verantwortliche zustimmt, gilt und zählt der alte
And lockert der Bauende nie selbst ein Kriterium oder eine Regel, auch nicht die seines eigenen Fachs
And zeigt ein noch nicht begonnenes Paket nur, was heute gilt.
```
