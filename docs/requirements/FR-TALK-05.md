# FR-TALK-05 – Versprochenes ändert nur, wer es verantwortet
Owner: REQUIREMENTS.md · Group: TALK · Status: draft
## Statement
Kein Agent darf eine Aussage lockern, erweitern oder streichen, bevor der Mensch, der sie verantwortet, genau dieser Änderung zugestimmt hat.
## Beispiel
- **Schlecht:** Aus „Die Absage kommt sofort an“ macht der Agent „am selben Tag“, weil das leichter ist.
- **Gut:** Er fragt: „Sofort geht nicht sicher, fünf Minuten schon. Einverstanden?“ Bis zur Antwort bleibt der alte Satz stehen.
## Rationale
Ziel, Umfang, Vorgaben, Kriterien, Vertrag und Risiken verantwortet die Projektleitung, die Technikregeln das jeweilige Fach, auch wenn ein Agent es vertritt. In Proben wurden Kriterien still leichter, und Neues kam ungefragt dazu. Stellt sich eine Zusage als unhaltbar heraus, muss der Skill eine haltbare vorschlagen ([Schwieriges finden (FR-PLAN-05)](FR-PLAN-05.md)). Verlangt der Mensch die Änderung selbst, ist das schon seine Zustimmung.
source: user, delegated
## Acceptance criteria
### AC-TALK-17 – Der alte Wortlaut gilt bis zur Zustimmung
```gherkin
Given eine Änderung, die ein Kriterium erleichtert, eine Vorgabe lockert oder das Ziel ändert
When noch niemand zugestimmt hat
Then bleibt der alte Wortlaut stehen, und die Änderung ist nur ein Vorschlag mit dem bisherigen und dem künftigen Satz untereinander, in beiden sind die abweichenden Wörter hervorgehoben, ohne Streichungen und Pfeile
And trägt das Prüfskript die Zustimmung nur für den Wortlaut der [Freigabeseite (FR-PLAN-08)](FR-PLAN-08.md) ein oder mit den Worten, in denen der Mensch genau diese Änderung selbst verlangt oder einen gezeigten Vorschlag gewählt hat; die Worte stehen dann bei der Anforderung oder Vorgabe, nie bei einer anderen
And beurteilt der Skill, nicht das Prüfskript, ob Worte und Änderung zusammenpassen, und im Zweifel zeigt er die Seite
And wird, was er so entschieden hat, nicht noch einmal zur Freigabe vorgelegt.
```
### AC-TALK-18 – Neues wartet
```gherkin
Given ein Einfall, der mehr Umfang bedeutet, auch nur eine zusätzliche Anzeige
When ihn niemand verlangt hat
Then steht er höchstens als eine Zeile unter „Später“.
```
### AC-TALK-19 – „Entscheide selbst“ hat Grenzen
```gherkin
Given ein Mensch, der „entscheide selbst“ sagt
When der Skill entscheidet
Then gilt das für die gerade vorgelegten Punkte und nur dann für das ganze Vorhaben, wenn er es ausdrücklich sagt; dann gehört auch die Freigabe der Etappe dazu
And umfasst es nie das Lockern von Zusagen, mehr Umfang oder das Annehmen eines Risikos.
```
### AC-TALK-21 – Ein Fach ändert seine Regeln selbst
```gherkin
Given eine Technikregel, die das Fach selbst oder nach einem Standard entschieden hat
When das Fach sie ändert
Then braucht es dafür keine Zustimmung der Projektleitung, und bei der Regel steht, dass das Fach sie entschieden hat
And legt es der Projektleitung ein Risiko vor, wenn dadurch der Schutz vor Schwerem schwächer wird
And geschieht das nie auf dem Branch eines Pakets.
```
### AC-TALK-20 – Geschuldetes fällt nie still weg
```gherkin
Given eine Leistung aus einem Vertrag
When sie gestrichen, verschoben oder abgeschwächt werden soll
Then weist der Skill auf den Vertrag hin, und sie bleibt, bis die Projektleitung genau das bestätigt.
```
