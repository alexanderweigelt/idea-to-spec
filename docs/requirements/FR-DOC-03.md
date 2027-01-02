# FR-DOC-03 – Feste Formate
Owner: REQUIREMENTS.md · Group: DOC · Status: draft
## Statement
Die Dokumente müssen in festen, anerkannten Formaten und in der Sprache des Nutzers geschrieben sein.
## Beispiel
- **Schlecht:** Ein Aufsatz von drei Seiten über „das Buchen“.
- **Gut:** Eine Datei „Halle buchen“ mit dem Satz „Wenn ein Trainer eine freie Stunde antippt, muss die Halle für ihn gebucht sein“ und den Prüfschritten dazu.
## Rationale
Menschen und automatisierte Tests verlassen sich auf die Form. Aufbau und Gliederung stecken in Vorlagen. Skills, Agentenregeln, Feldnamen, Gherkin-Schlüsselwörter und Code sind englisch (delegated).

| Inhalt | Format |
|---|---|
| Anforderung | EARS: ein Satz mit „muss“, bei Bedarf mit „Wenn …“ |
| Abnahmekriterium | Gherkin: Given, When, Then |
| Architektur | arc42, schlank; Diagramme in Mermaid nur bei Bedarf |
| Architekturentscheidung | MADR 4.0.0 |
| Design | design.md (google-labs-code), Version alpha |

source: user
## Acceptance criteria
### AC-DOC-09 – Eine Datei, eine Bildschirmseite
```gherkin
Given eine Anforderung oder Architekturentscheidung
When man ihre Datei öffnet
Then steht sie dort allein und auf etwa einer Bildschirmseite, sonst wird sie gekürzt oder geteilt.
```
### AC-DOC-10 – Kennungen bleiben für immer gleich
```gherkin
Given Anforderungen, Kriterien, Entscheidungen, offene Fragen und Pakete
When sich die Spezifikation ändert
Then behält jede ihre Kennung aus Art, Gruppe und Nummer samt sprechendem Titel, auch beim Wechsel in ein anderes Thema
And wird keine Kennung für anderen Inhalt wiederverwendet.
```
### AC-DOC-11 – Anlegen, ohne zu überschreiben
```gherkin
Given ein neues Projekt oder eines mit eigenen Dokumenten
When der Anforderungs-Skill Ordner, Vorlagen, Regeldatei und Prüfskript anlegt oder erneuert
Then ist alles sofort benutzbar, und eigene Inhalte und Ergänzungen sind unverändert.
```
