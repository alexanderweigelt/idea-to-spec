"""Local provider: runs each call through a coding-agent CLI with subscription access.

Local only, for comparing providers and models; CI uses the API and stays the quality gate.
A profile is the command line of one CLI. Built-in profiles are below; own ones go into
tests/config.json under cli.profiles (same keys). Only profiles marked "verified" (isolation
proven by a probe) run without --allow-unverified-profile.

Isolation per call: an empty working directory, tools off via CLI switches, no session
persistence, a cleaned environment (no variables of a surrounding agent session), reply used
as plain text only. Every role gets an explicit system prompt that starts with NEUTRAL, so no
CLI falls back to its default coding-agent prompt with tool conventions. The caller holds the
conversation; earlier turns are rendered into one prompt, so every call is stateless.

Known limit (Claude Code 2.1, subscription login): the CLI always adds an environment block
(working directory, platform, model, date) and an account note; only --bare removes more,
and --bare needs an API key. The working directory is therefore one fixed, empty path, so
this block is identical in every call (stable cache prefix, nothing to read there).
Local results are a different access than API runs and do not replace the CI gate.
"""
import json
import os
import shutil
import signal
import subprocess
import tempfile
import time

from .llm import Reply

# Raise when the isolation changes, so tests/compare.py can tell runs with an older isolation apart.
# 2 (2026-11-14): neutral system prompt for every role, fixed empty folder, cleaned environment, turns as blocks.
ISOLATION = 2

# Placed before every role's own system prompt: the real setting of an API run (no tools, no files).
# It does not mention the environment block on purpose: naming it made the persona talk about it.
NEUTRAL = ("You are a helpful assistant in a plain text conversation. You have no tools and no file access. "
           "The first user message comes unlabelled; later turns follow labelled [assistant] (your earlier replies) "
           "and [user]. Reply only with your next message as the assistant, without any label.")

# Fixed, empty working directory: the same path in every call keeps the CLI's environment block identical.
WORKDIR = os.path.join(tempfile.gettempdir(), "idea-to-spec-prompt-test", "work")

# Only these variables reach the CLI; everything else (e.g. a surrounding agent session) stays out.
ENV_KEEP = ("PATH", "HOME", "USER", "LOGNAME", "SHELL", "LANG", "LC_ALL", "TMPDIR", "TERM")

# "verified": isolation checked by a probe (tools refused, no file access outside the empty folder).
# "home": {"var": ENV_NAME, "default": folder, "link": [file names]} gives the CLI its own empty home folder
# that holds only links to the listed files (e.g. the login), so personal settings and instructions stay out.
# Placeholders in a command: {model} {system_file} {schema_file} {schema_json} {output_file} {workdir} {effort}.
# The prompt is passed on stdin. An argument containing a placeholder whose value is empty is
# dropped together with the switch right before it (e.g. "--model", "{model}").
PROFILES = {
    "claude": {
        # stream-json input: each turn is its own content block, so earlier turns are read from the cache.
        "command": ["claude", "-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
                    "--tools", "", "--strict-mcp-config", "--setting-sources", "",
                    "--disable-slash-commands", "--no-session-persistence",
                    "--model", "{model}", "--effort", "{effort}",
                    "--system-prompt-file", "{system_file}", "--json-schema", "{schema_json}"],
        "parse": "claude_json",
        "input": "claude_stream",
        "system": "flag",
        "verified": True,   # probe 2026-11-12: tool access refused, schema answer ok
    },
    "codex": {
        "command": ["codex", "exec", "--json", "--ephemeral", "--skip-git-repo-check", "--ignore-user-config", "--ignore-rules",
                    "--sandbox", "read-only", "--color", "never",
                    "-C", "{workdir}", "-m", "{model}",
                    "-c", "model_reasoning_effort={effort}", "-c", 'web_search="disabled"',
                    # Shell off, so the model cannot read files outside the empty folder; other tools off too.
                    "--disable", "shell_tool", "--disable", "unified_exec", "--disable", "apps", "--disable", "multi_agent",
                    "--disable", "plugins", "--disable", "memories", "--disable", "image_generation",
                    "--disable", "computer_use", "--disable", "browser_use", "--disable", "code_mode_host",
                    "--output-schema", "{schema_file}", "--output-last-message", "{output_file}", "-"],
        "parse": "codex_json",
        "system": "prepend",
        # Own CODEX_HOME with only the login, whatever else the developer's Codex folder holds
        # (global AGENTS.md, config, plugins): none of it reaches the test.
        "home": {"var": "CODEX_HOME", "default": "~/.codex", "link": ["auth.json"]},
        # Probe 2026-11-14 (codex-cli 0.169): no command run and no file read outside the folder, even on request;
        # no AGENTS.md. Still unverified: Codex keeps its own coding-agent prompt and describes agent tools
        # (exec, apply_patch, spawn_agent), so it is not a neutral text conversation like the API.
        "verified": False,
    },
}


