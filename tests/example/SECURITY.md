# Security

ASVS 5.0 Stufe 2, weil sich Mitglieder anmelden und personenbezogene Daten gespeichert werden.

### SEC-ACCESS-01 – Jede Anfrage prüft die Rechte auf dem Server

- Applies to: everything
- Source: standard (ASVS 5.0, V8 Authorization)
- Approved: project-lead (seal rrdawt)

Wer ohne Anmeldung oder mit fremder Nummer etwas abruft oder ändert, bekommt „Nicht gefunden“, und es ändert sich nichts.

### SEC-LOGIN-01 – Anmeldelinks taugen nur einmal

- Applies to: Mitglieder
- Source: standard (ASVS 5.0, V6 Authentication)
- Approved: project-lead (seal ntxpsr)

Der Link enthält mindestens 128 Bit Zufall, gilt 30 Minuten und einmal. Gespeichert ist nur sein Hashwert. Nach fünf Anforderungen in einer Stunde für dieselbe Adresse geht keine weitere E-Mail hinaus.

## Open questions
