# FR-GOAL-01 – Andere können damit arbeiten
Owner: REQUIREMENTS.md · Group: GOAL · Status: draft
## Statement
Die Skills müssen aus einem Vertrag oder einer groben Idee eine Spezifikation mit Arbeitspaketen machen, mit der jemand ohne Rückfragen bauen, prüfen und später ändern kann, der bei der Planung nicht dabei war.
## Beispiel
- **Schlecht:** Im Auftrag steht „Buchung einbauen“. Der Entwickler ruft an: Darf man auch für nächstes Jahr buchen?
- **Gut:** Im Auftrag steht „Buchbar sind die nächsten acht Wochen“. Er baut, der Tester prüft, niemand ruft an.
## Rationale
Das ist das oberste Ziel, an ihm messen sich alle anderen Anforderungen. Frühere Projekte blieben in der Planung stecken oder zeigten beim Bauen gravierende Lücken. Eine laufende Beispiel-App allein beweist nichts, denn auch mit ihr wurde kein Paket fertig.
source: user, delegated (Nachweis)
## Acceptance criteria
### AC-GOAL-01 – Bauen ohne Rückfragen
```gherkin
Given ein freigegebenes Arbeitspaket und ein Entwickler oder Agent ohne Vorwissen
When er es baut und jemand anderes es abnimmt
Then wird es fertig, ohne dass jemand nach dem Inhalt fragen oder eine fehlende Vorgabe erfinden musste.
```
### AC-GOAL-02 – Ein Mensch versteht das Paket allein
```gherkin
Given ein Mensch, der das Fach kennt, aber nicht das Projekt
When er nur das Paket liest
Then kann er sagen, was zu bauen ist, was noch nicht dazugehört und wie er jedes Kriterium prüft.
```
### AC-GOAL-03 – Auch Jahre später
```gherkin
Given ein veröffentlichtes Projekt und eine Änderung aus einem beliebigen Fach
When sie eingearbeitet ist
Then lassen sich ihre Pakete genauso ohne Rückfragen bauen, verstehen und prüfen.
```
### AC-GOAL-04 – Erst der Nachweis macht einen Skill fertig
```gherkin
Given ein Skill, der als fertig bezeichnet wird
When man nach dem Nachweis fragt
Then haben andere als sein Autor an einem echten Projekt so gearbeitet, auch bei einer späteren Änderung
And ging das Projekt nach jedem behobenen Mangel weiter, statt neu zu beginnen.
```
