# FR-SPEC-10 – Zu viel Text fällt auf, sperrt aber nie
Owner: REQUIREMENTS.md · Group: SPEC · Status: draft
## Statement
Wenn die Fachdokumente im Verhältnis zu ihren Anforderungen zu lang werden, muss das Prüfskript darauf hinweisen, ohne etwas zu sperren.
## Rationale
Der Hinweis kommt ab 1.500 Wörtern und zusätzlich 200 je Anforderung. Anforderungen und Entscheidungen zählen mit. So wächst der Wert mit dem Projekt.
Ohne Hinweis entstand früher Datenmüll: Die gescheiterten Anläufe hatten 21.000 bis 118.000 Wörter. Eine feste Sperre hielt zweimal gute Arbeit auf und wäre für ein großes Projekt falsch. In der Probe lagen 5.091 Wörter für 19 Anforderungen darunter und der aufgeblähte Stand mit 6.373 Wörtern für 20 darüber; an anderen Projekten ist der Wert nicht geprüft. Was sperrt, ist die Länge eines einzelnen Dokuments: [eine Anforderung (FR-SPEC-06)](FR-SPEC-06.md), [eine Vorgabe (FR-SPEC-13)](FR-SPEC-13.md), [ein Paket (FR-WP-02)](FR-WP-02.md), [eine AGENTS.md (FR-RULES-02)](FR-RULES-02.md). Erzeugtes und Vorlagen zählen nicht, Dateien in Unterordnern schon.
source: delegated
## Acceptance criteria
### AC-SPEC-30 – Zu viel Text wird gemeldet
```gherkin
Given mehr Text, als zu den Anforderungen passt
When das Prüfskript läuft
Then nennt es Gesamtzahl, Richtwert und die drei größten Dateien
And bleibt es ein Hinweis, beim Planen wie beim Bauen.
```
### AC-SPEC-31 – Kürzen statt Grenze anheben
```gherkin
Given eine überschrittene Grenze eines Dokuments
When der Skill darauf reagiert
Then kürzt oder teilt er und hebt die Grenze weder an noch empfiehlt er es, auch nicht bei „entscheide selbst“.
```
