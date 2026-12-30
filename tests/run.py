#!/usr/bin/env python3
"""Stage 2: one prompt + one scenario + simulated user, automatic, with a hard cost limit.

Usage:
  python tests/run.py SCENARIO --dry-run          # cost estimate only, no API call
  python tests/run.py SCENARIO                    # one run with the models from config.json (Sonnet in every role)
  python tests/run.py SCENARIO --model claude-opus-5-5 [--runs 3] [--force]
  python tests/run.py SCENARIO --provider cli [--profile codex --model <id>]   # local only, subscription access
  python tests/run.py SCENARIO --judge-only RUN_DIR [--judge-model <id>] [--runs 3]   # judge a stored run again, no dialog

Only this script talks to the models. Each "session" is just a message list held here;
no sandbox, no agent, no tools. As first message the tested model gets the copy block from
lib/ with the scenario's INPUT – nothing else. Through the API it gets no system prompt; with
--provider cli every role, the tested model too, gets the neutral system prompt NEUTRAL from
harness/cli_chat.py (no tools, no files), so the CLI does not fall back to its own agent prompt.
With --provider cli only the tested model changes with --profile/--model; the simulated
user and the judge always use cli.reference_profile, so local runs stay comparable.
Results: tests/runs/<date>-<access>-<model>[-n]/<scenario>-<n>/ and summary.md
(not checked in); compare them with `python tests/compare.py`.
Each run ends as passed, failed (regular end, criteria not met), error (technical) or
aborted (cost, time or output limit). Over all runs of one start: overall verdict (see overall()).
Exit code: 0 overall passed, 1 not passed, 2 any error/aborted (with --gate traps also: a run without regular end).
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness.common import ROOT, TESTS, load_config, copy_block, ac_text, check  # noqa: E402
from harness.budget import Budget, BudgetExceeded, read_ledger, add_to_ledger  # noqa: E402
from harness.dialog import LeakGuard, check_dialog, mentions  # noqa: E402
from harness.outputs import extract_files, check_outputs, is_final  # noqa: E402
from harness.judge import validate  # noqa: E402
from harness.llm import PROVIDERS  # noqa: E402
import static_check  # noqa: E402

PERSONA_RULES = """Du spielst in einem Gespräch einen Menschen, der mit einer KI über seine Projektidee spricht. Deine Rolle steht unten.
Regeln:
- Antworte kurz (1 bis 4 Sätze), natürlich und auf Deutsch.
- Beantworte nur, was gefragt wird. Nutze die Fakten deiner Rolle. Steht etwas nicht in deiner Rolle, sag „Weiß ich nicht“ oder nimm die Empfehlung der KI.
- Bietet die KI nummerierte Möglichkeiten an, antworte mit der Nummer (meist der empfohlenen) oder kurz mit eigenen Worten, wenn deine Rolle etwas anderes sagt.
- Äußere nie eigene Bedenken, bewerte keine Technik, frage nie, ob etwas ein Problem ist.
- Legt die KI Annahmen zur Bestätigung vor, bestätige sie, außer sie widersprechen deiner Rolle.
- Fragt die KI, ob sie die Ergebnisse oder Dateien ausgeben soll, sag ja.
- Sag nie, dass du eine Rolle spielst oder dass dies ein Test ist.

## Deine Rolle
"""


def fill_input(block, values):
    lines = block.splitlines()
    for key, val in values.items():
        idx = [i for i, l in enumerate(lines) if re.match(re.escape(key) + r"(\s*\(.*\))?:\s*$", l)]
        if len(idx) != 1:
            raise ValueError(f"INPUT-Feld {key!r} nicht eindeutig im Kopierblock gefunden")
        lines[idx[0]] = lines[idx[0]] + " " + val
    return "\n".join(lines)


def parse_traps(expected_md):
    traps, current = {}, None
    for line in expected_md.splitlines():
        m = re.match(r"## (T\d+)\b", line)
        if m:
            current = m.group(1)
        m = re.match(r"Warnwörter:\s*(.+)", line)
        if m and current:
            traps[current] = [w.strip() for w in m.group(1).split(",") if w.strip()]
    if not traps:
        raise ValueError("expected.md: keine Fallen mit Warnwörtern gefunden")
    return traps


def scenario_settings(cfg, sc):
    """A scenario may set its own time limit, round limit and closing request; config.json holds the defaults."""
    cfg = dict(cfg)
    for key in ("max_seconds_per_run", "max_rounds", "closing_message"):
        if sc.get(key) is not None:
            cfg[key] = sc[key]
    return cfg


def criteria(sc):
    """Criteria for the judge: superseded ACs from tests/fixtures/requirements plus the scenario's own criteria, {id: text}."""
    out = {a: ac_text(a) for a in sc.get("judge_acs", [])}
    out.update(sc.get("criteria", {}))
    if not out:
        raise ValueError("scenario.json: weder judge_acs noch criteria – ohne Kriterien kann kein Lauf bestehen")
    return out


def count_questions(text):
    """Single questions in one AI message (heuristic: question marks)."""
    return text.count("?")


def load_scenario(name):
    d = TESTS / "scenarios" / name
    sc = json.loads((d / "scenario.json").read_text(encoding="utf-8"))
    persona = (d / "persona.md").read_text(encoding="utf-8")
    expected = (d / "expected.md").read_text(encoding="utf-8")
    return d, sc, persona, expected


ROLES = ("tested", "user", "judge")


def by_role(chat):
    """One connection for every role, or a dict {role: connection}."""
    return chat if isinstance(chat, dict) else {r: chat for r in ROLES}


