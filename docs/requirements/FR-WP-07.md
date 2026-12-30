# FR-WP-07 – Fertig, Mangel und Ende der Abnahme
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wer ein Paket abnimmt, darf es nur wegen eines Mangels ablehnen, das ist ein nachstellbarer Verstoß gegen eines seiner Kriterien oder eine dafür schon geltende Vorgabe, und muss nach zwei Runden und einer Klärung der Ursache zu einem Ergebnis kommen.
## Rationale
Ein Paket brauchte bis zu 11 Runden, Entschiedenes wurde wieder geöffnet, und Tests waren grün trotz Mängeln. Wer selbst baut, könnte sonst sein Kriterium passend machen.
source: delegated
## Acceptance criteria
### AC-WP-30 – Was ein Mangel ist
```gherkin
Given eine Beobachtung bei der Abnahme
When sie festgehalten wird
Then ist sie ein Mangel mit verletzter ID und Weg zum Nachstellen, oder sie hält das Paket nicht auf und wird eine Zeile unter „Later“ oder eine offene Frage.
```
### AC-WP-31 – Was fertig heißt
```gherkin
Given ein Paket auf „done“
When man nach dem Grund fragt
Then hat jemand außer dem Autor die laufende App wie ein Mensch bedient, jedes Kriterium mit einem Test, der ohne das Verhalten fehlschlägt, oder von Hand bestätigt, und kein Mangel ist offen.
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
Then prüft eine letzte Abnahme nur die offenen Mängel: Erfülltes wird „done“, unerfüllte Kriterien kommen in ein neues Paket, über das die Projektleitung entscheidet.
```
### AC-WP-34 – Eigenes Kriterium nicht abschwächen
```gherkin
Given ein seit der Freigabe geändertes oder gestrichenes Kriterium eines offenen Pakets, auch wenn die Änderung erst auf dem gemeinsamen Branch liegt
When das Prüfskript läuft
Then nennt es die Änderung bis zur Abnahme; wer abnimmt, beurteilt sie, und eine Abschwächung gilt erst mit Zustimmung der Projektleitung, nie durch den Autor allein.
```