def profile(name, cfg):
    """Built-in profile, changed or added by tests/config.json cli.profiles. cfg: the cli block."""
    p = dict(PROFILES.get(name, {}))
    p.update((cfg.get("profiles") or {}).get(name, {}))
    if not p.get("command"):
        raise SystemExit(f"CLI-Profil '{name}' unbekannt: in tests/config.json unter cli.profiles anlegen.")
    return p


def _text(content):
    if isinstance(content, str):
        return content
    return "".join(b.get("text", "") for b in content if b.get("type") == "text")


def render_parts(messages):
    """The caller's message list as text parts, one per turn. A CLI with block input gets each part
    as its own content block, so the parts of earlier calls stay a cacheable prefix: the first
    message unchanged (as in an API run), every later turn labelled; how to read the labels is in NEUTRAL."""
    return [_text(messages[0]["content"])] + [f"[{m['role']}]\n{_text(m['content'])}" for m in messages[1:]]


def render(messages):
    """One stateless prompt from the caller's message list."""
    return "\n".join(render_parts(messages))


def result_event(stdout):
    """Claude Code's final result object, from plain JSON or from stream-json event lines."""
    try:
        return json.loads(stdout)
    except ValueError:
        pass
    for line in reversed(stdout.splitlines()):
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if isinstance(e, dict) and e.get("type") == "result":
            return e
    return None


def _fill(command, values):
    out = []
    for arg in command:
        keys = [k for k in values if "{" + k + "}" in arg]
        if any(not values[k] for k in keys):
            if out and out[-1].startswith("-"):
                out.pop()  # drop the switch that belonged to the empty value
            continue
        for k in keys:
            arg = arg.replace("{" + k + "}", values[k])
        out.append(arg)
    return out


def error_text(stdout, stderr):
    """The CLI's own error message: the "result" field of a JSON reply, else the end of the output."""
    d = result_event(stdout)
    if isinstance(d, dict) and d.get("result"):
        return str(d["result"])[:800]
    for line in reversed(stdout.splitlines()):  # Codex event lines
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if isinstance(e, dict) and e.get("type") == "turn.failed":
            return str((e.get("error") or {}).get("message", ""))[:800]
    return (stderr or stdout)[-800:]


def empty_workdir():
    """The fixed working directory, emptied before every call (a CLI might have left something)."""
    if os.path.isdir(WORKDIR):
        shutil.rmtree(WORKDIR)
    os.makedirs(WORKDIR)
    return WORKDIR


def clean_env(home=None):
    """Only ENV_KEEP; with a profile "home", the CLI's own home folder holding links to the listed files.
    The files are taken from the developer's own home folder of that CLI: the variable if set, else the
    default. Nothing else of it is assumed (it may or may not hold instructions or settings)."""
    env = {k: v for k, v in os.environ.items() if k in ENV_KEEP}
    if home:
        source = os.path.expanduser(os.environ.get(home["var"]) or home["default"])
        path = os.path.join(os.path.dirname(WORKDIR), home["var"].lower())
        if os.path.isdir(path):
            shutil.rmtree(path)  # fresh every call, like the working directory
        os.makedirs(path)
        for name in home.get("link", []):
            src = os.path.join(source, name)
            if not os.path.isfile(src):
                raise SystemExit(f"{src} fehlt: Anmeldung der CLI als Datei nötig (siehe tests/README.md). "
                                 "Kein stiller Wechsel zur API.")
            os.symlink(src, os.path.join(path, name))
        env[home["var"]] = path
    return env