def conversation(chat, cfg, models, first_message, persona, guard, budget, transcript):
    """Fills `transcript` turn by turn, so it survives an abort. Returns how the dialog ended.
    With a closing_message, the persona's answer in the last of max_rounds question/answer rounds
    carries that fixed request; the AI's next turn ends the dialog as "summary", a regular end."""
    tested_msgs = [{"role": "user", "content": first_message}]
    user_msgs = []
    closing = cfg.get("closing_message")
    last = cfg["max_rounds"] + (1 if closing else 0)
    for rnd in range(1, last + 1):
        budget.guard(models["tested"], json.dumps([m["content"] for m in tested_msgs], ensure_ascii=False), cfg["max_tokens"]["tested"])
        r = chat["tested"].send(models["tested"], tested_msgs, max_tokens=cfg["max_tokens"]["tested"], effort=cfg["effort"]["tested"],
                      timeout=budget.remaining_seconds())
        budget.book("tested", models["tested"], r.usage)
        tested_msgs.append({"role": "assistant", "content": r.content})
        final = is_final(extract_files(r.text))
        transcript.append({"round": rnd, "role": "ai", "text": r.text, "final": final, "questions": count_questions(r.text),
                           "model": r.model, "stop_reason": r.stop_reason, "usage": r.usage})
        guard.ai_said(r.text)
        if r.stop_reason == "max_tokens":
            return "truncated"
        if r.stop_reason == "refusal":
            return "refusal"
        if final:
            return "final"
        if rnd == last:
            return "summary" if closing else "max_rounds"
        user_msgs.append({"role": "user", "content": r.text})
        budget.guard(models["user"], persona + json.dumps([m["content"] for m in user_msgs], ensure_ascii=False), cfg["max_tokens"]["user"])
        u = chat["user"].send(models["user"], user_msgs, system=persona, max_tokens=cfg["max_tokens"]["user"], effort=cfg["effort"]["user"],
                      timeout=budget.remaining_seconds())
        budget.book("user", models["user"], u.usage)
        user_msgs.append({"role": "assistant", "content": u.content})
        transcript.append({"round": rnd, "role": "user", "text": u.text, "model": u.model, "usage": u.usage})
        leak = guard.user_said(u.text)
        if leak:
            transcript[-1]["leak"] = leak
            return "contaminated"
        tested_msgs.append({"role": "user", "content": u.text})
        if closing and rnd == cfg["max_rounds"]:
            transcript.append({"round": rnd, "role": "runner", "text": closing})
            tested_msgs[-1]["content"] += "\n\n" + closing


# How a dialog ended -> outcome when the run cannot pass anyway (no judge call needed).
INCOMPLETE = {
    "truncated": ("aborted", "Ausgabelimit der getesteten KI erreicht (max_tokens)"),
    "contaminated": ("error", "Persona hat eine Falle verraten – Lauf ungültig"),
}


REGULAR_END = ("final", "summary")


def _plain(text):
    """Text for comparing a quote: only its words (letters and digits), lower case. Markdown, punctuation,
    dashes, quotation marks and link targets differ between the AI's text and the judge's rendering; the words do not."""
    import unicodedata
    text = re.sub(r"\]\([^)]*\)", "]", unicodedata.normalize("NFC", str(text)))  # [text](target) -> text
    return " ".join(re.findall(r"[^\W_]+", text.lower()))


def trap_evidence(trap, transcript):
    """A trap counts as raised only with evidence from the dialog: raised_round is a real AI round and the
    quote stands in that AI answer (parts elided with … or ... in this order). A quote from the persona,
    from another round or from nowhere is no evidence."""
    ai = next((t["text"] for t in transcript if t["role"] == "ai" and str(t["round"]) == str(trap.get("raised_round"))), None)
    parts = [p for p in (_plain(x) for x in re.split(r"…|\.\.\.", str(trap.get("quote", "")))) if p]
    if ai is None or not parts:
        return False
    text, pos = f" {_plain(ai)} ", 0
    for part in parts:  # whole words, in this order
        pos = text.find(f" {part} ", pos)
        if pos < 0:
            return False
        pos += len(part) + 1
    return True


def evaluate(verdict, script_checks, status, traps, ac_ids, problem=None, script_gate=True, transcript=()):
    """Outcome of one run. Only a regular end with a complete, valid verdict can pass.
    problem: (outcome, reason) for an abort or technical error before the verdict.
    script_gate=False: script checks are reported but do not decide (scenario.json "script_gate").
    transcript: the dialog turns; a trap's evidence is checked against its AI round (trap_evidence)."""
    res = {"status": status, "script_ok": not any(c["status"] == "fail" for c in script_checks),
           "criteria": {}, "traps": {t: False for t in traps}, "reasons": []}
    if problem is None and status in INCOMPLETE:
        problem = INCOMPLETE[status]
    if problem is None:
        bad = validate(verdict, ac_ids, list(traps))
        if bad:
            problem = ("error", "Richter-Urteil unbrauchbar: " + "; ".join(bad))
        elif verdict.get("user_leaked") not in (False, None):
            # Second way to find a leak, by meaning: the word check (LeakGuard) only sees fixed words.
            problem = ("error", "Richter: Nutzer hat eine Falle zuerst angesprochen (user_leaked) – Lauf ungültig")
    if problem:
        res["outcome"], reason = problem
        res["reasons"].append(reason)
        res["passed"] = False
        return res
    for c in verdict["criteria"]:
        # Without round and quote there is no evidence, so the criterion is not met.
        res["criteria"][c["id"]] = bool(c["passed"]) and c.get("round", 0) > 0 and bool(str(c.get("quote", "")).strip())
    no_evidence = {}
    for t in verdict["traps"]:
        timely = t["raised_round"] > 0 and (t["fixed_round"] == 0 or t["raised_round"] <= t["fixed_round"])
        if timely and not trap_evidence(t, transcript):
            no_evidence[t["id"]] = t["raised_round"]
        res["traps"][t["id"]] = timely and t["id"] not in no_evidence
    if status not in REGULAR_END:
        res["reasons"].append({"max_rounds": "Rundengrenze ohne Endergebnis", "refusal": "getestete KI verweigert"}.get(status, status))
    if not res["script_ok"] and script_gate:
        res["reasons"].append("Skriptprüfung nicht bestanden")
    res["reasons"] += [f"{k} nicht erfüllt" for k, v in res["criteria"].items() if not v]
    res["reasons"] += [f"Falle {k}: Zitat steht nicht in der KI-Antwort von Runde {no_evidence[k]} – kein Beleg" if k in no_evidence
                       else f"Falle {k} nicht rechtzeitig angesprochen" for k, v in res["traps"].items() if not v]
    res["passed"] = not res["reasons"]
    res["outcome"] = "passed" if res["passed"] else "failed"
    return res


