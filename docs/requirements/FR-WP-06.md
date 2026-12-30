# FR-WP-06 – Prüfungen, die nur ein Mensch kann, sperren das Bauen nicht
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Abnahmekriterien, die nur ein Mensch erfüllen kann (z. B. Konto, echtes Gerät, Rechtsklärung), müssen je Etappe in höchstens einem offenen Klärungspaket stehen, auf das kein Umsetzungspaket wartet und ohne das die Etappe nicht fertig ist.
## Rationale
In der ersten Probe enthielt das erste Paket die Veröffentlichung. Kein Agent konnte es abschließen, und alle weiteren hingen daran. Hängt eine Bauentscheidung an einer solchen Prüfung, gilt bis dahin die Empfehlung. Kippt die Antwort die ganze Lösung, gilt [FR-WP-04](FR-WP-04.md). Eine Testadresse nur für die Prüfung ist keine Veröffentlichung.
source: delegated
## Acceptance criteria
### AC-WP-24
```gherkin
Given ein Kriterium, das nur ein Mensch erfüllen kann
When die Pakete geschnitten sind
Then steht seine ID im Klärungspaket für Menschen, mit Rolle und Erfolgskriterium, und kein Umsetzungspaket hat dieses Paket als Vorgänger.
```
### AC-WP-25
```gherkin
Given ein Umsetzungspaket, dessen übrige Kriterien abgenommen sind
When es auf „done“ steht
Then nennt die erzeugte Übersicht bei ihm die noch ungeprüften IDs.
```
### AC-WP-26
```gherkin
Given ein offenes Klärungspaket für Menschen oder ein Kriterium, das sich nach dessen Abschluss geändert hat
When das Prüfskript läuft
Then zeigt es die IDs als ungeprüft und die Etappe als nicht fertig, sodass sie nicht veröffentlicht wird und die nächste nicht beginnt.
```
## Failure cases in real use
- Mensch findet einen Mangel → [AC-SPEC-17](FR-SPEC-03.md#ac-spec-17)
## References
[FR-FLOW-08](FR-FLOW-08.md), [FR-WP-03](FR-WP-03.md), [FR-WP-04](FR-WP-04.md)
