# FR-LIFE-01 – Ein Weg für jede Änderung
Owner: REQUIREMENTS.md · Group: LIFE · Status: draft
## Statement
Wenn etwas hinzukommt, sich ändert, verschoben oder gestrichen wird, muss das zuständige Fach die vorhandene Aussage an ihrer Stelle umschreiben und daraus die Arbeit ableiten.
## Beispiel
- **Schlecht:** Auch Eltern sollen den Plan sehen. Unter „Nur Trainer sehen den Plan“ kommt ein zweiter Satz: „Eltern auch.“
- **Gut:** Der vorhandene Satz heißt jetzt: „Trainer und Eltern sehen den Plan, nur Trainer buchen.“
## Rationale
Die Spezifikation lebt so lange wie das Produkt. Der Anstoß kann aus jedem Fach, vom Nutzer oder aus dem Bauen kommen, jederzeit. Die Frage am Anfang lautet immer: Welche vorhandene Aussage stimmt dadurch nicht mehr? Nur wenn es keine gibt, entsteht eine neue.
source: user, delegated
## Acceptance criteria
### AC-LIFE-01 – Kleine Änderung, kleiner Vorgang
```gherkin
Given eine Änderung, die nur ein Fach betrifft
When dessen Skill sie einarbeitet
Then genügt ein Gespräch vom Wunsch bis zum Paket, und alles nicht Betroffene samt seinen Freigaben bleibt unverändert.
```
### AC-LIFE-02 – Betroffene kommen zu Wort
```gherkin
Given eine Änderung, die andere Fächer, Themen oder die gemeinsame Grundlage berührt
When sie eingearbeitet wird
Then nennt der Skill zuerst in Worten alles Betroffene, und die gemeinsame Prüfung löst nur dies
And steht sie nach der Zustimmung im Hauptstand, nie nur auf dem Branch eines Pakets; dort kommt nur hinzu, was nichts Vereinbartes ändert: eine Annahme, eine Falle, ein notierter Mangel, ein Wunsch für später
And hält der Skill jeden geänderten Satz an einem gerechneten Beispiel gegen alle, die denselben Betrag, Zustand, dasselbe Recht oder dieselbe Person berühren
And gilt der Auftrag des Menschen als Freigabe genau dieser Änderung, während weitere Folgen eigene Zustimmung brauchen.
```
### AC-LIFE-03 – Ein Wunsch über mehrere Themen wird aufgeteilt
```gherkin
Given ein Wunsch wie „Konto löschen“, der mehrere Themen betrifft
When er eingearbeitet wird
Then steht in jedem Thema nur dessen Teil und Gemeinsames einmal in der Grundlage
And werden alle Teile erst zusammen veröffentlicht; das steht an ihren Paketen so, dass das Prüfskript es durchsetzt.
```
### AC-LIFE-04 – Jetzt oder später
```gherkin
Given ein neuer Wunsch mitten in einer Etappe
When der Skill ihn aufnimmt
Then empfiehlt er jetzt oder später und nennt, was dafür weichen müsste
And kommt, was eine Gefahr behebt, sofort an die erste Stelle und wird vom zuletzt veröffentlichten Stand aus gebaut, damit es einzeln hinausgehen kann, ohne Unfertiges mitzunehmen.
```
