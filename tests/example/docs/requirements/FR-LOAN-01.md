# FR-LOAN-01 – Einen Gegenstand reservieren

- Topic: Ausleihe
- Source: user
- Approved: project-lead (seal azbqzi)

## Statement

Wenn ein angemeldetes Mitglied einen freien Gegenstand und einen Öffnungstag wählt, muss die Website den Gegenstand für dieses Mitglied und diesen Tag zurücklegen.

## Why

Heute fahren Mitglieder umsonst zum Laden, weil jemand anderes schneller war.

## Cases

- Joins later: [Reserviert heißt für andere belegt (AC-LOAN-01)](#ac-loan-01--reserviert-heißt-für-andere-belegt)
- Leaves early: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](FR-LOAN-02.md#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Comes back: [Reserviert heißt für andere belegt (AC-LOAN-01)](#ac-loan-01--reserviert-heißt-für-andere-belegt)
- Two at once: [Im selben Moment gewinnt nur einer (AC-LOAN-02)](#ac-loan-02--im-selben-moment-gewinnt-nur-einer)
- Interrupted or repeated: [Leer, geklappt, schiefgegangen (UI-STATE-01)](../../DESIGN.md#ui-state-01--leer-geklappt-schiefgegangen)
- Corrected later: [Zurückgenommen heißt wieder frei (AC-LOAN-04)](FR-LOAN-02.md#ac-loan-04--zurückgenommen-heißt-wieder-frei)
- Unusual day or amount: [Nur an Öffnungstagen (AC-LOAN-03)](#ac-loan-03--nur-an-öffnungstagen)

## Acceptance criteria

### AC-LOAN-01 – Reserviert heißt für andere belegt

```gherkin
Given die Bohrmaschine ist am Samstag, dem 8. Mai 2027, frei
When Anna sie für diesen Tag reserviert
Then sieht Anna sie unter „Meine Reservierungen“, auch nach dem Schließen des Browsers
And steht sie bei Ben für diesen Tag als belegt, ohne Annas Namen.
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
