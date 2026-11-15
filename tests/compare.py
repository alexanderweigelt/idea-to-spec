#!/usr/bin/env python3
"""Compare stored local runs side by side. Reads tests/runs/*/meta.json only; no model call, no cost.

  python tests/compare.py [SCENARIO] [--all]

One table per scenario, one row per run: access, model, outcome, every criterion and trap
(✓ met, ✗ not met, – not judged), rounds, questions, tokens and seconds of the tested model.
Only valid runs are shown: a technical error or abort says nothing about the prompt, and a CLI
run with an older isolation (cli_chat.ISOLATION) may have seen environment or tool context.
They are listed by name below the table; --all shows them in the table, marked.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from harness.cli_chat import ISOLATION  # noqa: E402

RUNS = Path(__file__).resolve().parent / "runs"
OUTCOME_DE = {"passed": "bestanden", "failed": "nicht bestanden", "error": "technischer Fehler", "aborted": "abgebrochen"}


def load(runs_dir=RUNS, scenario=None):
    """[(test folder, meta)] sorted by date, optionally for one scenario."""
    out = []
    for f in sorted(runs_dir.glob("*/meta.json")):
        meta = json.loads(f.read_text(encoding="utf-8"))
        if scenario in (None, meta.get("scenario")):
            out.append((f.parent.name, meta))
    return sorted(out, key=lambda x: x[1].get("date", ""))


def mark(d, key):
    return "–" if key not in d else ("✓" if d[key] else "✗")


def invalid(meta, r):
    """Why a run says nothing about the prompt, or None."""
    if r["outcome"] in ("error", "aborted"):
        return OUTCOME_DE[r["outcome"]]
    st = meta.get("settings", {})
    if st.get("provider") == "cli" and st.get("isolation") != ISOLATION:
        return "ältere Abschottung"
    return None


def table(scenario, items, show_all=False):
    results = [(name, meta, r) for name, meta in items for r in meta.get("results", [])]
    hidden = [f"{name}/{r['name']} ({invalid(meta, r)})" for name, meta, r in results if invalid(meta, r)]
    if not show_all:
        results = [(name, meta, r) for name, meta, r in results if not invalid(meta, r)]
    old = [name for name, meta in items if "results" not in meta]
    crit = sorted({c for _, _, r in results for c in r["criteria"]})
    traps = sorted({t for _, _, r in results for t in r["traps"]})
    cols = ["Lauf", "Datum", "Zugang", "Modell", "Ergebnis", *crit, *traps, "Runden", "Fragen", "Tokens ein/aus", "Sekunden"]
    L = [f"## {scenario}", ""]
    if results:
        L += ["| " + " | ".join(cols) + " |", "|" + "---|" * len(cols)]
    for name, meta, r in results:
        acc = (meta.get("settings", {}).get("access") or {}).get("tested") or meta.get("settings", {}).get("provider", "?")
        if meta.get("settings", {}).get("unverified_profile"):
            acc += " (ungeprüft)"
        if invalid(meta, r):
            acc += f" – ungültig: {invalid(meta, r)}"
        model = (meta.get("models_reported") or {}).get("tested") or meta["models"]["tested"]
        u = r.get("tested_usage") or {}
        tok_in = u.get("input", 0) + u.get("cache_write", 0) + u.get("cache_read", 0)
        cells = [f"{name}/{r['name']}", meta.get("date", "")[:16], acc, model, OUTCOME_DE.get(r["outcome"], r["outcome"]),
                 *[mark(r["criteria"], c) for c in crit], *[mark(r["traps"], t) for t in traps],
                 r["rounds"], r["questions"], f"{tok_in}/{u.get('output', 0)}", f"{r['seconds']:.0f}"]
        L.append("| " + " | ".join(map(str, cells)) + " |")
    if hidden and not show_all:
        L += ["", "Ausgeblendet (mit --all zeigen): " + ", ".join(hidden)]
    if old:
        L += ["", "Altes Format (ohne gespeicherte Ergebnisse): " + ", ".join(old)]
    L += ["", "Tokens = getestete KI in diesem Lauf (Input inkl. Cache); ✓ erfüllt, ✗ nicht erfüllt, – nicht bewertet."]
    return "\n".join(L)


def main(argv=None, runs_dir=RUNS):
    args = sys.argv[1:] if argv is None else list(argv)
    show_all = "--all" in args
    args = [a for a in args if a != "--all"]
    items = load(runs_dir, args[0] if args else None)
    if not items:
        print("Keine Läufe gefunden.")
        return 1
    by_sc = {}
    for name, meta in items:
        by_sc.setdefault(meta.get("scenario", "?"), []).append((name, meta))
    print("\n\n".join(table(sc, its, show_all) for sc, its in by_sc.items()))
    return 0


if __name__ == "__main__":
    sys.exit(main())
