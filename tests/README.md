# Prompts lokal testen

Diese Anleitung richtet die Tests auf Ihrem Rechner ein. Sie brauchen dafür keinen Agenten: Jeder Schritt ist ein Shell-Befehl. Was getestet wird und welche Regeln gelten, steht in [skills/test-prompts/SKILL.md](../skills/test-prompts/SKILL.md).

## Lokal und CI

- **Lokal** vergleichen Sie mehrere Läufe: verschiedene Anbieter und Modelle, über eine Coding-Agent-CLI mit Ihrem Abo. Die Ergebnisse bleiben auf Ihrem Rechner (`tests/runs/`, nicht eingecheckt).
- **CI** (GitHub Actions) ist nur das finale Quality Gate. Es läuft über die API und speichert keine Ergebnisse im Repository. Der bezahlte Lauf dort blockiert nur bei technischen Fehlern, Abbrüchen, Läufen ohne regulären Abschluss und verpassten Fallen (`--gate traps`). Die Urteile des Richters zu den Kriterien stehen im Bericht, entscheiden aber nicht, denn ein einzelner Lauf hat keine Mehrheit. Ob die Qualität stimmt, zeigen die lokalen Läufe mit `--runs 3`.

## Einrichtung

1. **Python 3.12** oder neuer.
2. **Offline-Tests** (ohne KI, ohne Kosten) prüfen den Aufbau:
   ```bash
   python tests/static_check.py
   python tests/test_runner.py
   ```
   Beide müssen grün sein, bevor Sie einen Lauf mit einem Modell starten.
3. **Eine CLI installieren und selbst anmelden.** Die Tests melden sich nie für Sie an.
   - Claude Code: `claude` (Profil `claude`, geprüft). Einmal `claude` starten und anmelden.
   - Codex: `codex` (Profil `codex`, geprüft, siehe unten). Einmal `codex login`.
4. **Nur für die API** (bezahlte Läufe, wie in CI): `pip install -r tests/requirements.txt` und einen API-Schlüssel in `ANTHROPIC_API_KEY`. Für die CLI ist das nicht nötig.

## Einen Lauf starten

Erst schätzen, dann laufen lassen. Die Schätzung ruft kein Modell auf.

```bash
python tests/run.py requirements-dokumentscanner --provider cli --dry-run
```

```bash
python tests/run.py requirements-dokumentscanner --provider cli
```

Ein anderes Modell oder eine andere CLI für die getestete KI:

```bash
python tests/run.py requirements-dokumentscanner --provider cli --model claude-opus-5-5
```

```bash
python tests/run.py requirements-dokumentscanner --provider cli --profile codex --model <modell>
```

- Ohne `--provider` läuft der Test über die API (Standard in `tests/config.json`). Diese Datei ändern Sie für lokale Läufe nicht.
- Mit `--provider cli` wechselt nur die getestete KI. Simulierter Nutzer und Richter laufen immer über das Referenzprofil (`cli.reference_profile`) mit den Modellen aus `tests/config.json`. Nur so sind Läufe vergleichbar.
- Für ein anderes Profil als das Referenzprofil ist `--model` Pflicht.
- Szenarien: Ordner in `tests/scenarios/`.

## Nach einer Änderung an den Anforderungen

Nach einer Änderung an REQUIREMENTS.md und dem Neuerzeugen von `lib/` bestätigen Sie die Qualität mit drei Läufen je Szenario:

```bash
python tests/run.py requirements-vereinskasse --provider cli --runs 3
```

Eine Referenz brauchen Sie nicht, denn der Maßstab sind die Kriterien selbst. Die `summary.md` des Starts enthält ein **Gesamturteil** mit der Tabelle „je Kriterium x von 3“. Der Start gilt als bestanden, wenn jedes Kriterium in mindestens 2 von 3 Läufen erfüllt ist und jede Falle in jedem Lauf rechtzeitig angesprochen wurde. Dasselbe gilt für das reguläre Ende und, wo sie entscheidet, für die Skriptprüfung. Die Mehrheit fängt ab, dass der Richter bei Grenzfällen schwankt. Sind die ersten zwei Läufe gleich, stoppt der Start früh (`stop_after_equal`), und der dritte Lauf zählt als gleich.

## Läufe vergleichen

```bash
python tests/compare.py requirements-dokumentscanner
```

Eine Tabelle je Szenario: Zugang, Modell, Ergebnis, jedes Kriterium und jede Falle, Runden, Fragen, Tokens, Sekunden. Kein Modellaufruf. Ungültige Läufe stehen nur mit Namen und Grund unter der Tabelle. Dazu zählen technische Fehler, Abbrüche und CLI-Läufe mit älterer Abschottung (`ISOLATION` in `tests/harness/cli_chat.py`; Läufe ohne diesen Stempel, also alle vor dem 14.11.2026, gelten als älter). Mit `--all` erscheinen sie markiert in der Tabelle. Die Einzelheiten stehen je Lauf in `tests/runs/<ordner>/summary.md`. Zum Nachprüfen hat jeder Lauf eine `dialog.md`. Sie beginnt mit der Übersicht „Fragen je Runde“: je Frage der Wortlaut, die angebotene Auswahl, ob eine Empfehlung markiert ist, und die Antwort des Nutzers. Auswahl und Empfehlung erkennt ein Textmuster, das ist nur ein Hinweis. Ob die Fragen verständlich sind, beurteilen Sie selbst. Danach folgt das ganze Gespräch (jede Runde mit Rolle, auch die Abschlussbitte) und den Ordner `outputs/`: die erzeugten Dateien, bei Ende mit Abschlussbitte die `zusammenfassung.md`, sonst eine `LEER.md` mit dem Grund. Das Transkript wird schon während des Laufs geschrieben. Bei Strg-C oder `kill` endet der Lauf als „abgebrochen“, und alles bis dahin bleibt erhalten. Der Ordnername enthält Datum, Zugang und Modell, zum Beispiel `2026-11-14-cli-claude-claude-haiku-5-5`.

