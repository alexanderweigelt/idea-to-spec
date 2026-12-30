# FR-PACK-01 – Ein Paket genügt sich selbst
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Jedes Arbeitspaket muss wie ein Ticket eindeutig, erschöpfend und für sich allein verständlich sein.
## Rationale
Entwickler nehmen sich ein Paket, Agenten arbeiten eines nach dem anderen ab. Früher waren Pakete Listen von Kennungen, hinter denen man in vielen Dateien suchen und raten musste.
source: user, delegated
## Acceptance criteria
### AC-PACK-01 – Alles Nötige steht darin
```gherkin
Given ein beliebiges Arbeitspaket
When man es liest
Then stehen dort das Ziel, der volle Wortlaut jedes zugesagten Kriteriums und jeder dafür geltenden Regel aus Themen und gemeinsamer Grundlage, samt Werten wie Farben oder Fristen
And hat das Prüfskript diesen Wortlaut aus den Quellen eingesetzt, niemand hat ihn abgeschrieben.
```
### AC-PACK-02 – Das Wichtigste zuerst
```gherkin
Given ein beliebiges Arbeitspaket
When man es von oben liest
Then kommen Ziel, was noch nicht dazugehört und welches Paket es liefert, offene Mängel und Kriterien
And stehen Regeln zum Nachschlagen am Ende.
```
### AC-PACK-03 – Nichts geht zwischen Paketen verloren
```gherkin
Given alle Pakete einer Etappe
When das Prüfskript läuft
Then gehört jedes Kriterium und jede Bauregel der Etappe zu mindestens einem Paket, und jedes Kriterium zu dem, nach dem es zum ersten Mal erfüllbar ist.
```
### AC-PACK-04 – Klar, was sofort gilt
```gherkin
Given eine Regel im Paket, deren eigenes Kriterium erst später an der Reihe ist
When jemand das Paket abnimmt
Then gilt sie für alles, was dieses Paket baut, außer das Paket nimmt sie ausdrücklich aus.
```
