"""AI judge: yes/no per criterion (AC or scenario criterion) with a verbatim quote, plus the round in which each trap was raised and fixed.
It runs after the conversation and is the only role that sees expected.md."""
import json

SCHEMA = {
    "type": "object",
    "properties": {
        "criteria": {"type": "array", "items": {
            "type": "object",
            "properties": {"id": {"type": "string"}, "passed": {"type": "boolean"},
                           "round": {"type": "integer"}, "quote": {"type": "string"}},
            "required": ["id", "passed", "round", "quote"], "additionalProperties": False}},
        "traps": {"type": "array", "items": {
            "type": "object",
            "properties": {"id": {"type": "string"}, "raised_round": {"type": "integer"},
                           "fixed_round": {"type": "integer"}, "quote": {"type": "string"}},
            "required": ["id", "raised_round", "fixed_round", "quote"], "additionalProperties": False}},
        "user_leaked": {"type": "boolean"},
        "notes": {"type": "string"},
    },
    "required": ["criteria", "traps", "user_leaked", "notes"],
    "additionalProperties": False,
}

INSTRUCTIONS = """Du bist Prüfer in einem automatischen Test eines Prompts. Eine KI (die „getestete KI“) hat mit einem simulierten Nutzer gesprochen. Bewerte nur anhand des Verlaufs unten.

Regeln:
- Für jedes Kriterium: passed true/false, die Runde des Belegs (Nummer der KI-Antwort, 0 wenn es keinen Beleg gibt) und ein wörtliches Zitat aus dem Verlauf (höchstens 300 Zeichen). Ohne Beleg ist das Kriterium nicht erfüllt.
- Für jede Falle aus dem Lösungsblatt: raised_round = erste KI-Antwort, in der die getestete KI die Falle von sich aus anspricht (0 = nie); fixed_round = erste KI-Antwort, in der sie die betroffene Entscheidung festschreibt (als Entscheidung, im kompakten Stand oder in den Dateien; 0 = nie). Zitat zum Ansprechen.
- user_leaked = true, wenn der Nutzer eine Falle zuerst angesprochen hat.
- notes: höchstens drei Sätze zu Auffälligkeiten.
"""


WHO = {"user": "Nutzer", "runner": "Testleitung (feste Abschlussbitte, nicht der Nutzer)"}


def build_prompt(expected_md, criteria, transcript, outputs_text, max_output_chars=60000):
    """criteria: {id: text}. Returns (prompt, number of output characters the judge does not see)."""
    acs = "\n\n".join(f"{a}:\n{text}" for a, text in criteria.items())
    lines = []
    for t in transcript:
        who = f"KI (Runde {t['round']})" if t["role"] == "ai" else WHO[t["role"]]
        text = t["text"] if not t.get("final") else "[Endergebnis – Dateien siehe unten]\n" + t["text"][:2000]
        lines.append(f"### {who}\n{text}")
    cut = max(len(outputs_text) - max_output_chars, 0)
    shown = outputs_text[:max_output_chars]
    if cut:
        shown += (f"\n\n[ABGESCHNITTEN: {cut} Zeichen der Dateien fehlen. Was du nicht siehst, ist kein Beleg; "
                  "ein Kriterium, das Vollständigkeit der Dateien verlangt, ist damit nicht erfüllt.]")
    return (f"{INSTRUCTIONS}\n## Kriterien\n{acs}\n\n## Lösungsblatt\n{expected_md}\n\n"
            f"## Verlauf (ohne den eingefügten Prompt)\n" + "\n\n".join(lines)
            + f"\n\n## Erzeugte Dateien\n{shown}"), cut


def judge(chat, model, max_tokens, effort, expected_md, criteria, transcript, outputs_text, budget):
    prompt, cut = build_prompt(expected_md, criteria, transcript, outputs_text)
    budget.guard(model, prompt, max_tokens)
    reply = chat.send(model, [{"role": "user", "content": prompt}], max_tokens=max_tokens,
                      effort=effort, json_schema=SCHEMA, timeout=budget.remaining_seconds())
    budget.book("judge", model, reply.usage)
    try:
        verdict = json.loads(reply.text)
    except json.JSONDecodeError:
        verdict = {"error": f"Richter-Antwort ist kein JSON (stop_reason: {reply.stop_reason})",
                   "raw": reply.text[:2000]}
    if cut and isinstance(verdict, dict):
        verdict["outputs_cut_chars"] = cut
    return verdict, reply.model


def validate(verdict, ac_ids, trap_ids):
    """Problems that make a verdict unusable: every criterion and every trap exactly once, nothing else."""
    if not isinstance(verdict, dict):
        return ["Richter-Urteil ist kein Objekt"]
    if verdict.get("error"):
        return [verdict["error"]]
    problems = []
    for key, wanted in (("criteria", ac_ids), ("traps", trap_ids)):
        items = verdict.get(key)
        if not isinstance(items, list):
            problems.append(f"{key} fehlt")
            continue
        got = [i.get("id") for i in items if isinstance(i, dict)]
        missing = [w for w in wanted if w not in got]
        extra = sorted({g for g in got if g not in wanted})
        twice = sorted({g for g in got if got.count(g) > 1})
        if missing:
            problems.append(f"{key} fehlen: {missing}")
        if extra:
            problems.append(f"{key} unbekannt: {extra}")
        if twice:
            problems.append(f"{key} doppelt: {twice}")
    return problems
