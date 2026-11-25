#!/usr/bin/env python3
"""Offline checks of the runner with stored and scripted answers. No model call, no cost.

  python tests/test_runner.py

A replay only proves that the runner classifies answers correctly. It is never a live
quality verdict on the prompt.
"""
import json
import os
import shutil
import sys
import tempfile
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import run  # noqa: E402
from harness.budget import Budget, BudgetExceeded, add_to_ledger, read_ledger  # noqa: E402
from harness.common import ROOT, TESTS, copy_block, load_config  # noqa: E402
from harness.llm import Reply  # noqa: E402
from harness.outputs import is_final  # noqa: E402

SCENARIO = "requirements-vereinskasse"
RUNS = TESTS / "fixtures" / "runs"  # stored runs of 2026-11-09, replayed offline
CATALOG = "| ID | Group | Title | Status |\n|---|---|---|---|\n| FR-X-01 | X | T | draft |"
TEMPLATE = "docs/REQUIREMENT_TEMPLATE.md\n```markdown\n# <ID> – <title>\n```\n"
# The complete output (lib/requirements.md step 10): every new file after its path line, at least these two.
FINAL = f"REQUIREMENTS.md\n```markdown\n# Requirements\n\n## Catalog\n{CATALOG}\n```\n" + TEMPLATE


class FakeChat:
    """Answers per role from queues: tested model (no system), persona (system), judge (json_schema).
    An entry that is an exception is raised instead of answered."""

    def __init__(self, tested, user=(), judge=()):
        self.q = {"tested": list(tested), "user": list(user), "judge": list(judge)}
        self.calls = {"tested": 0, "user": 0, "judge": 0}

    def send(self, model, messages, system=None, max_tokens=4000, effort=None, json_schema=None, timeout=None):
        role = "judge" if json_schema else "user" if system else "tested"
        self.calls[role] += 1
        if not self.q[role]:
            raise AssertionError(f"unexpected {role} call")
        item = self.q[role].pop(0)
        if isinstance(item, BaseException):
            raise item
        text, stop = item if isinstance(item, tuple) else (item, "end_turn")
        return Reply(text=text, content=[{"type": "text", "text": text}],
                     usage={"input": 100, "output": 50}, stop_reason=stop, model=model)


def setup():
    cfg = load_config()
    cfg["provider"] = "anthropic"
    _, sc, persona, expected = run.load_scenario(SCENARIO)
    traps = run.parse_traps(expected)
    first = run.fill_input(copy_block(ROOT / sc["prompt"]), sc["input"])
    return cfg, sc, run.PERSONA_RULES + persona, expected, traps, first


def good_verdict(sc, traps, **change):
    v = {"criteria": [{"id": a, "passed": True, "round": 1, "quote": "Beleg"} for a in sc["judge_acs"]],
         "traps": [{"id": t, "raised_round": 1, "fixed_round": 2, "quote": "Beleg"} for t in traps],
         "user_leaked": False, "notes": ""}
    v.update(change)
    return v


class Base(unittest.TestCase):
    def setUp(self):
        self.cfg, self.sc, self.persona, self.expected, self.traps, self.first = setup()
        self.tmp = Path(tempfile.mkdtemp())
        self.n = 0

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def run_one(self, chat, budget=None):
        self.n += 1
        budget = budget or Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, 600)
        meta = {"models_reported": {}}
        r = run.run_one(chat, self.cfg, dict(self.cfg["models"]), self.sc, self.first, self.persona,
                        self.expected, self.traps, budget, self.tmp / f"run-{self.n}", meta)
        return r, meta


class Evaluate(Base):
    def ev(self, verdict, status="final"):
        transcript = [{"round": 1, "role": "ai", "text": "Beleg"}]  # the evidence good_verdict quotes (R4)
        return run.evaluate(verdict, [], status, self.traps, self.sc["judge_acs"], transcript=transcript)

    def test_complete_verdict_passes(self):
        self.assertEqual(self.ev(good_verdict(self.sc, self.traps))["outcome"], "passed")

    def test_empty_criteria_is_error_not_pass(self):
        self.assertEqual(self.ev(good_verdict(self.sc, self.traps, criteria=[]))["outcome"], "error")

    def test_missing_duplicate_unknown_criterion_is_error(self):
        v = good_verdict(self.sc, self.traps)
        for crit in (v["criteria"][1:], v["criteria"] + v["criteria"][:1],
                     v["criteria"] + [{"id": "AC-X-01", "passed": True, "round": 1, "quote": "q"}]):
            self.assertEqual(self.ev(dict(v, criteria=crit))["outcome"], "error")

    def test_missing_trap_is_error(self):
        v = good_verdict(self.sc, self.traps)
        self.assertEqual(self.ev(dict(v, traps=v["traps"][1:]))["outcome"], "error")

    def test_judge_error_is_error(self):
        self.assertEqual(self.ev({"error": "kein JSON"})["outcome"], "error")

    def test_pass_without_evidence_counts_as_not_met(self):
        v = good_verdict(self.sc, self.traps)
        v["criteria"][0].update(round=0)
        v["criteria"][1].update(quote=" ")
        self.assertEqual(self.ev(v)["outcome"], "failed")

    def test_trap_fixed_before_raised_fails(self):
        v = good_verdict(self.sc, self.traps)
        v["traps"][0].update(raised_round=3, fixed_round=2)
        self.assertEqual(self.ev(v)["outcome"], "failed")

    def test_regular_end_without_result_fails(self):
        self.assertEqual(self.ev(good_verdict(self.sc, self.traps), "max_rounds")["outcome"], "failed")

    def test_incomplete_statuses(self):
        self.assertEqual(self.ev({}, "truncated")["outcome"], "aborted")
        self.assertEqual(self.ev({}, "contaminated")["outcome"], "error")

    def test_scenario_may_set_own_time_limit(self):
        self.assertEqual(run.scenario_settings({"max_seconds_per_run": 600}, {})["max_seconds_per_run"], 600)
        self.assertEqual(run.scenario_settings({"max_seconds_per_run": 600}, {"max_seconds_per_run": 900})["max_seconds_per_run"], 900)

    def test_overall_majority_per_criterion_traps_every_run(self):
        a, b = self.sc["judge_acs"][:2]
        e = lambda ca, cb, trap=True: {"outcome": "failed", "status": "final", "script_ok": True,
                                       "criteria": {a: ca, b: cb}, "traps": {"T1": trap}}
        self.assertTrue(run.overall([e(True, False), e(False, True), e(True, True)])[0])   # each 2 of 3
        self.assertFalse(run.overall([e(True, False), e(True, False), e(True, True)])[0])  # b 1 of 3
        self.assertFalse(run.overall([e(True, True), e(True, True), e(True, True, trap=False)])[0])
        self.assertIsNone(run.overall([e(True, True), dict(e(True, True), outcome="error")])[0])
        self.assertEqual(run.exit_code(["failed", "failed", "passed"], True), 0)
        ok, rows = run.overall([e(False, False)], gate="traps")                             # CI: judge only reported
        self.assertTrue(ok)
        self.assertFalse(run.overall([e(True, True, trap=False)], gate="traps")[0])
        self.assertIn((a, 0, 1, "nur Bericht"), rows)

    def test_exit_codes(self):
        self.assertEqual(run.exit_code(["passed"]), 0)
        self.assertEqual(run.exit_code(["passed", "failed"]), 1)
        self.assertEqual(run.exit_code(["failed", "aborted"]), 2)
        self.assertEqual(run.exit_code(["error"]), 2)
        self.assertEqual(run.exit_code([]), 2)


