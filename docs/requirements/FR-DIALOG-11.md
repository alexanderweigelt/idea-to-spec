# FR-DIALOG-11 – Der Mensch weiß, wo er steht und was für ihn entschieden wurde
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Jede Nachricht eines Skills an den Menschen muss kurz und in der Sprache seines Fachs sagen, wo er steht, was als Nächstes kommt und was von ihm gebraucht wird.
## Rationale
Mit den alten Fachprompts war der Weg zur Spezifikation eine Qual. Der Mensch soll früh etwas in der Hand haben und der KI vertrauen können, ohne alle Dokumente zu lesen. Die einzelnen Mittel sind delegated.
source: user, delegated
## Acceptance criteria
### AC-DIALOG-37 – Ort, Nächstes, Bedarf
```gherkin
Given eine beliebige Nachricht eines Skills
When der Mensch nur ihr Ende liest
Then weiß er, in welchem der vier Abschnitte er ist: Idee, Gestaltung und Technik, Freigabe, Pakete
And was danach kommt und was er tun soll, auch wenn das nichts ist.
```
### AC-DIALOG-38 – Früh ein Ergebnis
```gherkin
Given der erste Satz zur Idee
When der Skill zum ersten Mal antwortet
Then beschreibt er vor den Fragen in wenigen Sätzen, was die Person zuerst benutzen könnte und was später käme.
```
### AC-DIALOG-39 – Entschiedenes sehen und ändern
```gherkin
Given Entscheidungen, die die KI selbst getroffen hat
When ein Fach fertig ist
Then nennt sie jede, die der Mensch im Ergebnis bemerken würde, und dass ein Satz genügt, um sie zu ändern.
```
### AC-DIALOG-40 – Keine Textwand, keine Kürzel
```gherkin
Given eine Nachricht im Gespräch
When eine Person ohne Vorwissen sie liest
Then muss sie weder IDs noch Dateinamen kennen und keine Dokumente öffnen, um zu antworten.
```
