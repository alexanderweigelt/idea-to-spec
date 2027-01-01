# FR-PLAN-06 – Schwieriges zuerst wirklich ausprobieren
Owner: REQUIREMENTS.md · Group: PLAN · Status: draft
## Statement
Was scheitern kann und worauf anderes aufbaut, muss unter echten Bedingungen bestanden sein, bevor darauf geplant oder gebaut wird.
## Beispiel
- **Schlecht:** Alles ist gebaut, dann zeigt sich: Die Nachricht kommt auf den Handys nicht an. Oder derselbe Mensch muss dreimal testen, weil jedes Mal etwas vergessen wurde.
- **Gut:** Zuerst bekommen drei echte Handys eine Testnachricht. Der eine Test beantwortet alles, was der Plan von den Handys braucht.
## Rationale
Frühere Anläufe ließen das größte Risiko bis zuletzt ungeprüft. Hängt der ganze Nutzen daran, wartet die weitere Planung auf den Versuch. Bliebe der Projektleitung auch beim Scheitern genug Nutzen übrig, geht sie weiter, und nur das darauf Aufbauende wartet. Ein Versuch darf Wegwerfcode sein und braucht keine Freigabe der Etappe.
source: user, delegated
## Acceptance criteria
### AC-PLAN-21 – Nichts baut auf Ungeprüftem auf
```gherkin
Given eine Schwierigkeit mit einem Versuch oder einer frühen Prüfung
When man Reihenfolge und Abhängigkeiten der Arbeit ansieht
Then kommt die Prüfung vor allem, was auf ihr aufbaut, und alles andere läuft weiter.
```
### AC-PLAN-22 – Der Versuch gleicht dem Alltag
```gherkin
Given ein geplanter Versuch
When man seine Beschreibung liest
Then nennt sie Bedingungen aus dem echten Einsatz, die beim Menschen erfragt sind, den schwierigen Alltagsfall und ab wann er bestanden ist.
```
### AC-PLAN-23 – Ein Mensch kann ihn durchführen
```gherkin
Given ein Versuch, den ein Mensch machen soll
When er beginnt
Then steht fest, was der Plan von diesem Gerät, Dienst oder Server braucht, und ein einziger Versuch prüft alles davon
And hat ein Agent alles Mögliche vorbereitet und die Schritte an aktuellen Anleitungen geprüft, auch Einrichtung, nötige Geräte, Kosten und Zugänge
And unterscheidet das Ergebnis „geht nicht“ von „ließ sich nicht einrichten“.
```
### AC-PLAN-24 – Das Ergebnis entscheidet
```gherkin
Given ein abgeschlossener Versuch
When er gescheitert ist
Then legt der Anforderungs-Skill der Projektleitung vor, welcher andere Weg, Umfang oder welches Ziel bleibt
And liegen Material und Ergebnis im Projekt, auch was ein Mensch dafür übergeben hat, ohne Personendaten, und werden nie ein zweites Mal erbeten
And steht das Ergebnis mit seinem Grund dort, wo die Entscheidung steht, damit niemand es wiederholt.
```