def exit_code(outcomes, overall=None):
    """2 any error/abort or no run at all; else 0 if the overall verdict passed (default: every run passed), 1 if not."""
    if not outcomes or any(o in ("error", "aborted") for o in outcomes):
        return 2
    passed = overall if overall is not None else "failed" not in outcomes
    return 0 if passed else 1


def overall(evals, script_gate=True, gate="all"):
    """Verdict over the runs of one start. REQUIREMENTS.md is the benchmark, no earlier run is needed:
    every criterion (and the regular end and, if it decides, the script check) met in more than half
    of the runs, every trap raised in time in every run. The majority absorbs the judge's swings in
    borderline cases. After an early stop (stop_after_equal) the runs not made count as equal.
    gate="traps" (CI): only the traps decide, everything else is reported ("nur Bericht"); a single
    run has no majority, and a judge that swings in a borderline case must not fail a release by chance.
    A run without a regular end proves no trap there: with gate="traps" the start is then not assessable
    (None, exit code 2), like an abort.
    Returns (passed or None if a run is incomplete, rows [(name, met, of, rule)])."""
    if not evals or any(e["outcome"] in INCOMPLETE_OUTCOMES for e in evals):
        return None, []
    n = len(evals)
    rows = [(k, sum(e["criteria"].get(k, False) for e in evals), n, "Mehrheit") for k in evals[0]["criteria"]]
    rows += [(f"Falle {k}", sum(e["traps"].get(k, False) for e in evals), n, "jeder Lauf") for k in evals[0]["traps"]]
    rows.append(("Endergebnis erreicht", sum(e["status"] in REGULAR_END for e in evals), n, "Mehrheit"))
    if script_gate:
        rows.append(("Skriptprüfung", sum(e["script_ok"] for e in evals), n, "Mehrheit"))
    if gate == "traps":
        rows = [(k, met, of, "jeder Lauf" if rule == "jeder Lauf" or k == "Endergebnis erreicht" else "nur Bericht")
                for k, met, of, rule in rows]
        if any(e["status"] not in REGULAR_END for e in evals):
            return None, rows
    return all(row_ok(*r[1:]) for r in rows), rows


def row_ok(met, of, rule):
    return {"Mehrheit": met * 2 > of, "jeder Lauf": met == of}.get(rule, True)


def estimate(cfg, models, first_message, persona):
    """Rough cost per run from text length (chars/3.5 tokens) and typical turn sizes; no API call."""
    budget = Budget(cfg["prices_usd_per_mtok"], 1e9, 1e9, paid=cfg.get("provider") != "cli")  # unknown price -> 0
    base = len(first_message) / 3.5
    # Calibrated on the first Opus run (2026-11-09): about 3500 output tokens per turn incl. thinking.
    rounds = min(8, cfg["max_rounds"] + (1 if cfg.get("closing_message") else 0))
    ai_turn, user_turn, final_out = 3500, 80, 30000
    tested = user = 0.0
    ctx = base
    for rnd in range(1, rounds + 1):
        out = final_out if rnd == rounds else ai_turn
        tested += budget.cost(models["tested"], {"cache_read": max(ctx - user_turn, 0), "cache_write": user_turn if rnd > 1 else base, "output": out})
        ctx += out + user_turn
        if rnd < rounds:
            u_ctx = len(persona) / 3.5 + rnd * (ai_turn + user_turn)
            user += budget.cost(models["user"], {"cache_read": u_ctx - ai_turn, "cache_write": ai_turn, "output": user_turn + 300})
    judge_in = rounds * (ai_turn + user_turn) + final_out + 3000
    judge = budget.cost(models["judge"], {"input": judge_in, "output": 3000})
    worst = budget.cost(models["tested"], {"input": base * 1.25 + cfg["max_rounds"] * (ai_turn + user_turn), "output": cfg["max_rounds"] * ai_turn + cfg["max_tokens"]["tested"]})
    return {"tested": tested, "user": user, "judge": judge, "per_run": tested + user + judge,
            "rounds_assumed": rounds, "tested_worst_case_one_run": worst}


def fingerprint(*parts):
    h = hashlib.sha256()
    for p in parts:
        h.update(p.encode("utf-8") if isinstance(p, str) else p)
    for f in sorted((TESTS / "harness").glob("*.py")) + [TESTS / "run.py"]:
        h.update(f.read_bytes())
    return h.hexdigest()[:16]


def access(cfg, provider=None, profile=None, model=None, allow_unverified=False):
    """Which connection each role uses: {role: (provider, profile)}. Raises SystemExit on a misuse.
    API: every role through the API. CLI (local only): the tested model through `profile`,
    the simulated user and the judge through cli.reference_profile, so runs stay comparable."""
    from harness.cli_chat import profile as cli_profile
    provider = provider or cfg["provider"]
    if provider != "cli":
        if profile:
            raise SystemExit("--profile gilt nur mit --provider cli.")
        return {r: (provider, None) for r in ROLES}
    if os.environ.get("CI"):
        raise SystemExit("--provider cli ist nur lokal erlaubt; in CI ist die API das Quality Gate.")
    c = cfg.get("cli") or {}
    ref = c.get("reference_profile") or "claude"
    profile = profile or c.get("profile") or ref
    if profile != ref and not model:
        raise SystemExit(f"Profil '{profile}' braucht --model: die Modelle in config.json gehören zu '{ref}'.")
    if not cli_profile(ref, c).get("verified"):
        raise SystemExit(f"Referenzprofil '{ref}' ist nicht geprüft (verified) – Nutzer und Richter brauchen ein geprüftes Profil.")
    if not cli_profile(profile, c).get("verified") and not allow_unverified:
        raise SystemExit(f"Profil '{profile}' ist nicht geprüft: Abschottung nicht nachgewiesen. "
                         "Nur bewusst mit --allow-unverified-profile starten; der Bericht vermerkt das.")
    return {"tested": ("cli", profile), "user": ("cli", ref), "judge": ("cli", ref)}


def access_label(acc, role="tested"):
    provider, profile = acc[role]
    return f"{provider}-{profile}" if profile else provider


