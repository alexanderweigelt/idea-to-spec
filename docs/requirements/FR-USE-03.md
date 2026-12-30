# FR-USE-03 – Struktur im Zielprojekt anlegen und pflegen
Owner: REQUIREMENTS.md · Group: USE · Status: draft
## Statement
Der Anforderungs-Skill muss im Zielprojekt die Dokumentordner, Vorlagen, Planungsregeln, Prüfskript und README-Abschnitte anlegen, ohne Vorhandenes zu überschreiben.
## Rationale
Die README-Abschnitte heißen „IDs lesen“ und „Specification“. Die Vorlagen enthalten Gerüst und Form: Zuständigkeit oben, Katalog, offene Fragen am Ende, Verweise in Worten mit Link, Etappe und Status je Anforderung. Für AGENTS.md ist allein [Eigener Skill für Agentenregeln (FR-RULES-01)](FR-RULES-01.md) zuständig.
source: user
## Acceptance criteria
### AC-USE-05 – Neues Projekt ist sofort prüfbar
```gherkin
Given ein neues Projekt
When der Skill die Struktur angelegt hat
Then läuft das Prüfskript ohne Fehler.
```
### AC-USE-06 – Vorhandenes bleibt erhalten
```gherkin
Given ein Projekt mit eigenem README oder eigenen Dokumenten
When der Skill die Struktur anlegt
Then ist der vorhandene Inhalt erhalten, und nur das Prüfskript und die gemeinsamen Planungsregeln werden durch die aktuellen ersetzt.
```
### AC-USE-13 – README für Neue
```gherkin
Given ein Mensch ohne Vorwissen
When er das README öffnet
Then erfährt er, was das Produkt tut, wie man es startet, was er zuerst liest und wie er etwas von Hand ändert, sobald das jeweils feststeht.
```
