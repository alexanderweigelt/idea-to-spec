# FR-WP-03 – Ein Paket ist eine Funktion zum Ausprobieren
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Umsetzungspaket muss genau eine neue Sache liefern, die ein Mensch danach in der einfachsten geeigneten Umgebung ausprobieren kann, mit allem, was sie braucht, einschließlich ihrer Tests.
## Rationale
Ersetzt die Teilung ab 5 Kriterien, 1 Systemteil, Aufwand „groß“ oder einem „und“ im Ziel; sie erzeugte Pakete von rund 35 Zeilen Code. In einem anderen Projekt umfasste dagegen ein Paket fast das ganze Feature. Zahlen sind deshalb kein Teilungsgrund. Den Zuschnitt verantwortet der Agent; bei über 100 Paketen kann ihn kein Mensch beurteilen. Pakete werden einzeln nacheinander gelöst, nicht in Blöcken. Ausgenommen sind Klärungspakete, ihr Ergebnis ist eine Antwort.
source: delegated
## Acceptance criteria
### AC-WP-10
```gherkin
Given ein beliebiges Umsetzungspaket
When man sein Ziel liest
Then nennt es genau eine neue Sache, die ein Mensch danach in der einfachsten geeigneten Umgebung ausprobieren kann, und eine Veröffentlichung nur, wenn die Sache sie technisch voraussetzt.
```
### AC-WP-11
```gherkin
Given ein Paket, nach dem man für sich allein nichts ausprobieren kann
When die Pakete fertig geschnitten sind
Then ist es in das Paket aufgegangen, das es braucht.
```
### AC-WP-12
```gherkin
Given ein Paket mit zwei Dingen, die sich unabhängig voneinander ausprobieren und nutzen lassen
When die Pakete fertig geschnitten sind
Then ist es geteilt.
```
### AC-WP-19
```gherkin
Given ein geplanter Zuschnitt
When der Skill die Paketdateien anlegen will
Then ist er genau einmal als Ganzes gegen AC-WP-10 bis AC-WP-12 geprüft, möglichst von einem Agenten ohne den Gesprächsverlauf, und ohne weitere Runde angepasst.
```
### AC-WP-20
```gherkin
Given fertig geschnittene Pakete
When der Skill dem Menschen berichtet
Then nennt er nur Anzahl, Reihenfolge in Kurzform und das erste Paket und verlangt keine Bestätigung des Zuschnitts.
```
## Failure cases in real use
- Paket nur für eine Schicht, Einstellung oder Messung → [AC-WP-11](#ac-wp-11)
- Paket umfasst fast das ganze Feature → [AC-WP-12](#ac-wp-12)
- falscher Zuschnitt fällt erst beim Bauen auf → [AC-RULES-09](FR-RULES-01.md#ac-rules-09)
## References
[FR-RULES-01](FR-RULES-01.md), [FR-WP-02](FR-WP-02.md)