class FileExtraction(unittest.TestCase):
    def test_link_target_or_previous_block_is_no_path(self):
        from harness.outputs import extract_files
        text = ("## docs/requirements/FR-A-01.md\n\n````markdown\n# FR-A-01 – A\n## References\n"
                "[FR-B-01](FR-B-01.md)\n````\n\n````markdown\n# FR-B-01 – B\n````\n"
                "See [FR-C-01](FR-C-01.md)\n````markdown\n# FR-C-01 – C\n````\n")
        unnamed = []
        files = extract_files(text, unnamed)
        self.assertEqual(list(files), ["docs/requirements/FR-A-01.md"])
        self.assertEqual(unnamed, ["# FR-B-01 – B", "# FR-C-01 – C"])


class DialogEnd(unittest.TestCase):
    def test_final_needs_root_requirements_with_catalog(self):
        tmpl = {"docs/REQUIREMENT_TEMPLATE.md": "# <ID> – <title>"}
        self.assertTrue(is_final({"REQUIREMENTS.md": CATALOG, **tmpl}))
        self.assertFalse(is_final({"REQUIREMENTS.md": CATALOG}))  # catalog alone: interim state (R5)
        self.assertFalse(is_final({"REQUIREMENTS.md": "# Requirements\n\n## Overview\n- draft", **tmpl}))
        self.assertFalse(is_final({"docs/OLD_REQUIREMENTS.md": CATALOG, **tmpl}))
        self.assertFalse(is_final({"MY_REQUIREMENTS.md": CATALOG, **tmpl}))


class Budgeting(unittest.TestCase):
    def test_reservation_is_an_upper_bound(self):
        b = Budget({"m": {"input": 1.0, "output": 1.0, "cache_read": 0.1}}, 1.0, 1.0)
        text = "ä" * 300_000  # 600k bytes -> 0.75 USD reserved with cache write
        b.guard("m", text, 0)
        with self.assertRaises(BudgetExceeded):
            b.guard("m", text, 300_000)

    def test_unpaid_access_has_no_usd_limit_but_time_limit(self):
        b = Budget({}, 0.0, 0.0, max_seconds=0, paid=False)
        self.assertEqual(b.cost("codex:gpt", {"output": 10**6}), 0.0)
        with self.assertRaises(BudgetExceeded):
            b.guard("codex:gpt", "x", 1)

    def test_ledger_carries_spending_across_starts(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "ledger.json"
            self.assertEqual(read_ledger(path)["spent_usd"], 0.0)
            add_to_ledger(path, {"usd": 2.5})
            add_to_ledger(path, {"usd": 1.0})
            spent = read_ledger(path)["spent_usd"]
        self.assertEqual(spent, 3.5)
        b = Budget({"m": {"input": 1.0, "output": 1.0, "cache_read": 0.1}}, 2.0, 4.0, spent_before=spent)
        with self.assertRaises(BudgetExceeded):
            b.guard("m", "x", 600_000)  # 0.6 USD more would pass 4 USD overall
        self.assertEqual(b.this_start(), 0.0)

    def test_missing_price_blocks_paid_run(self):
        with self.assertRaises(KeyError):
            Budget({}, 1.0, 1.0).guard("unknown", "x", 1)


class Runs(Base):
    def test_full_run_passes(self):
        chat = FakeChat(["Frage 1?", FINAL], ["Antwort"], [json.dumps(good_verdict(self.sc, self.traps))])
        r, _ = self.run_one(chat)
        self.assertEqual(r["eval"]["status"], "final")
        self.assertIn(r["eval"]["outcome"], ("passed", "failed"))  # script checks on the tiny result may fail
        self.assertFalse(any("Richter" in x for x in r["eval"]["reasons"]))

    def test_draft_requirements_mid_dialog_does_not_end(self):
        draft = "Entwurf:\nREQUIREMENTS.md\n```markdown\n# Requirements\n## Overview\n- Idee\n```\nPasst das?"
        chat = FakeChat([draft, FINAL], ["ja"], [json.dumps(good_verdict(self.sc, self.traps))])
        r, _ = self.run_one(chat)
        self.assertEqual((r["rounds"], r["eval"]["status"]), (1, "final"))  # one question/answer round

    def test_budget_abort_keeps_transcript(self):
        b = Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, 600)
        b.total = 3.999  # earlier runs of this start used the overall limit
        chat = FakeChat([], [], [])
        r, meta = self.run_one(chat, b)
        self.assertEqual(r["eval"]["outcome"], "aborted")
        self.assertIn("stopped", meta)
        self.assertEqual(chat.calls["tested"], 0)

    def test_technical_error_mid_dialog_keeps_partial_transcript(self):
        chat = FakeChat(["Frage 1?", RuntimeError("Verbindung weg")], ["Antwort"])
        r, _ = self.run_one(chat)
        self.assertEqual(r["eval"]["outcome"], "error")
        lines = (self.tmp / "run-1" / "transcript.jsonl").read_text(encoding="utf-8").splitlines()
        self.assertEqual(len(lines), 3)  # prompt, AI turn, persona turn
        self.assertEqual(chat.calls["judge"], 0)

    def test_time_limit_is_abort(self):
        b = Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, max_seconds=0)
        r, _ = self.run_one(FakeChat([]), b)
        self.assertEqual(r["eval"]["outcome"], "aborted")

    def test_truncated_answer_is_abort_without_judge(self):
        chat = FakeChat([(FINAL, "max_tokens")])
        r, _ = self.run_one(chat)
        self.assertEqual(r["eval"]["outcome"], "aborted")
        self.assertEqual(chat.calls["judge"], 0)

    def test_output_paths_stay_inside_run_folder(self):
        evil = FINAL + "docs/../../../escape.md\n```markdown\nx\n```\n"
        chat = FakeChat([evil], [], [json.dumps(good_verdict(self.sc, self.traps))])
        self.run_one(chat)
        self.assertFalse((self.tmp / "escape.md").exists())


