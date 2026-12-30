# FR-WP-09 – Zurück in die Planung, wenn der Plan nicht aufgeht
Owner: REQUIREMENTS.md · Group: WP · Status: draft
## Statement
Wenn sich beim Bauen oder Prüfen zeigt, dass der Plan nicht aufgeht, muss das Paket anhalten und die Planung ihn ändern.
## Rationale
Sonst baut ein Agent daran vorbei, erleichtert die Prüfung oder versucht es endlos. Gemeint ist nicht ein Fehler im Code, sondern: Die festgelegte Lösung trägt nicht, ein Kriterium ist so nicht erfüllbar, es bringt erfüllt keinen Nutzen, oder das Paket braucht etwas, das erst ein späteres liefert. Der Halt ist eine Zeile im Kopf des Pakets, `stuck:` mit dem Versuchten und dem Grund.
source: user, delegated
## Acceptance criteria
### AC-WP-48 – Anhalten statt vorbeibauen
```gherkin
Given ein Paket, bei dem der Plan nicht aufgeht
When der Agent das merkt
Then hält er es mit Grund an, sichert den Stand und nimmt sich ein Paket, das nicht darauf aufbaut.
```
### AC-WP-49 – Der Halt ist nicht zu übersehen
```gherkin
Given ein angehaltenes Paket, auch auf einem anderen Branch
When das Prüfskript läuft
Then nennt es Paket, Grund und den Skill für Anforderungen als nächsten Schritt
And bietet es weder das Paket noch eines, das darauf aufbaut, zum Bauen an.
```
### AC-WP-50 – Die Planung ändert den Plan
```gherkin
Given ein angehaltenes Paket
When der Skill für Anforderungen läuft
Then behandelt er den Grund als [Treffer (FR-FLOW-11)](FR-FLOW-11.md) und ändert Lösung, Reihenfolge oder Umfang in den zuständigen Dokumenten
And entscheidet die Projektleitung, wenn sich Ziel, Umfang oder ein Kriterium ändert
And verschwindet die Zeile erst danach.
```
