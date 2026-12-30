# FR-WP-03 – Ein Paket ist eine Funktion zum Ausprobieren
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Jedes Umsetzungspaket muss genau eine neue Sache liefern, die ein Mensch danach in der einfachsten geeigneten Umgebung ausprobieren kann, mit allem, was sie braucht, einschließlich ihrer Tests.
## Rationale
Teilen nach Zahlen erzeugte Pakete von rund 35 Zeilen Code. Den Zuschnitt verantwortet der Agent, denn viele Pakete kann kein Mensch beurteilen. Kleinkram wird kein eigenes Paket. Pakete werden einzeln nacheinander gelöst, nicht in Blöcken. Ausgenommen sind Klärungspakete, ihr Ergebnis ist eine Antwort.
source: user, delegated
## Acceptance criteria
### AC-WP-10 – Eine Sache zum Ausprobieren
```gherkin
Given ein beliebiges Umsetzungspaket
When man sein Ziel liest
Then nennt es genau eine neue Sache, die ein Mensch danach in der einfachsten geeigneten Umgebung ausprobieren kann, und eine Veröffentlichung nur, wenn die Sache sie technisch voraussetzt.
```
### AC-WP-11 – Nichts Unsichtbares als Paket
```gherkin
Given ein Paket, nach dem man für sich allein nichts ausprobieren kann
When die Pakete fertig geschnitten sind
Then ist es in das Paket aufgegangen, das es braucht.
```
### AC-WP-12 – Im Zweifel zusammenlassen
```gherkin
Given zwei Dinge
When die Pakete fertig geschnitten sind
Then stehen sie nur dann in zwei Paketen, wenn jedes für sich einen Nutzen bringt und man sie nicht in einem Zug ausprobiert.
```
### AC-WP-19 – Zuschnitt einmal prüfen
```gherkin
Given ein geplanter Zuschnitt
When der Skill die Paketdateien anlegen will
Then ist er genau einmal als Ganzes gegen diese Anforderung geprüft und ohne weitere Runde angepasst.
```
### AC-WP-47 – Jedes Paket ist wirklich machbar
```gherkin
Given ein geplanter Zuschnitt
When der Skill ihn prüft
Then ist jedes Paket allein mit dem, was davor fertig ist, baubar und jedes seiner Kriterien prüfbar, auch was Geräte, Testdaten, Adressen und Werkzeuge angeht
And brauchen sich keine zwei Pakete gegenseitig, auch nicht über etwas, das in keiner Abhängigkeit steht.
```
### AC-WP-20 – Kurzer Bericht über den Zuschnitt
```gherkin
Given fertig geschnittene Pakete
When der Skill dem Menschen berichtet
Then nennt er nur Anzahl, Reihenfolge in Kurzform und das erste Paket und verlangt keine Bestätigung des Zuschnitts.
```