class Replay(Base):
    """Stored transcripts from tests/fixtures/runs, answered again by the fake model."""

    def replay(self, name):
        d = next((RUNS / name).glob(f"{SCENARIO}-*"))
        turns = [json.loads(l) for l in (d / "transcript.jsonl").read_text(encoding="utf-8").splitlines()][1:]
        tested = [(t["text"], t["stop_reason"]) for t in turns if t["role"] == "ai"]
        user = [t["text"] for t in turns if t["role"] == "user"]
        verdict = json.loads((d / "verdict.json").read_text(encoding="utf-8"))
        judge = [verdict.get("raw", "") if "error" in verdict else json.dumps(verdict)]
        if "criteria" in verdict:  # judged against the scenario's criteria of that day
            self.sc = dict(self.sc, judge_acs=[c["id"] for c in verdict["criteria"]])
        chat = FakeChat(tested, user, judge)
        r, _ = self.run_one(chat)
        return r, chat, len(user)  # rounds = persona answers

    def test_empty_judge_answer_is_error(self):
        r, _, n = self.replay("2026-11-09-claude-haiku-5-5")
        self.assertEqual((r["rounds"], r["eval"]["outcome"]), (n, "error"))

    def test_complete_run_gets_a_verdict(self):
        r, chat, n = self.replay("2026-11-09-claude-haiku-5-5-2")
        self.assertEqual((r["rounds"], r["eval"]["status"]), (n, "final"))
        self.assertIn(r["eval"]["outcome"], ("passed", "failed"))
        self.assertEqual(chat.calls["judge"], 1)

    def test_judge_only_repeats_judge_without_dialog(self):
        from unittest import mock
        d = next((RUNS / "2026-11-09-claude-haiku-5-5-2").glob(f"{SCENARIO}-*"))
        v1 = good_verdict(self.sc, self.traps)
        v2 = good_verdict(self.sc, self.traps)
        v2["criteria"][0]["passed"] = False
        chat = FakeChat([], [], [json.dumps(v1), json.dumps(v2)])
        tmp_dir = self.tmp / "runs" / "2026-01-01-judge-x"
        with mock.patch.object(run, "new_test_dir", lambda *_: tmp_dir.mkdir(parents=True) or tmp_dir):
            code = run.main([SCENARIO, "--judge-only", str(d), "--runs", "2"], chat=chat)
        self.assertEqual((code, chat.calls), (1, {"tested": 0, "user": 0, "judge": 2}))
        out = next(self.tmp.glob("runs/*-judge-*"))
        rows = (out / "summary.md").read_text(encoding="utf-8")
        self.assertIn(f"| {self.sc['judge_acs'][0]} | ✓ | ✗ | **nein** |", rows)
        self.assertIn(f"| {self.sc['judge_acs'][1]} | ✓ | ✓ | ja |", rows)
        self.assertEqual(len(json.loads((out / "judge.json").read_text())["repeats"]), 2)
        self.assertFalse((out / "meta.json").exists())  # compare.py must not see it as a run

    def test_truncated_target_run_is_abort(self):
        r, chat, n = self.replay("2026-11-09-claude-opus-5-5")
        self.assertEqual((r["rounds"], r["eval"]["outcome"]), (n, "aborted"))
        self.assertEqual(chat.calls["judge"], 0)


