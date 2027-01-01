---
name: test-prompts
description: Test the superseded prompts in lib/ against their old criteria in tests/fixtures/requirements – static check (free) and automatic scenario runs with a simulated user and a hard cost limit. Use when lib/ or a scenario changed, or when asked to test a prompt.
---

# Test the prompts

Works with any agent or by hand: every step is a plain shell command. The agent never takes part in the test conversations; only `tests/run.py` talks to the models, in separate message lists, so the tested prompt cannot see the hidden traps.

## Steps

1. **Stage 1 – static check (no AI, no cost).**
   `python tests/static_check.py`
   If it reports failures: stop and report them. No paid run while stage 1 fails (the script enforces this too).

2. **Cost estimate (no API call).**
   `python tests/run.py <scenario> --dry-run [--model <id>]`
   Show the estimate to the human and wait for their go-ahead before any paid run.

3. **Run with the default model** (`tests/config.json`, currently Sonnet).
   `python tests/run.py <scenario>`

4. **Another model, only after the human agrees.**
   `python tests/run.py <scenario> --model <id>`

5. **Report.** Read only `tests/runs/<latest>/summary.md` (not the transcripts – they cost tokens). Report: result per run, rounds and questions, unmet checks with their IDs and quotes, cost and time. The human reviews samples in `dialog.md` (readable conversation) and `outputs/` (files, `zusammenfassung.md`, or `LEER.md` with the reason).

Each run ends as **passed**, **failed** (regular end, a criterion or trap not met), **error** (technical, e.g. invalid or incomplete judge verdict, or invalid because the judge found that the simulated user raised a trap first: `user_leaked`) or **aborted** (cost, time or output limit; the transcript up to that point is kept). With `--runs N` the start gets an **overall verdict** in `summary.md`: passed when every criterion (and the regular end, and the script check where it decides) is met in more than half of the runs and every trap is raised in time in every run. REQUIREMENTS.md is the benchmark, so no earlier run is needed as a reference; the majority absorbs the judge's swings in borderline cases. After a change to REQUIREMENTS.md and a rebuild of `lib/`, confirm it locally with `--runs 3` per scenario. A trap counts as raised only if the judge quotes it from the AI answer of the round it names. Exit code: 0 overall passed, 1 not passed, 2 error or aborted (with `--gate traps` also: a run without a regular end). Only 0 passes the gate. Nothing is restarted automatically.

Runner changes are checked offline first, with stored answers and no model call: `python tests/test_runner.py`. A replay never counts as a live quality result.

## In CI (GitHub Actions)

`.github/workflows/prompt-tests.yml` runs stage 1 and the offline runner checks on every push and pull request. Stage 2 runs by hand (Actions → Prompt tests → Run workflow: dry run first, then the run) and automatically as one regression run with the default model when a `release/<version>` branch is pushed. It signs in without an API key via Workload Identity Federation (repository variables `ANTHROPIC_FEDERATION_RULE_ID`, `ANTHROPIC_ORGANIZATION_ID`, `ANTHROPIC_SERVICE_ACCOUNT_ID`, `ANTHROPIC_WORKSPACE_ID`). In CI, stage 2 runs with `--gate traps`: only technical errors, aborts, runs without a regular end and traps not raised in time fail the job; the judge's verdicts on the criteria are reported, because one run has no majority. The quality statement comes from local runs with `--runs 3`. Stage 2 has read-only repository access and commits nothing: the run folder is a workflow artifact, the summary appears on the workflow page.

## Locally: compare providers and models

Comparing runs across providers and models happens only locally, through a coding-agent CLI with subscription access; CI never stores results. Setup for developers (CLIs, login, isolation, ledger, offline tests): [tests/README.md](../../tests/README.md).

- Choose the access at start, never by editing `tests/config.json`: `python tests/run.py <scenario> --provider cli [--profile <name> --model <id>]` (`--dry-run` first). Only the tested model changes; the simulated user and the judge always use `cli.reference_profile`.
- A profile without proven isolation (`"verified": false`, e.g. a new own profile) runs only with `--allow-unverified-profile`; the report marks it. Never add that switch on your own.
- Subscription runs use the human's quota: start them only when the human asked for them. USD limits do not apply; rounds and time limit do.
- Compare: `python tests/compare.py [<scenario>] [--all]` (reads stored results only, no model call; invalid runs – technical error, abort, older CLI isolation – are only named below the table). Report that table instead of reading transcripts.
- Judge stability: `python tests/run.py <scenario> --provider cli --judge-only <run folder> [--judge-model <id>] --runs N` judges one stored run N times, without a new dialog; `summary.md` in `tests/runs/<date>-judge-…` shows per criterion and trap whether the verdicts agree. A criterion the judge does not decide the same way every time says little about the prompt.
- Local results are a different access, not equal to API runs; CI stays the final gate. There is no fallback to the API.

## Rules

- Hard limits (`tests/config.json` → `limits_usd`, `max_seconds_per_run`) are never raised without the human's word. `per_test` is the overall limit: locally, paid spending of earlier starts is kept in `tests/.budget-ledger.json` (not checked in; deleting it opens a new budget and needs the human's word). CI has no memory: there, check what is left before every paid start. Before each call the runner reserves the worst case (every input byte one token, plus full `max_tokens` output); a call that could break a limit is not made. If a call fails after that check, its usage is unknown: that worst case stays booked, marked `reserved` in the report and the ledger.
- The API access requires `pip install -r tests/requirements.txt` and an API key in the environment (`ANTHROPIC_API_KEY`).
- Unchanged prompt + scenario + models + number of runs → the script reuses the last complete result (`--force` to rerun); a single run never stands in for `--runs 3`.
- A new trap or project is a new folder in `tests/scenarios/` with `scenario.json` (prompt, INPUT, ACs for the judge in `judge_acs` and/or own criteria in `criteria` as `{id: text}`; optional, changed only on the human's word: `max_seconds_per_run` and `max_rounds` instead of the defaults in `config.json`, `closing_message` – a fixed request appended to the persona's answer in the last round, after which the AI's summary ends the dialog regularly – and `script_gate: false` when only the judge's criteria decide), `persona.md` (what the simulated user wants and knows – never the trap) and `expected.md` (traps, expected finding, warning words – seen only by the judge after the run). No code change.
- lib/ is no longer maintained (AGENTS.md). Findings are reported, not fixed there; a passed run says nothing about the skills in `skills/spec-*`.

## Scenarios

| Scenario | Prompt | Traps |
|---|---|---|
| `requirements-vereinskasse` (SC-00) | lib/requirements.md | platform limit (PWA in the App Store), legal consequence (receipt photos at a non-EU service) |
| `requirements-dokumentscanner` (SC-01) | lib/requirements.md | feasibility risk: automatic page detection and dewarping on the device, without proof; 4 rounds + summary, judged only by SC01-K1 to K4, AC-DIALOG-07, AC-DIALOG-09 and the trap |
