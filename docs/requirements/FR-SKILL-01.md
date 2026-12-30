# FR-SKILL-01 – Der Aufwand wächst mit der Aufgabe
Owner: REQUIREMENTS.md · Group: SKILL · Status: draft
## Statement
Fragen, Text, Regeln und Verbrauch müssen sich nach der anstehenden Aufgabe richten, nicht nach der Größe des Projekts oder einer festen Zahl.
## Beispiel
- **Schlecht:** Für eine Vereinsseite entstehen 20 Seiten Sicherheitskonzept, und jeder Schritt liest alles noch einmal.
- **Gut:** Zwei Regeln genügen. In einem großen Portal liest der Skill nur das Thema, an dem er arbeitet.
## Rationale
Ein kleines Vorhaben soll schnell geplant sein, ein Portal von keiner Zahl aufgehalten werden. In einer Probe kostete der Plan für eine Reisekasse 774.000 Tokens, geschätzt rund 450.000 davon auch bei einem echten Nutzer. Teuer sind vor allem zusätzliche Nachrichtenrunden und mehrfach gelesener Text. Zu viele Regeln führen dazu, dass Agenten die wichtigen übersehen.
source: user, delegated (4 KB)
## Acceptance criteria
### AC-SKILL-01 – Nur das Nötige lesen
```gherkin
Given ein großes Projekt mit vielen Themen
When ein Skill an einer Etappe oder Änderung arbeitet
Then liest er die gemeinsame Grundlage und die betroffenen Themen, aber keine fertigen Pakete, keine fremden Themen und nichts zweimal, auch nicht das Prüfskript selbst oder die Regeln, die es in jedes Paket einsetzt
And startet er einen weiteren Agenten nur, wo ein Unbeteiligter verlangt ist, und dann einen einzigen.
```
### AC-SKILL-02 – Kleines bleibt klein
```gherkin
Given ein Vorhaben mit nur ein oder zwei Sachen zum Ausprobieren, etwa eine Vereinsseite
When es durch alle Schritte geht
Then schreibt jedes Fach nur, was gebraucht wird, notfalls einen einzigen Abschnitt.
```
### AC-SKILL-03 – Keine Anzahl sperrt
```gherkin
Given eine Zahl, deren Überschreitung ein Fehler ist
When man sie an einer kleinen Seite und einem großen Portal durchdenkt
Then begrenzt sie nur, was jemand auf einmal liest, nie eine Menge im Projekt.
```
### AC-SKILL-04 – Jede Anweisung hat einen Grund
```gherkin
Given eine Anweisung in einem Skill oder der gemeinsamen Regeldatei
When man sie streicht
Then würde ein Agent etwas Schädliches tun, das kein Skript bemerkt; sonst gehört sie nicht hinein
And hat kein Skill und keine Regeldatei mehr als 4 KB.
```
### AC-SKILL-05 – Verbrauch wird gemessen
```gherkin
Given eine Erprobung der Skills
When ihr Bericht entsteht
Then nennt er den Verbrauch je Schritt und vergleicht ihn mit der vorigen.
```
