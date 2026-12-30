# FR-DIALOG-10 – Ein Start genügt, angehalten wird nur für den Menschen
Owner: REQUIREMENTS.md · Group: DIALOG · Status: draft
## Statement
Die Skills müssen in einem Gespräch von selbst aufeinander folgen und dürfen nur anhalten, wenn sie eine Antwort, einen Versuch oder die Freigabe des Menschen brauchen.
## Rationale
Früher startete der Mensch sieben Skills einzeln und bestätigte in jedem Annahmen. Jeder Start liest außerdem alles neu. Ein eigener Skill je Fach bleibt, denn in großen Projekten betreut jede Abteilung ihr Fach selbst. „In einem Gespräch weiter“ ist delegated.
source: user, delegated
## Acceptance criteria
### AC-DIALOG-33 – Eine Person, ein Start
```gherkin
Given eine Person ohne weitere Fachkollegen
When ein Skill fertig ist
Then macht der Agent mit dem nächsten Schritt weiter, ohne dass sie einen Skill nennen muss
And endet das nach den Agentenregeln, gebaut wird nicht.
```
### AC-DIALOG-34 – Ein Fach gehört jemand anderem
```gherkin
Given ein Fach, das laut REQUIREMENTS.md jemand anderes betreut
When es an der Reihe ist
Then hält der Agent an und nennt den Satz, mit dem diese Person beginnt
And bekommt sie nur Fragen aus ihrem Fach.
```
### AC-DIALOG-35 – Aufhören und später weitermachen
```gherkin
Given ein abgebrochenes Gespräch
When jemand in einem neuen „Mach mit der Spezifikation weiter“ sagt
Then nennt das Prüfskript den nächsten Schritt
And wird nichts erneut gefragt und keine fertige Arbeit wiederholt.
```
### AC-DIALOG-36 – Annahmen nur einmal bestätigen
```gherkin
Given Annahmen aus mehreren Fächern
When sie dem Menschen vorgelegt werden
Then geschieht das einmal, bei der Freigabe.
```
