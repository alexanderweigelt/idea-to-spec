# FR-SPEC-13 – Vorgaben sind einzeln wählbar
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Was Design, Architektur und Sicherheit fürs Bauen festlegen, muss in kleinen, einzeln benannten Abschnitten stehen, die ein Paket auswählt und das Prüfskript einsetzt.
## Rationale
In der fünften Probe standen Entscheidungen in den Dokumenten, aber nicht im Paket, obwohl der Skill es verlangte. Ein Entwickler schlug deshalb das Gegenteil vor. Eine geänderte Farbe oder Sicherheitsregel fiel nach dem Bauen niemandem auf. Ein Abschnitt ist eine Überschrift dritter Ebene mit höchstens 120 Wörtern (Startwert, gilt je Abschnitt und damit bei jeder Projektgröße), bei einer Architekturentscheidung ihr Ergebnis. Formate und Gliederung der Dokumente bleiben.
source: delegated
## Acceptance criteria
### AC-SPEC-46 – Text ohne Abschnitt fällt auf
```gherkin
Given eine Vorgabe fürs Bauen, die außerhalb eines benannten Abschnitts steht, oder ein zu langer Abschnitt
When das Prüfskript läuft
Then meldet es die Stelle und wie man sie teilt.
```
### AC-SPEC-47 – Keine Vorgabe ohne Paket
```gherkin
Given die Pakete einer Etappe
When das Prüfskript läuft
Then nennt es jeden Abschnitt und jede geltende Entscheidung, die kein Paket gewählt hat.
```
### AC-SPEC-48 – Werte stehen dabei
```gherkin
Given ein Abschnitt aus DESIGN.md, der einen Wert nur beim Namen nennt, etwa eine Farbe
When das Prüfskript ihn ins Paket einsetzt
Then steht der Wert selbst dabei
And meldet das Skript jeden Wert, den kein Abschnitt nennt, weil er sonst in keinem Paket ankommt.
```
### AC-SPEC-49 – Geänderte Vorgabe erreicht Gebautes
```gherkin
Given ein fertiges Paket, dessen Vorgabe sich danach geändert hat
When das Prüfskript läuft
Then nennt es die Vorgabe, bis ein Paket sie für alles Gebaute verspricht oder jemand anderes als der Autor bestätigt, dass nichts umzubauen ist
And genügt es nicht, dass ein anderes Paket sie nur für Neues verwendet.
```