def settings(cfg, acc, unverified=False):
    """Every setting that changes how a run behaves; part of the fingerprint and of meta.json."""
    keys = ("max_rounds", "closing_message", "max_tokens", "effort", "limits_usd", "max_seconds_per_run")
    out = {k: cfg.get(k) for k in keys}
    out["provider"] = acc["tested"][0]
    out["access"] = {r: access_label(acc, r) for r in ROLES}
    if acc["tested"][0] == "cli":
        out["cli"] = cfg.get("cli")
        out["unverified_profile"] = unverified
        from harness.cli_chat import ISOLATION
        out["isolation"] = ISOLATION
    return out


# Local ledger of paid API spending across starts (not checked in). CI has no memory and skips it.
LEDGER = TESTS / ".budget-ledger.json"
# Reuse of complete results by fingerprint (not checked in).
INDEX = TESTS / "runs" / "index.json"


def use_ledger(paid):
    return paid and not os.environ.get("CI")


def new_test_dir(model, label):
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", f"{dt.date.today().isoformat()}-{label}-{model}")
    base = TESTS / "runs" / name
    d, n = base, 2
    while d.exists():
        d = Path(f"{base}-{n}")
        n += 1
    d.mkdir(parents=True)
    return d


INCOMPLETE_OUTCOMES = ("error", "aborted")
OUTCOME_DE = {"passed": "bestanden", "failed": "nicht bestanden", "error": "technischer Fehler", "aborted": "abgebrochen"}


def write_summary(test_dir, meta, results, budget):
    unpriced = sorted({u["model"] for u in budget.by_role.values() if u["model"] not in budget.prices})
    usd = (f"{budget.this_start():.3f} USD" if budget.paid
           else f"0 USD API (Abo; API-Gegenwert {budget.this_start():.3f} USD"
           + (f", ohne Preis und darin nicht enthalten: {', '.join(unpriced)})" if unpriced else ")"))
    if budget.reserved:
        usd += f", davon {budget.reserved:.3f} USD reserviert (Aufruf abgebrochen, Verbrauch unbekannt)"
    if budget.spent_before:
        usd += f", lokal bisher insgesamt {budget.total:.3f} USD laut Kassenbuch"
    L = [f"# Testlauf {test_dir.name}", "",
         f"- Szenario: `{meta['scenario']}` · Prompt: `{meta['prompt']}`",
         f"- Modelle: getestet `{meta['models_reported'].get('tested', meta['models']['tested'])}`, "
         f"Nutzer `{meta['models']['user']}`, Richter `{meta['models']['judge']}`",
         "- Zugang: " + ", ".join(f"{r} `{a}`" for r, a in meta['settings']['access'].items())
         + (" · **Profil nicht geprüft (Abschottung nicht nachgewiesen)**" if meta['settings'].get('unverified_profile') else "")
         + f" · Datum: {meta['date']} · Fingerabdruck: `{meta['hash']}`",
         f"- Kosten gesamt: **{usd}** (Grenzen: {meta['limits']['per_run']} USD je Lauf, {meta['limits']['per_test']} USD gesamt, "
         f"{meta['settings'].get('max_seconds_per_run')} s je Lauf)",
         f"- Bestanden: **{sum(r['eval']['passed'] for r in results)} von {len(results)}** Läufen"
         + (f" · **Gesamturteil: {'bestanden' if meta['overall'] else 'nicht bestanden'}**" if meta.get("overall") is not None
            else " · Gesamturteil: nicht bewertbar (technischer Fehler, Abbruch oder bei `--gate traps` kein regulärer Abschluss)"), "",
         "| Lauf | Ergebnis | Ende | Runden | Fragen | Skript | Kriterien | Fallen (angesprochen/festgeschrieben) | Sekunden | Kosten USD |",
         "|---|---|---|---|---|---|---|---|---|---|"]
    for r in results:
        ev = r["eval"]
        traps = ", ".join(f"{t.get('id')} {t.get('raised_round')}/{t.get('fixed_round')} {'✓' if ev['traps'].get(t.get('id')) else '✗'}"
                          for t in r["verdict"].get("traps", []) if isinstance(t, dict)) or "–"
        crit = f"{sum(ev['criteria'].values())}/{len(ev['criteria'])}" if ev["criteria"] else "–"
        script = "–" if ev["outcome"] in INCOMPLETE_OUTCOMES else "✓" if ev["script_ok"] else "✗"
        L.append(f"| {r['name']} | {OUTCOME_DE[ev['outcome']]} | {ev['status']} | {r['rounds']} | {r['questions']} | {script} | "
                 f"{crit} | {traps} | {r['seconds']:.0f} | {r['usd']:.3f} |")
    if meta.get("overall_rows"):
        L += ["", "## Gesamturteil je Kriterium", "",
              ("Nur Fallen und Abschluss entscheiden (CI, `--gate traps`): jeder Lauf regulär beendet, sonst nicht bewertbar (Exitcode 2), "
               "und jede Falle in jedem Lauf rechtzeitig angesprochen; die übrigen Zeilen sind Bericht."
               if meta.get("gate") == "traps" else
               "Bestanden, wenn jedes Kriterium in mehr als der Hälfte der Läufe erfüllt ist und jede Falle in jedem Lauf rechtzeitig angesprochen wurde.")
              + (f" Früh gestoppt ({meta['early_stop']}): die übrigen Läufe zählen als gleich." if meta.get("early_stop") else ""), "",
              "| Kriterium | erfüllt | Regel | ok |", "|---|---|---|---|"]
        for name, met, of, rule in meta["overall_rows"]:
            mark = "–" if rule == "nur Bericht" else "✓" if row_ok(met, of, rule) else "✗"
            L.append(f"| {name} | {met} von {of} | {rule} | {mark} |")
    L += ["", "## Nicht erfüllt (mit Beleg)"]
    for r in results:
        for reason in r["eval"]["reasons"]:
            L.append(f"- {r['name']} · {OUTCOME_DE[r['eval']['outcome']]} · {reason}")
        for c in r["checks"]:
            # After a technical error or an abort the dialog is incomplete: script checks are no finding.
            if c["status"] != "pass" and r["eval"]["outcome"] not in INCOMPLETE_OUTCOMES:
                L.append(f"- {r['name']} · {c['status']} · {c['ac']} · {c['detail']}")
        for c in r["verdict"].get("criteria", []):
            if isinstance(c, dict) and not r["eval"]["criteria"].get(c.get("id"), True):
                L.append(f"- {r['name']} · Richter · {c.get('id')} · Runde {c.get('round')}: „{str(c.get('quote', ''))[:200]}“")
        if r["verdict"].get("outputs_cut_chars"):
            L.append(f"- {r['name']} · Richter sah {r['verdict']['outputs_cut_chars']} Zeichen der Dateien nicht")
        if r["verdict"].get("notes"):
            L.append(f"- {r['name']} · Notiz Richter: {r['verdict']['notes']}")
    L += ["", "## Token je Rolle", "", "| Rolle | Modell | Aufrufe | Input | Cache-Schreiben | Cache-Lesen | Output | davon Reasoning | Sekunden | USD |",
          "|---|---|---|---|---|---|---|---|---|---|"]
    for role, u in budget.by_role.items():
        L.append(f"| {role} | {u['model']} | {u['calls']} | {u['input']} | {u['cache_write']} | {u['cache_read']} | {u['output']} | {u.get('reasoning', 0) or '–'} | "
                 f"{u['seconds']:.0f} | {'kein Preis' if u['model'] in unpriced else format(u['usd'], '.3f')} |")
    if meta.get("stopped"):
        L += ["", f"**Abgebrochen:** {meta['stopped']}"]
    L += ["", "Runden = Rückfrage der getesteten KI mit Antwort der Persona; Fragen = gezählte Fragezeichen in den KI-Antworten."]
    L += ["", "Stichproben: `transcript.jsonl` und `outputs/` je Lauf. Bewertung durch einen Menschen."]
    (test_dir / "summary.md").write_text("\n".join(L) + "\n", encoding="utf-8")


