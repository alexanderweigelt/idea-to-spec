# FR-TALK-03 – Nachrichten sind kurz und verständlich
Owner: REQUIREMENTS.md · Group: TALK · Status: draft
## Statement
Jede Nachricht an einen Menschen muss ein einziges Anliegen haben, auf einmal zu erfassen sein und in der Sprache seines Fachs stehen.
## Beispiel
- **Schlecht:** „Wie ist mit konkurrierenden Schreibzugriffen umzugehen?“
- **Gut:** „Zwei Trainer buchen im selben Moment Montag 18 Uhr. Wer bekommt die Halle? 1. Wer zuerst tippt (Empfehlung) 2. Der Vorstand entscheidet.“
## Rationale
In einer Probe hatten zwei Nachrichten 509 und 677 Wörter und mischten Entscheidungen, eine Versuchsanleitung und Fragen. Viel Klärungsbedarf heißt mehr kurze Nachrichten, nicht längere. Auch die Freigabe hatte eine Grenze, und weil sie Dokumente wörtlich zeigt, wurden die Dokumente gekürzt und Notiertes ging verloren. Die Grenzen sind Startwerte. Sie gelten bei jeder Projektgröße, weil sie nur begrenzen, was jemand auf einmal liest.
source: user, delegated (Grenze und Form)
## Acceptance criteria
### AC-TALK-09 – Ein Anliegen, höchstens 250 Wörter
```gherkin
Given eine Nachricht eines Skills, auch bei einem großen Vorhaben
When man sie liest
Then stellt sie entweder Fragen, erklärt einen Versuch, berichtet oder bittet um Freigabe, in höchstens 250 Wörtern
And hat nur die Freigabe der Etappe keine Wortgrenze: Das Prüfskript wählt aus, was darauf steht, und niemand kürzt dafür ein Dokument
And kommt eine Anleitung erst, wenn die Fragen davor beantwortet sind.
```
### AC-TALK-10 – Leicht zu beantworten
```gherkin
Given eine Nachricht mit Fragen
When der Mensch antworten will
Then sind es höchstens drei, zuerst wo der echte Tag abreißt oder der Nutzen ausbleibt, dann nach möglichem Schaden, jede mit nummerierten Möglichkeiten und einer begründeten Empfehlung; nur die Bitte zu erzählen kommt ohne Auswahl
And genügt als Antwort eine Nummer, und eine Zeile nennt, welche Themen noch offen sind.
```
### AC-TALK-11 – Ohne Vorwissen verständlich
```gherkin
Given ein Mensch, der die Dokumente nicht kennt
When er die Nachricht liest
Then braucht er weder Kennungen noch Dateinamen, und ein unvermeidlicher Fachbegriff ist im selben Satz erklärt
And zeigt ein Fall aus seinem eigenen Vorhaben, worum es geht, keine abstrakte Regel.
```
### AC-TALK-12 – Das Ende sagt, wie es weitergeht
```gherkin
Given eine beliebige Nachricht
When man nur ihren letzten Absatz liest
Then weiß man, bei welchem Schritt man ist, was danach kommt und was man tun soll, auch wenn das nichts ist.
```
