# FR-MEMBER-01 – Anmelden mit einem Link per E-Mail

- Topic: Mitglieder
- Source: user
- Approved: project-lead (seal chxynk)

## Statement

Wenn ein Mitglied seine E-Mail-Adresse eingibt, muss die Website ihm einen Link schicken, der es ohne Passwort anmeldet.

## Why

Viele Mitglieder kommen nur dreimal im Jahr und hätten ein Passwort bis dahin vergessen.

## Cases

- Joins later: [Der Link meldet an (AC-MEMBER-01)](#ac-member-01--der-link-meldet-an)
- Leaves early: [Unbekannte Adressen verraten nichts (AC-MEMBER-02)](#ac-member-02--unbekannte-adressen-verraten-nichts)
- Comes back: [Der Link meldet an (AC-MEMBER-01)](#ac-member-01--der-link-meldet-an)
- Two at once: cannot happen – jeder Link gehört zu einer Adresse
- Interrupted or repeated: [Der Link meldet an (AC-MEMBER-01)](#ac-member-01--der-link-meldet-an)
- Corrected later: cannot happen – ihre Adresse ändert der Ladendienst
- Unusual day or amount: [Unbekannte Adressen verraten nichts (AC-MEMBER-02)](#ac-member-02--unbekannte-adressen-verraten-nichts)

## Acceptance criteria

### AC-MEMBER-01 – Der Link meldet an

```gherkin
Given das Mitglied mit der Adresse anna@example.org hat gerade einen Link angefordert
When es den Link innerhalb von 30 Minuten auf demselben oder einem anderen Gerät öffnet
Then ist es dort angemeldet und sieht die Liste der Gegenstände
And führt derselbe Link beim zweiten Öffnen nur zur Anmeldeseite mit der Möglichkeit, einen neuen anzufordern.
```

### AC-MEMBER-02 – Unbekannte Adressen verraten nichts

```gherkin
Given niemand im Verein hat die Adresse fremd@example.org
When jemand sie eingibt
Then erscheint derselbe Text wie bei einem Mitglied, und es wird keine E-Mail verschickt.
```