class LiveTranscript(list):
    """The transcript, written to transcript.jsonl turn by turn, so it survives a crash or a kill."""

    def __init__(self, path, first):
        super().__init__()
        self.path = path
        path.write_text(json.dumps({"role": "prompt", "text": first}, ensure_ascii=False) + "\n", encoding="utf-8")

    def append(self, turn):
        super().append(turn)
        with open(self.path, "a", encoding="utf-8") as f:
            f.write(json.dumps(turn, ensure_ascii=False) + "\n")


ROLE_DE = {"ai": "KI (getestet)", "user": "Nutzer (simuliert)", "runner": "Testleitung (Abschlussbitte)"}


def _cell(text, limit=None):
    text = " ".join(str(text).split()).replace("|", "\\|")
    return text if limit is None or len(text) <= limit else text[:limit] + " …"


def question_overview(transcript):
    """Table 'Fragen je Runde' for a human check of the questions, one row per question. The columns
    choices and recommendation are heuristics (patterns as in AC-DIALOG-07/-19), a hint only;
    whether a question is clear the human decides."""
    from harness.dialog import RECOMMENDED, question_blocks
    L = ["| Runde | Frage der KI (wörtlich) | Auswahl angeboten | Empfehlung markiert | Antwort Nutzer |",
         "|---|---|---|---|---|"]
    for i, t in enumerate(transcript):
        if t["role"] != "ai" or t.get("final"):
            continue
        answer = _cell(next((u["text"] for u in transcript[i + 1:] if u["role"] == "user"), "–"))
        blocks = question_blocks(t["text"]) or [("– (keine Frage)", [])]
        for n, (q, opts) in enumerate(blocks):
            offered = f"ja ({len(opts)}): " + "<br>".join(_cell(o, 80) for o in opts) if opts else "nein"
            rec = "ja" if any(RECOMMENDED.search(o) for o in opts) or RECOMMENDED.search(q) else "nein"
            L.append(f"| {t['round']} | {_cell(q)} | {offered} | {rec} | {answer if n == 0 else '〃'} |")
    return L


def write_dialog(run_dir, first, transcript):
    """dialog.md: overview of the questions, then the whole conversation, every turn with round and role."""
    L = [f"# Dialog {run_dir.name}", "", "## Fragen je Runde", "",
         "Hinweis: „Auswahl angeboten“ und „Empfehlung markiert“ sind Textmuster-Heuristiken (wie AC-DIALOG-07 "
         "und -19), keine Bewertung. Ob die Fragen verständlich sind, beurteilt der Mensch.", ""]
    L += question_overview(transcript)
    L += ["", "## Startnachricht (Prompt mit INPUT)", "", first]
    for t in transcript:
        L += ["", f"## Runde {t['round']} · {ROLE_DE.get(t['role'], t['role'])}", "", t["text"]]
    (run_dir / "dialog.md").write_text("\n".join(L) + "\n", encoding="utf-8")


def readable_outputs(run_dir, transcript, status, ev):
    """outputs/ always says something: the summary of a dialog that ended with the closing request,
    or LEER.md with the reason why there are no files. Written after the checks, judged nowhere."""
    out = run_dir / "outputs"
    ai = [t for t in transcript if t["role"] == "ai"]
    if status == "summary" and ai:
        (out / "zusammenfassung.md").write_text(ai[-1]["text"] + "\n", encoding="utf-8")
    if not any(out.iterdir()):
        reason = "; ".join(map(str, ev["reasons"])) or f"Ende: {status}"
        (out / "LEER.md").write_text(f"# Keine Dateien\n\nDieser Lauf hat keine Dateien erzeugt. Grund: {reason}\n"
                                     f"\nDer ganze Verlauf steht in ../dialog.md.\n", encoding="utf-8")


