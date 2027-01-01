# Idea to Spec

Von der Projektidee zu einer prüfbaren Spezifikation: Skills für KI-Agenten, je Fach einer, für Webprojekte.

Idea to Spec führt ein Webprojekt schrittweise von einem Vertrag oder einer groben Idee zu einer abgestimmten, widerspruchsfreien Spezifikation und daraus abgeleiteten, prüfbaren Arbeitspaketen und hält beides bei späteren Änderungen aktuell. Das ist die Grundlage für Spec-Driven Development: Planung, Umsetzung, Tests, Review und Abnahme richten sich nach der Spezifikation.

## Die Skills in ihrer Reihenfolge

Geplant wird in Etappen: immer nur der kleinste Teil, den jemand sinnvoll nutzen kann. Erst wenn er gebaut und ausprobiert ist, folgt der nächste.

| Schritt | Skill | Wofür |
|---|---|---|
| 1 | [spec-requirements](skills/spec-requirements/SKILL.md) | führt vom Vertrag oder der groben Idee zu Anforderungen, legt die Projektstruktur an, findet versteckte Schwierigkeiten und lässt Riskantes sofort erproben |
| 2 | Recht (folgt) | nur bei personenbezogenen Daten, fremden Inhalten, Diensten Dritter oder Gesetzen der Branche |
| 3 | [spec-design](skills/spec-design/SKILL.md) | nur mit Benutzeroberfläche: Gestaltung und Barrierefreiheit |
| 4 | [spec-architecture](skills/spec-architecture/SKILL.md) | entscheidet Aufbau, Technik und Betrieb |
| 5 | [spec-security](skills/spec-security/SKILL.md) | prüft alle Fächer auf Sicherheitsfolgen |
| 6 | [spec-review](skills/spec-review/SKILL.md) | löst Widersprüche und Lücken aller Fächer, holt die Freigabe ein |
| 7 | [spec-packages](skills/spec-packages/SKILL.md) | schneidet Arbeitspakete, jedes eine Sache zum Ausprobieren |
| 8 | [spec-rules](skills/spec-rules/SKILL.md) | schreibt kurze Regeln für die Agenten, die danach bauen (AGENTS.md) |

## Was die Skills nicht leisten

**Sie können nicht garantieren, dass nichts Schweres übersehen wird.** Im jüngsten Probelauf fand die Planung sieben von acht vorher festgelegten schweren Problemen, drei davon nach strenger Lesart nur halb. Das achte, eine Absprache zwischen Menschen, von der im Gespräch niemand erzählt hatte, fiel auch beim Bauen und Abnehmen niemandem auf. Die Skills fragen seitdem danach; ob das hilft, hat noch kein Probelauf gezeigt.

Lass deshalb vor dem echten Einsatz jemanden, der diese Arbeit täglich tut, mit echten Fällen ausprobieren, was gebaut wurde, auch mit den ärgerlichen und den Ausnahmen. Die Skills legen dafür ein eigenes Arbeitspaket an. Lass es nicht aus, auch wenn alle Kriterien erfüllt sind.

## Stand

Die Skills wurden bisher nur in Probeläufen mit erfundenen Vorhaben erprobt, noch nicht mit echten Kunden. Bis der Satz vollständig ist, liegen die abgelösten Prompts in [lib/](lib/README.md). Was die Skills leisten müssen, steht in [REQUIREMENTS.md](REQUIREMENTS.md).

## Installieren

Du brauchst Git, Node 20 oder neuer und einen Agenten mit Dateizugriff, der Skills nach dem SKILL.md-Standard liest. Im Hauptordner deines Projekts:

```sh
git clone --depth 1 https://github.com/alexanderweigelt/idea-to-spec /tmp/idea-to-spec &&
mkdir -p .claude/skills && cp -R /tmp/idea-to-spec/skills/spec-* .claude/skills/
```

`.claude/skills` gilt für Claude Code; für andere Agenten nimm deren Skill-Ordner. Danach genügt ein Satz: „Nutze spec-requirements. Ich möchte …“. Der Agent führt dich im selben Gespräch durch alle Schritte und hält nur an, wenn er etwas von dir braucht. Du kannst jederzeit aufhören und später sagen: „Mach mit der Spezifikation weiter“. Betreut jemand anderes ein Fach, sag es am Anfang; dann startet diese Person ihren Skill selbst. Mit „Entscheide selbst für das ganze Vorhaben“ arbeitet der Agent ohne Rückfragen und meldet nur, was Machbarkeit oder Umfang gefährdet. Ein Risiko nimmst immer du selbst an.

## IDs lesen

Jede ID hat die Form Art-Gruppe-Nummer, zum Beispiel FR-PLAN-01: Anforderung Nr. 01 in der Gruppe PLAN. Eine vergebene ID ändert sich nie und wird nie neu vergeben; der Dateiname einer Anforderung ist ihre ID.

| Art | Bedeutung |
|---|---|
| FR | Anforderung (Functional Requirement) |
| AC | Abnahmekriterium einer Anforderung (Acceptance Criterion) |
| OQ | offene Frage (Open Question) |
| ADR | Architekturentscheidung (Architecture Decision Record) |
| CON, LEG, UI, ARC, SEC | Regel aus Vorgaben, Recht, Design, Architektur oder Sicherheit |
| WP | Arbeitspaket (Work Package) |

| Gruppe | Thema |
|---|---|
| GOAL | Ziel und Grenzen |
| TALK | Gespräch |
| PLAN | Planen |
| DOC | Dokumente |
| PACK | Arbeitspakete |
| LIFE | Leben |
| SKILL | Die Skills selbst |

Die früheren Gruppen SCOPE, FLOW, DIALOG, REQ, SPEC, WP, RULES und USE sind abgelöst. Ihre IDs bleiben gesperrt.

## Specification

| Document | Responsibility | Status |
|---|---|---|
| [REQUIREMENTS.md](REQUIREMENTS.md) | Anforderungen an die Skills | draft |
