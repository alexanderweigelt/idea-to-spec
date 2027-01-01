# FR-SKILL-05 – Jeder Skill ist eindeutig
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Jeder Skill muss so geschrieben sein, dass verschiedene Agenten aus derselben Eingabe zu fachlich gleichen Ergebnissen kommen.
## Beispiel
- **Schlecht:** „Setze Design auf fertig und mach weiter.“ Der eine Agent tut das nach zwei Farben, der andere nach zwanzig Regeln.
- **Gut:** „Fertig, wenn jede Ansicht der Etappe ohne Erfinden baubar ist.“ Beim Hallenplan fehlt noch, wie eine belegte Stunde aussieht, also ist das Design nicht fertig.
## Rationale
Wo ein Skill schweigt, füllt jedes Modell die Lücke anders. Am häufigsten fehlte, wann ein Schritt fertig ist, was bei zwei kollidierenden Zielen vorgeht und was ein Agent selbst entscheiden darf.
source: user
## Acceptance criteria
### AC-SKILL-07 – Zehn Fragen, zehn Antworten
```gherkin
Given ein Skill samt den gemeinsamen Dateien
When zwei verschiedene Agenten nur diesen Text lesen
Then nennen beide gleich: Ziel, Verantwortung, benötigte Informationen, was er selbst entscheidet, was er wem vorlegt, auch wenn kein Fachmensch da ist, was er offenhält, seine Prioritäten, den Umgang mit Widersprüchen, das Ergebnis, wann er fertig ist und wann er nicht erfolgreich abschließen darf.
```
### AC-SKILL-08 – Pflicht, Empfehlung und Spielraum sind verschieden
```gherkin
Given eine Anweisung in einem Skill
When ein Agent sie liest
Then erkennt er am Wortlaut, ob sie Pflicht ist, eine Empfehlung, von der er mit Grund abweichen darf, oder seine freie Wahl.
```
### AC-SKILL-09 – Klar, was vorgeht
```gherkin
Given zwei Ziele oder zwei Aussagen, die sich nicht vertragen
When ein Agent damit umgehen muss
Then geht unter Zielen vor: Schweres verhindern, Vereinbartes einhalten, Nutzen der Etappe, wenig Aufwand für den Menschen, wenig Text und Verbrauch
And geht unter Aussagen vor: Gesetz, Vertrag oder feste Vorgabe, Wunsch des Nutzers, Standard, Entscheidung eines Agenten
And entscheidet bei gleichem Rang oder schwerer Folge der Verantwortliche, und bis dahin gilt das zuletzt Vereinbarte.
```
### AC-SKILL-10 – Kein Erfolg über einer Lücke
```gherkin
Given eine fehlende Voraussetzung oder ein unerfülltes Ziel des Skills
When der Skill endet
Then meldet er keinen Erfolg, sondern nennt, was fehlt, wer es liefert und wie es weitergeht.
```