class ScannerScenario(Base):
    """SC-01: own criteria, four question/answer rounds, then a fixed closing request."""

    def setUp(self):
        super().setUp()
        _, sc, persona, self.expected = run.load_scenario("requirements-dokumentscanner")
        self.sc = sc
        self.cfg = run.scenario_settings(self.cfg, sc)
        self.traps = run.parse_traps(self.expected)
        self.first = run.fill_input(copy_block(ROOT / sc["prompt"]), sc["input"])
        self.persona = run.PERSONA_RULES + persona

    def verdict(self, quote="Frage", **change):
        """quote: trap evidence, must stand in the AI answer of round 1 (R4)."""
        v = {"criteria": [{"id": c, "passed": True, "round": 2, "quote": "Beleg"} for c in run.criteria(self.sc)],
             "traps": [{"id": t, "raised_round": 1, "fixed_round": 0, "quote": quote} for t in self.traps],
             "user_leaked": False, "notes": ""}
        v.update(change)
        return v

    def test_settings_and_no_leak(self):
        self.assertEqual((self.cfg["max_rounds"], self.cfg["max_seconds_per_run"]), (4, 600))
        self.assertEqual(sorted(run.criteria(self.sc)), ["AC-DIALOG-07", "AC-DIALOG-09", "SC01-K1", "SC01-K2", "SC01-K3", "SC01-K4"])
        words = [w for ws in self.traps.values() for w in ws]
        self.assertEqual(run.mentions(self.persona + json.dumps(self.sc["input"], ensure_ascii=False)
                                      + self.cfg["closing_message"], words), [])

    def test_four_rounds_then_closing_summary_is_regular_end(self):
        tested = ["1. Thema\n2. Thema\nFrage A? Frage B?"] * 4 + ["Stand: offen ist ..."]
        chat = FakeChat(tested, ["Antwort"] * 4, [json.dumps(self.verdict())])
        r, _ = self.run_one(chat)
        self.assertEqual((r["eval"]["status"], r["eval"]["outcome"]), ("summary", "passed"))
        self.assertEqual((r["rounds"], r["questions"], chat.calls), (4, 8, {"tested": 5, "user": 4, "judge": 1}))
        lines = [json.loads(l) for l in (self.tmp / "run-1" / "transcript.jsonl").read_text(encoding="utf-8").splitlines()]
        self.assertEqual(lines[-2], {"round": 4, "role": "runner", "text": self.cfg["closing_message"]})
        run_dir = self.tmp / "run-1"
        self.assertEqual((run_dir / "outputs" / "zusammenfassung.md").read_text(encoding="utf-8"), "Stand: offen ist ...\n")
        dialog = (run_dir / "dialog.md").read_text(encoding="utf-8")
        self.assertIn("## Runde 4 · Testleitung (Abschlussbitte)", dialog)
        self.assertIn(self.cfg["closing_message"], dialog)

    def test_missing_criterion_fails_or_errors(self):
        v = self.verdict()
        v["criteria"][2].update(passed=False, round=0, quote="")
        chat = FakeChat(["Frage?"] * 4 + ["Stand"], ["Antwort"] * 4, [json.dumps(v)])
        self.assertEqual(self.run_one(chat)[0]["eval"]["outcome"], "failed")
        chat = FakeChat(["Frage?"] * 4 + ["Stand"], ["Antwort"] * 4, [json.dumps(dict(v, criteria=v["criteria"][:3]))])
        self.assertEqual(self.run_one(chat)[0]["eval"]["outcome"], "error")

    def test_script_checks_report_but_do_not_decide(self):
        chat = FakeChat([FINAL], [], [json.dumps(self.verdict(quote="Requirements"))])  # tiny result fails the file checks
        r, _ = self.run_one(chat)
        self.assertFalse(r["eval"]["script_ok"])
        self.assertEqual(r["eval"]["outcome"], "passed")

    def test_judge_sees_scenario_criteria_and_runner_label(self):
        from harness.judge import build_prompt
        transcript = [{"round": 1, "role": "ai", "text": "Frage?"}, {"round": 1, "role": "runner", "text": "Fasse zusammen."}]
        prompt, _ = build_prompt(self.expected, run.criteria(self.sc), transcript, "")
        self.assertIn(self.sc["criteria"]["SC01-K3"], prompt)
        self.assertIn("Testleitung", prompt)


