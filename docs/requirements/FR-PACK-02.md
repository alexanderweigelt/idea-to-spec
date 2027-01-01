# FR-PACK-02 – Ein Paket ist eine Sache zum Ausprobieren
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Jedes Paket zum Bauen muss genau eine neue Sache liefern, die ein Mensch danach ausprobieren kann, mit allem, was sie dafür braucht, auch ihren Tests.
## Beispiel
- **Schlecht:** „Knopf blau machen“ ist zu klein, „die ganze App“ zu groß. „Datenbank einrichten“ kann niemand ausprobieren.
- **Gut:** „Halle buchen“: Danach tippt ein Trainer eine Stunde an und sieht sie als belegt.
## Rationale
Teilen nach festen Zahlen ergab Pakete mit rund 35 Zeilen Code, andere Pläne hatten versteckte Kreise. Den Zuschnitt verantwortet der Agent, nie der Mensch. Pakete laufen nacheinander, Riskantes zuerst, gleichzeitig nur, wenn mehrere Teams es wollen.
source: user, delegated
## Acceptance criteria
### AC-PACK-05 – Weder zu klein noch zu groß
```gherkin
Given ein geplanter Zuschnitt
When der Skill ihn einmal als Ganzes prüft
Then ist Kleinkram ohne eigenen sichtbaren Nutzen in dem Paket, das ihn braucht
And bringt das erste nur mit, was Starten und Testen verlangen; Veröffentlichen und Sichern kommen mit dem Paket, vor dessen echter Nutzung sie nötig sind
And sind zwei Dinge nur getrennt, wenn jedes für sich nützt und man sie nicht in einem Zug ausprobiert.
```
### AC-PACK-06 – Wirklich machbar
```gherkin
Given ein Paket, das als bereit gilt
When jemand es nur mit dem baut, was davor fertig ist
Then lässt es sich bauen und jedes Kriterium prüfen, auch was Geräte, Testdaten und Zugänge angeht, außer es ist als nicht prüfbar vermerkt
And hat der Skill das erste Paket vom leeren Rechner an durchgespielt: Start, erste Daten, jede Rolle meldet sich an, jede Ansicht; auch ein Notbehelf („bis dahin ...“) hält sich an Rechte und Regeln.
```
### AC-PACK-07 – Offene Fragen werden Klärungspakete
```gherkin
Given eine Frage, die nur ein Versuch oder ein bestimmter Mensch beantworten kann
When die Pakete geschnitten sind
Then hat sie ein eigenes Klärungspaket, dessen Ergebnis eine Antwort ist
And legt dieses die Folgepakete an, wenn die Antwort bestimmt, welche es gibt.
```
### AC-PACK-08 – Zuschnitt ohne Rückfrage
```gherkin
Given fertig geschnittene Pakete oder eines, das sich beim Bauen als falsch geschnitten erweist
When ein Agent den Zuschnitt festlegt oder ändert
Then tut er das selbst, ohne ein Kriterium zu ändern, und nennt dem Menschen nur Anzahl, Reihenfolge und das nächste Paket.
```
