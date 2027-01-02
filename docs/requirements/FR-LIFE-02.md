# FR-LIFE-02 – Der Unterschied zum Gebauten ist die offene Arbeit
Owner: REQUIREMENTS.md · Group: LIFE · Status: draft
## Statement
Das Projekt muss jederzeit zeigen, worin die geltende Spezifikation von dem abweicht, was zuletzt gebaut und abgenommen wurde.
## Beispiel
- **Schlecht:** Jemand kürzt die Absagefrist im Text. Ein halbes Jahr später fällt auf, dass die Seite noch die alte verwendet.
- **Gut:** Die Übersicht zeigt sofort: „Absagefrist: gebaut sind fünf Minuten, verlangt sind zwei.“ Daraus wird ein neues Paket.
## Rationale
Verglichen wird mit dem Wortlaut, der im fertigen Paket steht. Er wird nach der Abnahme nie verändert und nie gelöscht. Am Anfang ist nichts gebaut, also ist alles offen. So brauchen erste Planung, Änderung und Streichung keine eigenen Verfahren, und Fertiges bleibt fertig.
source: delegated
## Acceptance criteria
### AC-LIFE-05 – Geändertes wird neue Arbeit
```gherkin
Given ein Kriterium oder eine Bauregel, die nach der Abnahme geändert wurde
When das Prüfskript läuft
Then nennt es den alten und neuen Wortlaut als offen, bis ein neues Paket ihn umsetzt; das fertige wird nicht wieder geöffnet
And zählt als gebaut nur, was ein Baupaket mit vereinbartem Wortlaut geliefert hat, nicht ein Versuch und nicht ein Vorschlag
And fragt es nach, wenn sich nur die Aussage geändert hat und kein Kriterium; bis jemand das beurteilt hat, geht nichts hinaus
And übernimmt ein noch nicht fertiges Paket die neue Fassung, ohne dass sie als Mangel zählt.
```
### AC-LIFE-06 – Ein Mensch oder Agent beurteilt den Sinn
```gherkin
Given ein geänderter Wortlaut, der dasselbe meinen soll
When er nicht neu gebaut werden soll
Then hat jemand anderes als der Verfasser beide Fassungen verglichen und die Gleichheit mit seiner Rolle beim neuen Wortlaut vermerkt
And gilt die Änderung im Zweifel als inhaltlich, und der Vermerk erlischt mit der nächsten Änderung.
```
### AC-LIFE-07 – Gestrichenes wird zurückgebaut
```gherkin
Given eine gebaute Funktion, die gestrichen oder auf später verschoben wird
When der zuständige Skill sie herausnimmt
Then entsteht ein Rückbaupaket für alle Stellen, an denen sie eingebaut ist, das prüfbar sagt, was verschwindet, was bleibt und was mit vorhandenen Daten geschieht: behalten, übertragen, ausgeben oder löschen; weil die Anforderung schon gestrichen ist, stehen diese Prüfschritte im Paket selbst
And zeigt das Prüfskript das Gestrichene als offen, bis dieses Paket abgenommen ist
And hat die Projektleitung über die Daten entschieden, in ihren Worten festgehalten, nachdem alle Themen und Fächer, die sie brauchen, gehört wurden
And verschwindet auch eine zugesagte Anforderung, die noch nicht ganz gebaut ist, nur mit ihren Worten in einer festen Zeile unter „Später“; sonst meldet das Prüfskript sie.
```
### AC-LIFE-08 – Eine geänderte Grundlage erreicht alles Gebaute
```gherkin
Given eine geänderte oder neue gemeinsame Regel, etwa zu Sicherheit, Farbe oder Technik
When sie gilt
Then steht jedes fertige Paket, für das sie gilt, als offen da, bis ein Umbaupaket alle Stellen erneuert oder jemand anderes als der Verfasser begründet, dass nichts umzubauen ist.
```