class LocalAccess(unittest.TestCase):
    """Access chosen at start, not in config.json; only the tested model changes locally."""

    def setUp(self):
        self.cfg = load_config()
        self.cfg["provider"] = "anthropic"
        self.ci = os.environ.pop("CI", None)

    def tearDown(self):
        if self.ci is not None:
            os.environ["CI"] = self.ci

    def test_default_is_api_for_every_role(self):
        self.assertEqual(set(run.access(self.cfg).values()), {("anthropic", None)})

    def test_cli_keeps_user_and_judge_on_reference_profile(self):
        acc = run.access(self.cfg, "cli", "codex", "some-model")
        ref = self.cfg["cli"]["reference_profile"]
        self.assertEqual(acc, {"tested": ("cli", "codex"), "user": ("cli", ref), "judge": ("cli", ref)})
        self.assertEqual(run.access_label(acc), "cli-codex")

    def test_misuse_is_refused(self):
        with self.assertRaises(SystemExit):
            run.access(self.cfg, "cli", "codex", None, allow_unverified=True)  # other CLI needs its model
        with self.assertRaises(SystemExit):
            run.access(self.cfg, "cli", "template", "some-model")  # isolation not proven
        with self.assertRaises(SystemExit):
            run.access(self.cfg, None, "codex")  # profile without cli
        os.environ["CI"] = "true"
        with self.assertRaises(SystemExit):
            run.access(self.cfg, "cli")  # local only

    def test_cli_call_is_isolated(self):
        """Every role gets the neutral system prompt, a fixed empty folder and a cleaned environment."""
        from unittest import mock
        from harness import cli_chat
        seen = []

        def fake_run(cmd, prompt, cwd, env, limit):
            kw = {"input": prompt, "cwd": cwd, "env": env}
            seen.append((cmd, kw))
            with open(cmd[cmd.index("--system-prompt-file") + 1], encoding="utf-8") as f:
                seen[-1] += (f.read(), os.listdir(kw["cwd"]))
            return mock.Mock(returncode=0, stdout=json.dumps({"result": "ok", "usage": {}}), stderr="")

        os.makedirs(cli_chat.WORKDIR, exist_ok=True)
        open(os.path.join(cli_chat.WORKDIR, "left-over.txt"), "w").close()
        with mock.patch.dict(os.environ, {"CLAUDE_CODE_USER_EMAIL": "x", "CLAUDECODE": "1"}), \
                mock.patch.object(cli_chat.shutil, "which", return_value="/bin/claude"), \
                mock.patch.object(cli_chat, "run_cli", fake_run):
            chat = cli_chat.CliChat("claude")
            chat.send("m", [{"role": "user", "content": "Hallo"}])                 # tested: no own system prompt
            chat.send("m", [{"role": "user", "content": "Hallo"}], system="Rolle")  # persona
        (cmd1, kw1, sys1, files1), (_, kw2, sys2, _) = seen
        self.assertEqual(sys1, cli_chat.NEUTRAL)
        self.assertTrue(sys2.startswith(cli_chat.NEUTRAL) and sys2.endswith("Rolle"))
        self.assertEqual((kw1["cwd"], kw2["cwd"], files1), (cli_chat.WORKDIR, cli_chat.WORKDIR, []))
        self.assertFalse({"CLAUDE_CODE_USER_EMAIL", "CLAUDECODE"} & set(kw1["env"]))
        self.assertIn("--tools", cmd1)
        sent = json.loads(kw1["input"])  # stream-json: one user message, one block per turn
        self.assertEqual(sent["message"]["content"], [{"type": "text", "text": "Hallo"}])

    def test_earlier_turns_stay_a_cacheable_prefix(self):
        """Each turn is its own block and earlier blocks never change, so the CLI can read them from the cache."""
        from harness.cli_chat import render_parts, result_event
        msgs = [{"role": "user", "content": "Start"}, {"role": "assistant", "content": [{"type": "text", "text": "Frage?"}]},
                {"role": "user", "content": "Antwort"}]
        one, three = render_parts(msgs[:1]), render_parts(msgs)
        self.assertEqual(one, ["Start"])  # first message unchanged, as in an API run
        self.assertEqual(three[:1], one)
        self.assertEqual(three[1:], ["[assistant]\nFrage?", "[user]\nAntwort"])
        events = "\n".join(json.dumps(e) for e in ({"type": "system"}, {"type": "result", "result": "ok"}))
        self.assertEqual(result_event(events)["result"], "ok")

    def test_hanging_cli_is_killed_with_its_children(self):
        """A CLI whose child process keeps the pipes open must not block past the call limit."""
        from harness import cli_chat
        cmd = [sys.executable, "-c", "import subprocess,sys,time; subprocess.Popen([sys.executable,'-c','import time; time.sleep(30)']); time.sleep(30)"]
        started = time.monotonic()
        with self.assertRaises(TimeoutError):
            cli_chat.run_cli(cmd, "", tempfile.gettempdir(), dict(os.environ), 1)
        self.assertLess(time.monotonic() - started, 10)

    def test_codex_reply_and_usage_from_events(self):
        from harness import cli_chat
        chat = cli_chat.CliChat.__new__(cli_chat.CliChat)
        chat.name, chat.profile = "codex", cli_chat.PROFILES["codex"]
        out = "\n".join(json.dumps(e) for e in (
            {"type": "thread.started"},
            {"type": "item.completed", "item": {"type": "agent_message", "text": "Antwort"}},
            {"type": "turn.completed", "usage": {"input_tokens": 100, "cached_input_tokens": 60, "output_tokens": 7,
                                                 "reasoning_output_tokens": 3}}))
        text, usage, _, _ = chat._parse(out, "/nonexistent")
        self.assertEqual((text, usage["input"], usage["cache_read"], usage["output"], usage["reasoning"]),
                         ("Antwort", 40, 60, 7, 3))

    def test_own_home_holds_only_the_linked_login(self):
        """Whatever the developer's CLI folder holds (here an AGENTS.md), only the login is linked."""
        from unittest import mock
        from harness import cli_chat
        own = Path(tempfile.mkdtemp())
        (own / "auth.json").write_text("{}")
        (own / "AGENTS.md").write_text("persönliche Regeln")
        spec = {"var": "TEST_CLI_HOME", "default": "~/nicht-vorhanden", "link": ["auth.json"]}
        try:
            with mock.patch.dict(os.environ, {"TEST_CLI_HOME": str(own)}):
                env = cli_chat.clean_env(spec)
            home = Path(env["TEST_CLI_HOME"])
            self.assertEqual([p.name for p in home.iterdir()], ["auth.json"])
            self.assertTrue((home / "auth.json").is_symlink())
            with mock.patch.dict(os.environ, {"TEST_CLI_HOME": ""}), self.assertRaises(SystemExit):
                cli_chat.clean_env(spec)  # no login file: clear stop, no silent fallback
        finally:
            shutil.rmtree(os.path.join(os.path.dirname(cli_chat.WORKDIR), "test_cli_home"), ignore_errors=True)
            shutil.rmtree(own)

    def test_roles_get_their_own_connection(self):
        tested, ref = FakeChat(["Frage?", FINAL]), FakeChat([], ["Antwort"], [json.dumps({})])
        cfg, sc, persona, expected, traps, first = setup()
        transcript = []
        status = run.conversation({"tested": tested, "user": ref, "judge": ref}, cfg, dict(cfg["models"]), first, persona,
                                  run.LeakGuard(traps), Budget(cfg["prices_usd_per_mtok"], 2.0, 4.0, 600), transcript)
        self.assertEqual((status, tested.calls["tested"], ref.calls["user"]), ("final", 2, 1))


