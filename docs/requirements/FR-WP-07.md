# FR-WP-07 – Fertig, Mangel und Ende der Abnahme
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wer ein Paket abnimmt, muss zu einem Ergebnis kommen und darf es nur wegen eines Mangels ablehnen.
## Rationale
Ein Mangel ist ein nachstellbarer Verstoß gegen ein Kriterium des Pakets oder eine Vorgabe, die dafür schon gilt.
Bei autonomer Arbeit darf auch ein anderer Agent abnehmen. Ein Paket brauchte bis zu 11 Runden, Entschiedenes wurde wieder geöffnet, und Tests waren grün trotz Mängeln. Wer selbst baut, könnte sonst sein Kriterium passend machen.
source: user, delegated
## Acceptance criteria
### AC-WP-30 – Was ein Mangel ist
```gherkin
Given eine Beobachtung bei der Abnahme
When sie festgehalten wird
Then nennt ein Mangel in Worten, was verletzt ist, und den Weg zum Nachstellen
And beanstandet niemand, was [dem Bauenden freisteht (FR-SPEC-01)](FR-SPEC-01.md)
And hält ein neuer Wunsch das Paket nicht auf, sondern wird eine Zeile unter „Later“.
```
### AC-WP-31 – Was fertig heißt
```gherkin
Given ein Paket auf „done“
When man nach dem Grund fragt
Then hat jemand außer dem Autor die laufende App wie ein Mensch bedient
And ist jedes Kriterium von Hand oder durch einen Test bestätigt, der ohne das Verhalten fehlschlägt
And ist kein Mangel offen.
```
### AC-WP-32 – Zweite Runde nur für Mängel
```gherkin
Given eine zweite Runde
When jemand sie durchführt
Then prüft er nur die gemeldeten Mängel und was ihre Behebung berührt hat.
```
### AC-WP-33 – Letzte Abnahme endet immer
```gherkin
Given ein Paket nach zwei Runden ohne Abnahme
When die Ursache geklärt und im Paket festgehalten ist
Then prüft eine letzte Abnahme nur die offenen Mängel
And wird Erfülltes „done“
And kommen unerfüllte Kriterien in ein neues Paket, über das die Projektleitung entscheidet.
```
### AC-WP-34 – Eigenes Kriterium nicht abschwächen
```gherkin
Given ein seit der Freigabe geändertes oder gestrichenes Kriterium eines offenen Pakets
When das Prüfskript läuft
Then nennt es die Änderung bis zur Abnahme, auch wenn sie erst auf dem gemeinsamen Branch liegt
And beurteilt sie, wer abnimmt
And gilt eine Abschwächung erst mit Zustimmung der Projektleitung.
```