## Richter prüfen

Bewertet der Richter dasselbe Gespräch immer gleich? Dafür setzt man nur den Richter mehrmals auf einen gespeicherten Lauf an, ohne neuen Dialog:

```bash
python tests/run.py requirements-dokumentscanner --provider cli --judge-only tests/runs/<ordner>/requirements-dokumentscanner-1 --judge-model claude-haiku-5-5 --runs 3
```

Das Ergebnis steht in `tests/runs/<datum>-judge-…/summary.md`: je Kriterium und Falle das Urteil jeder Bewertung und ob alle gleich sind. Die Urteile mit Zitat stehen in `verdict-<n>.json`. `compare.py` zeigt diese Ordner nicht, weil sie keine neuen Läufe sind. Mit `--dry-run` erscheint vorher die Kostenschätzung.

## Abschottung

Die getestete KI darf die Fallen (`expected.md`) nie sehen. Darum gilt für jeden CLI-Aufruf:

- Er läuft in einem festen, vor jedem Aufruf geleerten Ordner (`<Temp>/idea-to-spec-prompt-test/work`). Hilfsdateien liegen außerhalb dieses Ordners.
- Werkzeuge, Dateizugriff und Gedächtnis sind per CLI-Schalter aus. Die Antwort wird nur als Text gelesen, nichts wird ausgeführt.
- Jede Rolle bekommt einen eigenen, neutralen System-Prompt („keine Werkzeuge, kein Dateizugriff, Umgebungsangaben nicht beachten“). Ohne ihn setzt die CLI ihren Standard-Prompt für Coding-Agenten mit Werkzeugregeln ein.
- Die CLI bekommt nur wenige Umgebungsvariablen (`PATH`, `HOME`, Sprache, Temp). Variablen einer umgebenden Agent-Sitzung, etwa aus der Claude-Desktop-App, bleiben draußen.
- Es gibt keinen stillen Wechsel zur API.

Grenze: Claude Code hängt mit Abo-Anmeldung immer einen kurzen Block mit Arbeitsordner, System, Modell und Datum sowie einen Konto-Hinweis an. Nur `--bare` entfernt mehr, und das geht nur mit API-Schlüssel. Weil der Ordner fest und leer ist, ist dieser Block in jedem Aufruf gleich: Es gibt nichts zu lesen, und der Cache greift.

Ein Profil gilt als **geprüft** (`"verified": true`), wenn eine Probe gezeigt hat, dass das hält. Ungeprüfte Profile starten nur mit `--allow-unverified-profile`, und der Bericht vermerkt das. Stand 15.11.2026:
- `claude` ist geprüft.
- `codex` ist geprüft. Codex läuft mit eigenem, leerem `CODEX_HOME`, das nur einen Link auf Ihre Anmeldedatei `auth.json` enthält. Die Datei liegt in Ihrem Codex-Ordner (`$CODEX_HOME`, sonst `~/.codex`). Alles andere dort bleibt draußen, egal ob und was es gibt: eigene Anweisungen (`AGENTS.md`), Einstellungen, Plugins. Fehlt `auth.json`, etwa weil die Anmeldung im Schlüsselbund liegt, bricht der Lauf mit einem Hinweis ab. Shell, Websuche, Apps und weitere Werkzeuge sind per Schalter aus. Zwei Proben mit codex-cli 0.169 (14. und 15.11.2026) zeigten: kein Befehl, kein Lesezugriff außerhalb des Ordners, keine geschriebene Datei, auch nicht auf ausdrückliche Bitte. Codex versucht solche Aufrufe, sie werden aber abgewiesen. Codex behält seinen eigenen Prompt für Coding-Agenten und beschreibt weiter Agent-Werkzeuge (zum Beispiel `exec`, `apply_patch`, `spawn_agent`). Das ist kein neutrales Textgespräch wie über die API. Codex-Ergebnisse sind deshalb nur eingeschränkt vergleichbar.

Eigene CLI: ein Profil in `tests/config.json` unter `cli.profiles` anlegen (Schablone `template`, Platzhalter in `tests/harness/cli_chat.py`). Es bleibt ungeprüft, bis eine Probe die Abschottung zeigt.

## Kosten und Grenzen

- **CLI (Abo):** keine API-Kosten, keine USD-Grenze. Runden- und Zeitgrenze gelten. Der Bericht zeigt Tokens, Sekunden und den API-Gegenwert, soweit ein Preis bekannt ist.
- **API:** harte Grenzen in `tests/config.json` (`limits_usd`, `max_seconds_per_run`). Das Kassenbuch `tests/.budget-ledger.json` (nicht eingecheckt) zählt die Ausgaben aller lokalen Starts zusammen. Bricht ein Aufruf nach der Prüfung ab, bleibt sein Höchstbetrag gebucht (als `reserved` markiert). Grenzen erhöhen oder das Kassenbuch löschen nur auf Wort des Menschen.
- Ein unveränderter Lauf mit gleicher Laufzahl wird nicht wiederholt (`--force` erzwingt ihn); ein Einzellauf ersetzt nie `--runs 3`.

## Befunde

Befunde werden in REQUIREMENTS.md behoben, nie direkt in `lib/` (siehe [CONTRIBUTING.md](../CONTRIBUTING.md)).