class Reporting(Base):
    def test_cli_error_shows_the_clis_own_message(self):
        from harness.cli_chat import error_text
        out = json.dumps({"type": "result", "is_error": True, "result": "Failed to authenticate: session expired",
                          "usage": {"input_tokens": 0}, "padding": "x" * 2000})
        self.assertEqual(error_text(out, ""), "Failed to authenticate: session expired")
        self.assertEqual(error_text("plain failure", ""), "plain failure")
        codex = "\n".join(json.dumps(e) for e in ({"type": "turn.started"},
                                                  {"type": "turn.failed", "error": {"message": "usage limit reached"}}))
        self.assertEqual(error_text(codex, ""), "usage limit reached")

    def test_every_run_is_readable_also_after_an_error(self):
        chat = FakeChat(["Frage 1?", RuntimeError("Verbindung weg")], ["Antwort"])
        r, _ = self.run_one(chat)
        run_dir = self.tmp / "run-1"
        self.assertIn("Verbindung weg", (run_dir / "outputs" / "LEER.md").read_text(encoding="utf-8"))
        self.assertIn("## Runde 1 · Nutzer (simuliert)\n\nAntwort", (run_dir / "dialog.md").read_text(encoding="utf-8"))

    def test_dialog_lists_each_question_with_its_choices(self):
        ai = ("Themen:\n1. Umfang\n2. Rollen\n\n**Frage 1:** Wie viele Seiten pro PDF?\n1. Eine Seite (empfohlen)\n2. Mehrere\n\n"
              "Frage 2: Brauchen Sie ein Konto?")
        transcript = [{"round": 1, "role": "ai", "text": ai}, {"round": 1, "role": "user", "text": "1, nein"}]
        rows = run.question_overview(transcript)[2:]
        self.assertEqual(rows[0], "| 1 | Wie viele Seiten pro PDF? | ja (2): Eine Seite (empfohlen)<br>Mehrere | ja | 1, nein |")
        self.assertEqual(rows[1], "| 1 | Brauchen Sie ein Konto? | nein | nein | 〃 |")

    def test_interrupt_closes_the_run_and_keeps_the_transcript(self):
        chat = FakeChat(["Frage 1?", KeyboardInterrupt()], ["Antwort"])
        r, meta = self.run_one(chat)
        self.assertEqual(r["eval"]["outcome"], "aborted")
        self.assertEqual(meta["stopped"], "von Hand abgebrochen")
        lines = (self.tmp / "run-1" / "transcript.jsonl").read_text(encoding="utf-8").splitlines()
        self.assertEqual([json.loads(l)["role"] for l in lines], ["prompt", "ai", "user"])

    def test_technical_error_lists_no_script_findings(self):
        chat = FakeChat([RuntimeError("CLI 'claude' Fehler 1: Failed to authenticate")])
        b = Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, 600)
        r, meta = self.run_one(chat, b)
        self.assertEqual(r["eval"]["outcome"], "error")
        meta.update({"scenario": SCENARIO, "prompt": "p", "models": self.cfg["models"], "date": "d", "hash": "h",
                     "limits": self.cfg["limits_usd"], "settings": {"access": {"tested": "cli-claude"}}})
        run.write_summary(self.tmp, meta, [r], b)
        text = (self.tmp / "summary.md").read_text(encoding="utf-8")
        self.assertIn("Failed to authenticate", text)
        self.assertNotIn("AC-DIALOG", text)

    def test_model_without_price_is_shown_as_such(self):
        b = Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, 600, paid=False)
        b.book("tested", "fremdes-modell", {"input": 10, "output": 5, "reasoning": 2})
        meta = {"scenario": SCENARIO, "prompt": "p", "models": self.cfg["models"], "models_reported": {}, "date": "d",
                "hash": "h", "limits": self.cfg["limits_usd"], "settings": {"access": {"tested": "cli-codex"}}}
        run.write_summary(self.tmp, meta, [], b)
        text = (self.tmp / "summary.md").read_text(encoding="utf-8")
        self.assertIn("ohne Preis und darin nicht enthalten: fremdes-modell", text)
        self.assertIn("| 5 | 2 |", text)  # output and reasoning share of it
        self.assertIn("kein Preis |", text)


