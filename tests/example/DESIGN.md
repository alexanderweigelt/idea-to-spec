---
version: alpha
name: Leihladen
colors:
  primary: "#1F5F4A"
  text: "#1B1B1B"
  background: "#FFFFFF"
  error: "#A32020"
typography:
  body:
    fontFamily: system-ui
    fontSize: 16px
    lineHeight: 1.5
spacing:
  md: 16px
---
# Design

## Overview

Ruhig und deutlich, für Menschen, die die Seite selten und meist am Telefon öffnen.

## Colors

### UI-COLOR-01 – Farben haben feste Bedeutungen

- Applies to: everything
- Source: delegated
- Approved: project-lead (seal ascsay)

Text ist `{colors.text}` auf `{colors.background}`, Knöpfe sind `{colors.primary}` mit weißer Schrift, Fehler `{colors.error}`. Jede Meldung sagt auch in Worten, was los ist.

## Typography

### UI-TYPE-01 – Lesbar am kleinen Telefon

- Applies to: everything
- Source: standard (WCAG 2.2, 1.4.4, 1.4.10 und 2.5.8)
- Approved: project-lead (seal etobvw)

Fließtext: {typography.body}. Bei 320 Pixel Breite und bei 200 % Schriftgröße ist nichts abgeschnitten. Bedienelemente sind mindestens 24 × 24 Pixel groß und mit der Tastatur erreichbar.

## Components

### UI-STATE-01 – Leer, geklappt, schiefgegangen

- Applies to: Ausleihe
- Source: delegated
- Approved: project-lead (seal hippcq)

- Leer: ein Satz sagt, was hier stehen wird, mit Knopf zum nächsten Schritt.
- Geklappt: Die geänderte Zeile zeigt den neuen Stand, eine Meldung darüber nennt ihn in Worten.
- Schiefgegangen: Die Meldung steht direkt beim Knopf, Eingaben bleiben erhalten.

## Open questions