def run_cli(cmd, prompt, cwd, env, limit):
    """Run the CLI in its own process group and kill the whole group on timeout or interrupt:
    a CLI may start child processes that keep the pipes open, so killing only the CLI is not enough."""
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, cwd=cwd, env=env,
                         text=True, encoding="utf-8", start_new_session=True)
    try:
        out, err = p.communicate(prompt, timeout=limit)
    except BaseException as ex:  # timeout, Ctrl-C, SIGTERM via KeyboardInterrupt
        try:
            os.killpg(p.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        p.wait()
        if isinstance(ex, subprocess.TimeoutExpired):
            raise TimeoutError(f"CLI-Aufruf nach {limit:.0f} s abgebrochen") from None
        raise
    return subprocess.CompletedProcess(cmd, p.returncode, out, err)


class CliChat:
    def __init__(self, name):
        from .common import load_config
        cfg = load_config().get("cli") or {}
        self.profile = profile(name, cfg)
        if not shutil.which(self.profile["command"][0]):
            raise SystemExit(f"CLI '{self.profile['command'][0]}' nicht gefunden. Kein stiller Wechsel zur API.")
        self.name = name
        self.timeout = cfg.get("timeout_s", 600)

    def send(self, model, messages, system=None, max_tokens=4000, effort=None, json_schema=None, timeout=None):
        parts = render_parts(messages)
        system = NEUTRAL + (f"\n\n{system}" if system else "")
        if self.profile.get("system") != "flag":
            parts = [f"{system}\n\n---\n"] + parts
            system = None
        if self.profile.get("input") == "claude_stream":  # one user message, one content block per part
            prompt = json.dumps({"type": "user", "message": {"role": "user", "content": [
                {"type": "text", "text": p} for p in parts]}}, ensure_ascii=False) + "\n"
        else:
            prompt = "\n".join(parts)
        work = empty_workdir()
        with tempfile.TemporaryDirectory(prefix="prompt-test-") as tmp:  # helper files, outside the working directory
            files = {"system_file": system, "schema_file": json.dumps(json_schema) if json_schema else None}
            values = {"workdir": work, "output_file": os.path.join(tmp, "reply.txt"),
                      "model": model or "", "effort": effort or "",
                      "schema_json": files["schema_file"] or ""}
            for key, data in files.items():
                values[key] = ""
                if data:
                    values[key] = os.path.join(tmp, key + ".txt")
                    with open(values[key], "w", encoding="utf-8") as f:
                        f.write(data)
            cmd = _fill(self.profile["command"], values)
            started = time.monotonic()
            limit = min([t for t in (self.timeout, timeout) if t is not None] or [None])
            p = run_cli(cmd, prompt, work, clean_env(self.profile.get("home")), limit)
            seconds = round(time.monotonic() - started, 1)
            if p.returncode != 0:
                raise RuntimeError(f"CLI '{self.name}' Fehler {p.returncode}: {error_text(p.stdout, p.stderr)}")
            text, usage, reported, stop = self._parse(p.stdout, values["output_file"])
        usage["seconds"] = seconds
        return Reply(text=text, content=[{"type": "text", "text": text}], usage=usage,
                     stop_reason=stop, model=reported or f"{self.name}:{model}")

    def _parse(self, stdout, output_file):
        how = self.profile.get("parse", "text")
        if how == "claude_json":
            d = result_event(stdout)
            if d is None:
                raise RuntimeError(f"CLI '{self.name}': keine Ergebniszeile in der Ausgabe: {stdout[-400:]}")
            if d.get("is_error"):
                raise RuntimeError(f"CLI '{self.name}': {d.get('result', '')[:800]}")
            text = d.get("result", "")
            if d.get("structured_output") is not None:
                text = json.dumps(d["structured_output"], ensure_ascii=False)
            u = d.get("usage") or {}
            usage = {"input": u.get("input_tokens", 0), "output": u.get("output_tokens", 0),
                     "cache_write": u.get("cache_creation_input_tokens", 0),
                     "cache_read": u.get("cache_read_input_tokens", 0),
                     "reasoning": (u.get("output_tokens_details") or {}).get("thinking_tokens", 0)}  # part of output
            models = list((d.get("modelUsage") or {}).keys())
            return text, usage, ",".join(models), d.get("stop_reason") or d.get("subtype", "")
        if how == "codex_json":  # event lines; the last agent message is also in output_file
            text, usage = "", {}
            for line in stdout.splitlines():
                try:
                    e = json.loads(line)
                except ValueError:
                    continue
                if e.get("type") == "item.completed" and (e.get("item") or {}).get("type") == "agent_message":
                    text = e["item"].get("text", "")
                if e.get("type") == "turn.completed":
                    u = e.get("usage") or {}
                    cached = u.get("cached_input_tokens", 0)
                    # input_tokens includes the cached part; output_tokens includes reasoning (kept apart for the report).
                    usage = {"input": u.get("input_tokens", 0) - cached, "cache_read": cached,
                             "cache_write": u.get("cache_write_input_tokens", 0), "output": u.get("output_tokens", 0),
                             "reasoning": u.get("reasoning_output_tokens", 0), "reported": u}
            if os.path.exists(output_file):
                with open(output_file, encoding="utf-8") as f:
                    text = f.read().strip() or text
            return text, usage, "", ""
        if how == "output_file" and os.path.exists(output_file):
            with open(output_file, encoding="utf-8") as f:
                return f.read().strip(), {}, "", ""
        return stdout.strip(), {}, "", ""
