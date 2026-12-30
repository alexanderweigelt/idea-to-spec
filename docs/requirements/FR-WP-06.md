# FR-WP-06 – Prüfungen, die nur ein Mensch kann, sperren das Bauen nicht
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Abnahmekriterien, die nur ein Mensch erfüllen kann (z. B. Konto, echtes Gerät, Rechtsklärung), müssen je Etappe in höchstens einem offenen Klärungspaket stehen, auf das kein Umsetzungspaket wartet und ohne das die Etappe nicht fertig ist.
## Rationale
In der ersten Probe hing daran alles. Hängt eine Bauentscheidung an einer solchen Prüfung, gilt bis dahin die Empfehlung. Bliebe beim Scheitern kein Nutzen, gilt [FR-WP-04](FR-WP-04.md). Was eine Adresse braucht, wird an einer Testadresse geprüft; sie ist keine Veröffentlichung.
source: delegated
## Acceptance criteria
### AC-WP-24
```gherkin
Given ein Kriterium, das nur ein Mensch erfüllen kann
When die Pakete geschnitten sind
Then steht es im Klärungspaket für Menschen, mit Rolle, Erfolgskriterium und Vorbereitung durch Agenten, und zusätzlich im Umsetzungspaket, das etwas dafür baut.
```
### AC-WP-25
```gherkin
Given ein Kriterium, das in einem Umsetzungspaket und im Klärungspaket für Menschen steht
When man das Umsetzungspaket in der Übersicht liest, auch nach „done“
Then nennt sie dort seine ID als noch nicht von einem Menschen geprüft.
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