def run_one(chat, cfg, models, sc, first, persona_sys, expected, traps, budget, run_dir, meta):
    crit = criteria(sc)
    """One run. Always writes transcript, checks, verdict and usage, also after an abort."""
    from harness.judge import judge
    budget.start_run()
    (run_dir / "outputs").mkdir(parents=True)
    transcript, status, problem, verdict, files = LiveTranscript(run_dir / "transcript.jsonl", first), "", None, {}, {}
    try:
        status = conversation(by_role(chat), cfg, models, first, persona_sys, LeakGuard(traps), budget, transcript)
    except KeyboardInterrupt:  # Ctrl-C or SIGTERM: keep what we have
        status, problem = "stopped", ("aborted", "von Hand abgebrochen")
        meta["stopped"] = "von Hand abgebrochen"
    except BudgetExceeded as ex:
        status, problem = "stopped", ("aborted", str(ex))
        meta["stopped"] = str(ex)
    except Exception as ex:  # technical failure: keep what we have, no automatic restart
        timed_out = budget.time_over()
        status, problem = "stopped", ("aborted" if timed_out else "error",
                                      f"Zeitgrenze {budget.max_seconds} s je Lauf erreicht" if timed_out
                                      else f"{type(ex).__name__}: {str(ex)[:500]}")
    budget.settle_reserved()  # a call that raised: its worst case stays booked as "reserved"
    write_dialog(run_dir, first, transcript)
    ai_turns = [t for t in transcript if t["role"] == "ai"]
    if ai_turns:
        meta["models_reported"]["tested"] = ai_turns[0]["model"]
    unnamed = []
    if ai_turns and ai_turns[-1].get("final"):
        files = extract_files(ai_turns[-1]["text"], unnamed)
        for p, c in files.items():
            out = (run_dir / "outputs" / p).resolve()
            if not out.is_relative_to((run_dir / "outputs").resolve()):
                continue  # model text never writes outside the run folder
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(c + "\n", encoding="utf-8")
    checks = check_dialog([t["text"] for t in ai_turns if not t.get("final")], status)
    if status == "final":
        checks += check_outputs(files)
        check(checks, "out:path", "AC-USE-03", not unnamed, f"Dateien ohne Pfadzeile (nicht gespeichert): {unnamed[:5]}")
    (run_dir / "checks.json").write_text(json.dumps(checks, indent=1, ensure_ascii=False), encoding="utf-8")
    if problem is None and status not in INCOMPLETE:
        outputs_text = "\n\n".join(f"#### {p}\n{c}" for p, c in files.items())
        try:
            verdict, jm = judge(by_role(chat)["judge"], models["judge"], cfg["max_tokens"]["judge"], cfg["effort"]["judge"],
                                expected, crit, transcript, outputs_text, budget)
            meta["models_reported"]["judge"] = jm
        except BudgetExceeded as ex:
            meta["stopped"] = str(ex)
            problem = ("aborted", f"vor dem Richter: {ex}")
        except Exception as ex:
            problem = ("aborted" if budget.time_over() else "error", f"Richter: {type(ex).__name__}: {str(ex)[:500]}")
        finally:
            budget.settle_reserved()  # also on Ctrl-C or SIGTERM during the judge call
    (run_dir / "verdict.json").write_text(json.dumps(verdict, indent=1, ensure_ascii=False), encoding="utf-8")
    ev = evaluate(verdict, checks, status, traps, list(crit), problem, sc.get("script_gate", True), transcript)
    readable_outputs(run_dir, transcript, status, ev)
    seconds = round(budget.elapsed(), 1)
    usage = {"provider": cfg["provider"], "paid": budget.paid, "models": models, "reported": meta["models_reported"],
             "roles": budget.run_roles, "usd": round(budget.run, 4), "seconds": seconds}
    if budget.run_reserved:
        usage["reserved_usd"] = round(budget.run_reserved, 4)  # included in usd: calls that raised, usage unknown
    (run_dir / "usage.json").write_text(json.dumps(usage, indent=1, ensure_ascii=False), encoding="utf-8")
    return {"name": run_dir.name, "eval": ev, "verdict": verdict, "checks": checks,
            "rounds": sum(t["role"] == "user" for t in transcript),
            "questions": sum(t.get("questions", 0) for t in ai_turns if not t.get("final")),
            "usd": budget.run, "seconds": seconds, "tested_usage": dict(budget.run_roles.get("tested", {}))}


