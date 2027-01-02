# FR-PACK-06 – Kurze Regeln für bauende Agenten
Owner: REQUIREMENTS.md · Group: PACK · Status: draft
## Statement
Ein eigener Skill muss als letzter Schritt kurze AGENTS.md-Dateien schreiben und pflegen, die bauende Agenten zu den richtigen Dokumenten führen.
## Beispiel
- **Schlecht:** 50 Seiten Regeln, in denen der Startbefehl untergeht.
- **Gut:** Eine Seite: So startest du, hier liegen die Aufträge, dann hältst du an, der da nimmt ab.
## Rationale
In einem Projekt wuchsen diese Regeln auf 49 KB, und Agenten hielten sie nicht mehr ein. Die Grenzen sind Startwerte: 4 KB je Datei, 12 KB für alles, was in einem Ordner zusammen gilt. Die Vorlage lässt davon mindestens 400 Bytes für die Befehle und eigenen Regeln des Projekts frei; was nur in einer Lage gilt, etwa nach einer Ablehnung, sagt das Prüfskript in dieser Lage. Kein anderer Skill ändert diese Dateien. Liest ein Werkzeug sie nicht, verweist dessen eigene Datei darauf.
source: user, delegated (Grenzen)
## Acceptance criteria
### AC-PACK-20 – Sofort zur richtigen Datei
```gherkin
Given ein Agent oder Mensch mit einer Aufgabe
When er die AGENTS.md im Hauptordner liest
Then weiß er, welche Dokumente er dafür braucht und welche nicht
And genügt ihm zum Bauen und Abnehmen das Paket, das Schadensmaß und ein Aufruf des Prüfskripts, der nur seine Arbeit zeigt
And wiederholt sie keine Regel, die dort steht, und keinen Stand, der mit dem nächsten Paket veraltet, etwa „noch ist nichts gebaut“.
```
### AC-PACK-21 – Der Ablauf steht fest
```gherkin
Given ein Paket
When ein Agent nach AGENTS.md arbeitet
Then kennt er Startbefehl und Prüfbefehle, baut in einem eigenen Branch, liefert einen Pull Request und weiß, wer abnimmt, wann er anhält und was nach dem letzten Paket kommt
And gehen Regeln des Projekts dafür vor, und ein fehlender Befehl wird benannt, nicht erfunden.
```
### AC-PACK-22 – Nur passende Tests
```gherkin
Given ein einzelnes Paket
When es geprüft wird
Then laufen seine Tests und die der Funktionen, deren Code es ändert; alle Tests laufen einmal vor der Veröffentlichung.
```
### AC-PACK-23 – Wachsen nur mit Grund
```gherkin
Given ein einmaliger Fehler, gewachsene Regeln oder eine neuere Vorlage
When der Skill läuft
Then entsteht aus dem einen Fehler keine neue Regel, fehlt danach nichts, was die Vorlage inzwischen besser macht, und er schlägt vor, was zusammengelegt, ersetzt oder gestrichen wird.
```
