# FR-LOAN-01 – Einen Gegenstand reservieren

- Topic: Ausleihe
- Source: user ("Ich will es vorher zurücklegen lassen können.")
- Approved: project-lead (seal jycntb)

## Statement

Wenn ein angemeldetes Mitglied einen freien Gegenstand und einen Öffnungstag wählt, muss die Website den Gegenstand für dieses Mitglied und diesen Tag zurücklegen.

## Why

Heute fahren Mitglieder umsonst zum Laden, weil jemand anderes schneller war.

## Acceptance criteria

### AC-LOAN-01 – Reserviert heißt für andere belegt

```gherkin
Given die Bohrmaschine ist am Samstag, dem 8. Mai 2027, frei
When Anna sie für diesen Tag reserviert
Then sieht Anna sie unter „Meine Reservierungen“, auch nach dem Schließen des Browsers
And steht sie bei Ben für diesen Tag als belegt, ohne Annas Namen
And bleibt es bei dieser einen Reservierung, auch wenn Anna zweimal drückt oder es nach einem Abbruch noch einmal versucht.
```

### AC-LOAN-02 – Im selben Moment gewinnt nur einer

```gherkin
Given Anna und Ben haben beide die freie Bohrmaschine für denselben Tag geöffnet
When beide im selben Moment „Reservieren“ drücken
Then bekommt genau einer die Reservierung
And liest der andere „Gerade vergeben“ und sieht die nächsten drei freien Tage.
```

### AC-LOAN-03 – Nur an Öffnungstagen

```gherkin
Given der Laden öffnet samstags, ist aber am 1. Mai 2027 und vom 24. Juli bis 5. September 2027 geschlossen
When ein Mitglied im April 2027 einen Tag auswählt
Then lassen sich nur Samstage außerhalb dieser Tage wählen.
```

Assumption (agreed): Reservieren geht höchstens drei Monate im Voraus. Die Schließtage stehen in einer Datei, die pflegt, wer die Website betreut.