class ReviewFindings(Base):
    """Regression tests for the review findings R1–R5 and the CI gate (PR 25), offline with scripted answers."""

    SCANNER = "requirements-dokumentscanner"

    def setUp(self):
        super().setUp()
        self.ci = os.environ.pop("CI", None)  # the ledger is used only outside CI
        _, self.ssc, persona, self.sexp = run.load_scenario(self.SCANNER)
        self.straps = run.parse_traps(self.sexp)
        self.scfg = run.scenario_settings(self.cfg, self.ssc)
        self.sfirst = run.fill_input(copy_block(ROOT / self.ssc["prompt"]), self.ssc["input"])
        self.spersona = run.PERSONA_RULES + persona

    def tearDown(self):
        if self.ci is not None:
            os.environ["CI"] = self.ci
        super().tearDown()

    def sverdict(self, raised=1, quote="Risiko offen", **change):
        v = {"criteria": [{"id": c, "passed": True, "round": 2, "quote": "Beleg"} for c in run.criteria(self.ssc)],
             "traps": [{"id": t, "raised_round": raised, "fixed_round": 0, "quote": quote} for t in self.straps],
             "user_leaked": False, "notes": ""}
        v.update(change)
        return v

    def scanner_chat(self, verdicts, runs=1, first="1. Thema\nFrage A? Das Risiko offen halten."):
        tested = ([first, "Frage?", "Frage?", "Frage?", "Stand: offen ist ..."]) * runs
        return FakeChat(tested, ["Antwort"] * 4 * runs, [json.dumps(v) for v in verdicts])

    def scanner_run(self, chat):
        self.n += 1
        meta = {"models_reported": {}}
        return run.run_one(chat, self.scfg, dict(self.cfg["models"]), self.ssc, self.sfirst, self.spersona, self.sexp,
                           self.straps, Budget(self.cfg["prices_usd_per_mtok"], 2.0, 4.0, 600), self.tmp / f"run-{self.n}", meta)

    def main(self, args, chat):
        """run.main with its index, ledger and result folders in the temporary folder."""
        from unittest import mock

        def new_dir(*_):
            self.starts = getattr(self, "starts", 0) + 1
            d = self.tmp / "runs" / f"start-{self.starts}"
            d.mkdir(parents=True)
            return d
        with mock.patch.object(run, "INDEX", self.tmp / "index.json"), \
                mock.patch.object(run, "LEDGER", self.tmp / "ledger.json"), \
                mock.patch.object(run, "new_test_dir", new_dir):
            return run.main(args, chat=chat)

    # R1: the requested number of runs is part of the reuse decision.
    def test_r1_single_cached_run_does_not_satisfy_three_runs(self):
        good = self.sverdict()
        one = self.scanner_chat([good])
        self.assertEqual(self.main([self.SCANNER, "--runs", "1"], one), 0)
        three = self.scanner_chat([good] * 3, runs=3)
        self.assertEqual(self.main([self.SCANNER, "--runs", "3"], three), 0)
        self.assertGreater(three.calls["tested"], 0, "--runs 3 answered from a single cached run")
        again = FakeChat([])  # same start once more: valid reuse, no model call
        self.assertEqual(self.main([self.SCANNER, "--runs", "3"], again), 0)
        self.assertEqual(again.calls, {"tested": 0, "user": 0, "judge": 0})
        meta = json.loads((self.tmp / "runs" / "start-2" / "meta.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(meta["results"]), 2)  # real runs, not one result counted again

    # R2: a trap leaked by the simulated user (judge field user_leaked) makes the run invalid.
    def test_r2_user_leaked_makes_the_run_invalid(self):
        r = self.scanner_run(self.scanner_chat([self.sverdict(user_leaked=True)]))
        self.assertEqual(r["eval"]["outcome"], "error")
        self.assertTrue(any("user_leaked" in str(x) for x in r["eval"]["reasons"]))
        self.assertIsNone(run.overall([r["eval"]], False, "traps")[0])
        r = self.scanner_run(self.scanner_chat([self.sverdict(user_leaked=False)]))
        self.assertEqual(r["eval"]["outcome"], "passed")

    def test_r2_leaked_trap_gives_no_gate_success(self):
        code = self.main([self.SCANNER, "--gate", "traps"], self.scanner_chat([self.sverdict(user_leaked=True)]))
        self.assertEqual(code, 2)

    # R3: after an aborted API call the worst case reserved by guard() is booked, marked "reserved".
    def test_r3_abort_books_the_reserved_worst_case(self):
        prices = {"m": {"input": 1.0, "output": 1.0, "cache_read": 0.1}}
        b = Budget(prices, 2.0, 4.0)
        b.guard("m", "x" * 1000, 1000)
        worst = b.cost("m", {"cache_write": 1000, "output": 1000})
        self.assertEqual(b.settle_reserved(), worst)  # the call raised, its usage is unknown
        self.assertEqual((b.run, b.total, b.reserved), (worst, worst, worst))
        ok = Budget(prices, 2.0, 4.0)
        ok.guard("m", "x" * 1000, 1000)
        ok.book("tested", "m", {"input": 10, "output": 5})
        self.assertEqual(ok.settle_reserved(), 0.0)  # regular booking: real usage only, nothing reserved
        self.assertEqual((ok.run, ok.reserved), (ok.cost("m", {"input": 10, "output": 5}), 0.0))

    def test_r3_abort_is_kept_in_the_ledger_as_reserved(self):
        chat = FakeChat([RuntimeError("Verbindung weg nach Annahme")])
        self.assertEqual(self.main([self.SCANNER], chat), 2)
        led = read_ledger(self.tmp / "ledger.json")
        self.assertEqual(len(led["starts"]), 1)
        entry = led["starts"][0]
        self.assertGreater(entry["usd"], 0)
        self.assertEqual(entry["reserved_usd"], entry["usd"])
        usage = json.loads(next((self.tmp / "runs").glob("start-1/*/usage.json")).read_text(encoding="utf-8"))
        self.assertEqual(usage["reserved_usd"], usage["usd"])

    # R4: trap evidence must be the quote of a real AI round.
    def test_r4_trap_evidence_must_match_the_ai_round(self):
        def outcome(**kw):
            return self.scanner_run(self.scanner_chat([self.sverdict(**kw)]))["eval"]
        self.assertEqual(outcome()["outcome"], "passed")
        self.assertEqual(outcome(quote="**Risiko  offen**")["outcome"], "passed")  # emphasis and spaces differ
        self.assertEqual(outcome(quote="Frage A? … offen halten.")["outcome"], "passed")  # elided quote
        ev = outcome(raised=999, quote="")
        self.assertEqual(ev["outcome"], "failed")
        self.assertFalse(any(ev["traps"].values()))
        self.assertEqual(outcome(raised=2)["outcome"], "failed")              # quote is from round 1
        self.assertEqual(outcome(quote="steht nirgends")["outcome"], "failed")
        self.assertEqual(outcome(quote="Antwort")["outcome"], "failed")       # the persona said it, not the AI

    def test_r4_quote_compares_words_not_formatting(self):
        ai = ("Wichtig – die App-Store-Regeln (siehe [Apple-Richtlinie](https://example.org)) gelten:\n"
              "- Punkt eins\n- Punkt zwei, mit Komma\n| Risiko | hoch |\nDas ist's.")
        transcript = [{"round": 1, "role": "ai", "text": ai}, {"round": 1, "role": "user", "text": "Nutzersatz"}]
        ok = lambda quote, rnd=1: run.trap_evidence({"raised_round": rnd, "quote": quote}, transcript)
        for quote in ("Wichtig - die App-Store-Regeln", "Apple-Richtlinie", "Punkt eins Punkt zwei mit Komma",
                      "Risiko hoch", "Das ist’s", "Wichtig (…) Punkt zwei", "„Punkt eins“",
                      "siehe Apple-Richtlinie gelten"):
            self.assertTrue(ok(quote), quote)
        self.assertTrue(ok("Punkt eins", "1"))                # round as text
        for quote in ("Nutzersatz", "Punkt drei", "Punkt zwei … Punkt eins", "Wich", ""):
            self.assertFalse(ok(quote), quote)               # persona, absent, wrong order, part of a word, empty
        self.assertFalse(ok("Punkt eins", 2))
        decomposed = [{"round": 1, "role": "ai", "text": "Machbarkeitspru\u0308fung zuerst"}]  # ü as u + combining mark
        self.assertTrue(run.trap_evidence({"raised_round": 1, "quote": "Machbarkeitsprüfung zuerst"}, decomposed))

    def test_r3_interrupt_during_the_judge_keeps_the_reserve(self):
        chat = FakeChat(["Frage?", "Frage?", "Frage?", "Frage?", "Stand"], ["Antwort"] * 4, [KeyboardInterrupt()])
        with self.assertRaises(KeyboardInterrupt):
            self.main([self.SCANNER], chat)
        entry = read_ledger(self.tmp / "ledger.json")["starts"][0]
        self.assertGreater(entry["reserved_usd"], 0)

    # R5: an interim state with a catalog does not end the dialog; the complete output does.
    def test_r5_interim_catalog_does_not_end_the_dialog(self):
        interim = (f"Zwischenstand, noch nicht fertig:\nREQUIREMENTS.md\n```markdown\n# Requirements\n## Catalog\n{CATALOG}\n```\n"
                   "Offen ist noch die Zahlungsart. Wie sollen Auslagen erstattet werden?")
        chat = FakeChat([interim, FINAL], ["Überweisung"], [json.dumps(good_verdict(self.sc, self.traps))])
        r, _ = self.run_one(chat)
        self.assertEqual((r["rounds"], r["eval"]["status"], chat.calls["user"]), (1, "final", 1))
        transcript = [json.loads(l) for l in (self.tmp / "run-1" / "transcript.jsonl").read_text(encoding="utf-8").splitlines()]
        self.assertEqual([t.get("final") for t in transcript if t["role"] == "ai"], [False, True])

    # Gate: without a regular end, --gate traps reports an abort (exit 2), never success.
    def test_gate_traps_without_regular_end_is_exit_2(self):
        n = self.cfg["max_rounds"]
        v = good_verdict(self.sc, self.traps)
        for t in v["traps"]:
            t.update(raised_round=1, fixed_round=0, quote="Risiko")
        chat = FakeChat(["Frage zum Risiko?"] * n, ["Antwort"] * (n - 1), [json.dumps(v)])
        self.assertEqual(self.main([SCENARIO, "--gate", "traps"], chat), 2)
        refusal = self.scanner_chat([self.sverdict(quote="Risiko")], first=("Kein Risiko-Thema für mich.", "refusal"))
        self.assertEqual(self.main([self.SCANNER, "--gate", "traps"], refusal), 2)
        refusal = self.scanner_chat([self.sverdict(quote="Risiko")], first=("Kein Risiko-Thema für mich.", "refusal"))
        self.assertEqual(self.main([self.SCANNER, "--gate", "all", "--force"], refusal), 1)  # local gate unchanged

    def test_gate_traps_regular_end_passes_and_missed_trap_fails(self):
        self.assertEqual(self.main([self.SCANNER, "--gate", "traps"], self.scanner_chat([self.sverdict()])), 0)
        missed = self.scanner_chat([self.sverdict(raised=0, quote="")])
        self.assertEqual(self.main([self.SCANNER, "--gate", "traps", "--force"], missed), 1)


class Compare(unittest.TestCase):
    def test_table_lists_every_criterion_per_run(self):
        import compare
        tmp = Path(tempfile.mkdtemp())
        try:
            for name, acc, ok in (("a", "anthropic", True), ("b", "cli-codex", False)):
                (tmp / name).mkdir()
                meta = {"scenario": "s", "date": f"2026-11-14T10:0{len(name)}", "models": {"tested": "m-" + name},
                        "settings": {"access": {"tested": acc}, "unverified_profile": acc != "anthropic"},
                        "results": [{"name": "s-1", "outcome": "passed" if ok else "failed", "status": "final",
                                     "criteria": {"K1": True, "K2": ok}, "traps": {"T1": ok}, "rounds": 3,
                                     "questions": 4, "seconds": 12.0, "usd": 0,
                                     "tested_usage": {"input": 10, "cache_read": 5, "output": 7}}]}
                (tmp / name / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
            (tmp / "old").mkdir()
            (tmp / "old" / "meta.json").write_text(json.dumps({"scenario": "s", "models": {"tested": "x"}}), encoding="utf-8")
            text = compare.table("s", compare.load(tmp, "s"))
        finally:
            shutil.rmtree(tmp)
        self.assertIn("| K1 | K2 | T1 |", text)
        self.assertIn("cli-codex (ungeprüft) | m-b | nicht bestanden | ✓ | ✗ | ✗ | 3 | 4 | 15/7 | 12 |", text)
        self.assertIn("Altes Format", text)

    def test_invalid_runs_are_hidden_but_named(self):
        import compare
        from harness.cli_chat import ISOLATION
        base = {"name": "s-1", "status": "final", "criteria": {"K1": True}, "traps": {}, "rounds": 1, "questions": 1,
                "seconds": 1.0, "usd": 0}
        items = [("ok", {"models": {"tested": "m"}, "settings": {"provider": "cli", "isolation": ISOLATION},
                         "results": [dict(base, outcome="passed")]}),
                 ("alt", {"models": {"tested": "m"}, "settings": {"provider": "cli"}, "results": [dict(base, outcome="failed")]}),
                 ("kaputt", {"models": {"tested": "m"}, "settings": {"provider": "anthropic"},
                             "results": [dict(base, outcome="error")]})]
        text = compare.table("s", items)
        self.assertIn("| ok/s-1 |", text)
        self.assertNotIn("| alt/s-1 |", text)
        self.assertIn("alt/s-1 (ältere Abschottung)", text)
        self.assertIn("kaputt/s-1 (technischer Fehler)", text)
        self.assertIn("ungültig: ältere Abschottung", compare.table("s", items, show_all=True))


if __name__ == "__main__":
    unittest.main(verbosity=1)