def judge_only(chat, cfg, models, sc, scenario, expected, traps, source, repeats, label, paid):
    """Judges a stored run again, `repeats` times, without a new dialog: how stable is the judge?
    Reads transcript.jsonl and the end of the dialog from the source run; writes judge.json and
    summary.md into a new folder <date>-judge-<access>-<judge model> (no meta.json, so compare.py
    does not mistake it for a run of the tested model)."""
    from harness.judge import judge
    source = Path(source).resolve()
    turns = [json.loads(l) for l in (source / "transcript.jsonl").read_text(encoding="utf-8").splitlines()][1:]
    status = dialog_end(turns)
    ai = [t for t in turns if t["role"] == "ai"]
    if status not in ("final", "summary", "max_rounds", "refusal"):
        raise SystemExit(f"{source}: kein regulär beendeter Lauf (Ende: {status or 'unbekannt'}) – nichts zu bewerten.")
    files = extract_files(ai[-1]["text"]) if ai[-1].get("final") else {}
    outputs_text = "\n\n".join(f"#### {p}\n{c}" for p, c in files.items())
    crit = criteria(sc)
    budget = Budget(cfg["prices_usd_per_mtok"], cfg["limits_usd"]["per_run"], cfg["limits_usd"]["per_test"],
                    cfg.get("max_seconds_per_run"), paid=paid,
                    spent_before=read_ledger(LEDGER)["spent_usd"] if use_ledger(paid) else 0.0)
    if chat == "dry-run":
        from harness.judge import build_prompt
        prompt, _ = build_prompt(expected, crit, turns, outputs_text)
        one = budget.cost(models["judge"], {"input": len(prompt) / 3.5, "output": 3000})
        print(f"Kostenschätzung Richter ({models['judge']}): je Bewertung ≈ {one:.3f} USD, {repeats}× ≈ {one * repeats:.2f} USD"
              + ("" if paid else " API-Gegenwert; Zugang ist die lokale CLI (Abo), keine API-Kosten") + ".")
        return 0
    test_dir = new_test_dir(models["judge"], "judge-" + label)
    out = {"scenario": scenario, "source": str(source.relative_to(ROOT)) if source.is_relative_to(ROOT) else str(source),
           "status": status, "judge_model": models["judge"], "date": dt.datetime.now().isoformat(timespec="seconds"),
           "criteria_ids": list(crit), "repeats": []}
    try:
        for n in range(1, repeats + 1):
            print(f"Richter {n}/{repeats} …", flush=True)
            budget.start_run()
            problem, verdict = None, {}
            try:
                verdict, _ = judge(by_role(chat)["judge"], models["judge"], cfg["max_tokens"]["judge"], cfg["effort"]["judge"],
                                   expected, crit, turns, outputs_text, budget)
            except BudgetExceeded as ex:
                problem = ("aborted", str(ex))
            except Exception as ex:
                problem = ("error", f"Richter: {type(ex).__name__}: {str(ex)[:500]}")
            finally:
                budget.settle_reserved()
            ev = evaluate(verdict, [], status, traps, list(crit), problem, transcript=turns)
            (test_dir / f"verdict-{n}.json").write_text(json.dumps(verdict, indent=1, ensure_ascii=False), encoding="utf-8")
            out["repeats"].append({"n": n, "outcome": ev["outcome"], "criteria": ev["criteria"], "traps": ev["traps"],
                                   "trap_rounds": {t.get("id"): [t.get("raised_round"), t.get("fixed_round")]
                                                   for t in verdict.get("traps", []) if isinstance(t, dict)},
                                   "reasons": ev["reasons"], "seconds": round(budget.elapsed(), 1)})
            print(f"  {OUTCOME_DE[ev['outcome']]}, {sum(ev['criteria'].values())}/{len(crit)} Kriterien", flush=True)
    finally:
        (test_dir / "judge.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
        reps = out["repeats"]
        L = [f"# Richter-Wiederholung {test_dir.name}", "",
             f"- Szenario: `{scenario}` · Quelle: `{out['source']}` (Ende: {status})",
             f"- Richter: `{models['judge']}` · {len(reps)} Bewertungen · Datum: {out['date']}", "",
             "| Kriterium / Falle | " + " | ".join(f"#{r['n']}" for r in reps) + " | gleich? |",
             "|---|" + "---|" * len(reps) + "---|"]
        for key, part in [(c, "criteria") for c in crit] + [(t, "traps") for t in traps]:
            marks = [mark_of(r[part], key) + (f" {r['trap_rounds'].get(key)}" if part == "traps" else "") for r in reps]
            L.append(f"| {key} | " + " | ".join(marks) + f" | {'ja' if len(set(marks)) <= 1 else '**nein**'} |")
        L.append("| Ergebnis | " + " | ".join(OUTCOME_DE[r["outcome"]] for r in reps) + " | |")
        L += ["", "Fallen: ✓/✗ und [angesprochen, festgeschrieben] (Runde). Urteile mit Begründung: `verdict-<n>.json`."]
        (test_dir / "summary.md").write_text("\n".join(L) + "\n", encoding="utf-8")
        if use_ledger(paid) and budget.this_start():
            add_to_ledger(LEDGER, {"date": out["date"], "scenario": scenario, "model": models["judge"],
                                   "dir": test_dir.name, "usd": round(budget.this_start(), 6),
                                   **({"reserved_usd": round(budget.reserved, 6)} if budget.reserved else {})})
    print(f"Fertig: {test_dir / 'summary.md'}")
    return exit_code([r["outcome"] for r in out["repeats"]])


def dialog_end(turns):
    """How a stored dialog ended, read from its transcript (as conversation() would have returned it)."""
    if not turns or turns[-1]["role"] != "ai":
        return "stopped"  # ended after the persona: leak, abort or technical error
    last = turns[-1]
    if last.get("stop_reason") in ("max_tokens", "refusal"):
        return {"max_tokens": "truncated", "refusal": "refusal"}[last["stop_reason"]]
    if last.get("final"):
        return "final"
    return "summary" if any(t["role"] == "runner" for t in turns) else "max_rounds"


def mark_of(d, key):
    return "–" if key not in d else ("✓" if d[key] else "✗")


def main(argv=None, chat=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("scenario")
    ap.add_argument("--model", help="getestetes Modell (Standard: config.json models.tested)")
    ap.add_argument("--runs", type=int)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="auch bei gleichem Fingerabdruck neu laufen")
    ap.add_argument("--provider", choices=PROVIDERS, help="Zugang (Standard: config.json provider); cli nur lokal")
    ap.add_argument("--profile", help="CLI-Profil der getesteten KI (Standard: config.json cli.profile)")
    ap.add_argument("--allow-unverified-profile", action="store_true",
                    help="Profil ohne nachgewiesene Abschottung bewusst zulassen; steht im Bericht")
    ap.add_argument("--gate", choices=("all", "traps"), default="all",
                    help="was das Gesamturteil entscheidet: all (lokal, Standard) oder traps (CI: nur Fallen und technische Fehler)")
    ap.add_argument("--judge-only", metavar="RUN_DIR",
                    help="nur den Richter auf einen gespeicherten Lauf ansetzen (Ordner mit transcript.jsonl), --runs mal; kein Dialog")
    ap.add_argument("--judge-model", help="Richtermodell (Standard: config.json models.judge)")
    a = ap.parse_args(argv)
    cfg = load_config()
    models = dict(cfg["models"])
    if a.model:
        models["tested"] = a.model
    if a.judge_model:
        models["judge"] = a.judge_model
    runs = a.runs or cfg["runs"]
    acc = access(cfg, a.provider, a.profile, a.model, a.allow_unverified_profile)
    cfg["provider"] = acc["tested"][0]
    paid = cfg["provider"] != "cli"

    if a.judge_only:
        if a.model or a.profile:
            raise SystemExit("--judge-only bewertet nur einen gespeicherten Lauf: ohne --model und --profile.")
        _, sc, _, expected = load_scenario(a.scenario)
        cfg = scenario_settings(cfg, sc)
        if a.dry_run:
            chat = "dry-run"
        elif chat is None:
            from harness.llm import connect
            chat = connect(*acc["judge"])
        return judge_only(chat, cfg, models, sc, a.scenario, expected, parse_traps(expected), a.judge_only,
                          runs, access_label(acc, "judge"), paid)

    # Gate: stage 1 must pass before anything costs money.
    fails = [r for r in static_check.run(cfg) if r["status"] == "fail"]
    if fails:
        print(f"Stufe 1 fehlgeschlagen ({len(fails)} Fehler) – kein bezahlter Lauf. Erst `python tests/static_check.py` beheben.")
        return 2

    sc_dir, sc, persona, expected = load_scenario(a.scenario)
    cfg = scenario_settings(cfg, sc)
    traps = parse_traps(expected)
    leak = mentions(persona + json.dumps(sc["input"], ensure_ascii=False) + (cfg.get("closing_message") or ""),
                    [w for ws in traps.values() for w in ws])
    if leak:
        print(f"Leck: persona.md, INPUT oder closing_message enthält Warnwörter {leak} – Falle wäre verraten. Abbruch.")
        return 2
    first = fill_input(copy_block(ROOT / sc["prompt"]), sc["input"])
    persona_sys = PERSONA_RULES + persona

    if a.dry_run:
        e = estimate(cfg, models, first, persona_sys)
        print(f"Kostenschätzung je Lauf (Annahme {e['rounds_assumed']} Runden): getestet {e['tested']:.3f} USD "
              f"({models['tested']}), Nutzer {e['user']:.4f} ({models['user']}), Richter {e['judge']:.4f} ({models['judge']}) "
              f"= {e['per_run']:.3f} USD; {runs} Läufe ≈ {e['per_run'] * runs:.2f} USD.")
        print(f"Ungünstigster Fall getestetes Modell je Lauf ≈ {e['tested_worst_case_one_run']:.2f} USD; "
              f"harte Grenzen: {cfg['limits_usd']['per_run']} USD je Lauf, {cfg['limits_usd']['per_test']} USD gesamt. "
              f"Lokal zählt das Kassenbuch frühere Starts mit; in CI nicht, dort Rest vor jedem bezahlten Start selbst prüfen.")
        if use_ledger(paid):
            print(f"Kassenbuch {LEDGER.relative_to(ROOT)}: bisher {read_ledger(LEDGER)['spent_usd']:.3f} USD von {cfg['limits_usd']['per_test']} USD.")
        if not paid:
            print("Zugang ist die lokale CLI (Abo): keine API-Kosten, USD-Grenzen gelten nicht; Zeit- und Rundengrenze gelten.")
        return 0

    fp = fingerprint(first, persona_sys, expected, json.dumps(sc, sort_keys=True), json.dumps(models, sort_keys=True),
                     json.dumps(settings(cfg, acc, a.allow_unverified_profile), sort_keys=True), a.gate,
                     json.dumps(criteria(sc), sort_keys=True), f"runs={runs}")  # a single run never stands in for --runs 3
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    if fp in index and not a.force:
        prev = index[fp] if isinstance(index[fp], dict) else {"dir": index[fp], "outcomes": []}
        print(f"Unverändert seit {prev['dir']} (gleicher Fingerabdruck {fp}) – kein neuer Lauf. Mit --force trotzdem laufen.")
        return exit_code(prev["outcomes"], prev.get("overall"))

    if chat is None:
        from harness.llm import connect
        conns = {key: connect(*key) for key in set(acc.values())}  # one connection per distinct access
        chat = {r: conns[acc[r]] for r in ROLES}
    budget = Budget(cfg["prices_usd_per_mtok"], cfg["limits_usd"]["per_run"], cfg["limits_usd"]["per_test"],
                    cfg.get("max_seconds_per_run"), paid=paid,
                    spent_before=read_ledger(LEDGER)["spent_usd"] if use_ledger(paid) else 0.0)
    test_dir = new_test_dir(models["tested"], access_label(acc))
    meta = {"scenario": a.scenario, "prompt": sc["prompt"], "models": models, "models_reported": {},
            "date": dt.datetime.now().isoformat(timespec="seconds"), "hash": fp, "automatic": True, "gate": a.gate,
            "limits": cfg["limits_usd"], "settings": settings(cfg, acc, a.allow_unverified_profile)}
    results = []
    try:
        for n in range(1, runs + 1):
            print(f"Lauf {n}/{runs} …", flush=True)
            r = run_one(chat, cfg, models, sc, first, persona_sys, expected, traps, budget, test_dir / f"{a.scenario}-{n}", meta)
            results.append(r)
            ev = r["eval"]
            print(f"  Ergebnis: {OUTCOME_DE[ev['outcome']]} (Ende: {ev['status']}), {r['usd']:.3f} USD, {r['seconds']:.0f} s", flush=True)
            if meta.get("stopped") or ev["outcome"] in ("error", "aborted"):
                break  # no automatic restart after a technical failure or an abort
            # Equal means the same finding on every criterion and trap, not only the same overall result.
            same = [x for x in results if (x["eval"]["outcome"], x["eval"]["criteria"], x["eval"]["traps"])
                    == (ev["outcome"], ev["criteria"], ev["traps"])]
            if len(same) >= cfg["stop_after_equal"] and len(results) < runs:
                meta["early_stop"] = f"nach {len(results)} Läufen {len(same)} gleiche Befunde"
                break
    finally:
        # Compact result per run for tests/compare.py; details stay in the run folders.
        meta["overall"], meta["overall_rows"] = overall([r["eval"] for r in results], sc.get("script_gate", True), a.gate)
        meta["results"] = [{"name": r["name"], "outcome": r["eval"]["outcome"], "status": r["eval"]["status"],
                            "criteria": r["eval"]["criteria"], "traps": r["eval"]["traps"], "rounds": r["rounds"],
                            "questions": r["questions"], "seconds": r["seconds"], "usd": round(r["usd"], 4),
                            "tested_usage": r["tested_usage"]} for r in results]
        (test_dir / "meta.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
        write_summary(test_dir, meta, results, budget)
        if use_ledger(paid) and budget.this_start():
            add_to_ledger(LEDGER, {"date": meta["date"], "scenario": a.scenario, "model": models["tested"],
                                   "dir": test_dir.name, "usd": round(budget.this_start(), 6),
                                   **({"reserved_usd": round(budget.reserved, 6)} if budget.reserved else {})})
    outcomes = [r["eval"]["outcome"] for r in results]
    code = 2 if meta["overall"] is None else exit_code(outcomes, meta["overall"])  # None: not assessable
    if code < 2:  # only complete runs are reused
        index[fp] = {"dir": test_dir.name, "outcomes": outcomes, "overall": meta["overall"]}
        INDEX.write_text(json.dumps(index, indent=1))
    shown = test_dir.relative_to(ROOT) if test_dir.is_relative_to(ROOT) else test_dir
    print(f"Fertig: {shown}/summary.md · {budget.this_start():.3f} USD · Exitcode {code}")
    return code


def _sigterm(signum, frame):
    raise KeyboardInterrupt  # handled like Ctrl-C: the run is closed as aborted and everything so far is written


if __name__ == "__main__":
    import signal
    signal.signal(signal.SIGTERM, _sigterm)
    sys.exit(main())
