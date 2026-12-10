"""Hard cost and time limits. Checked BEFORE every call with the worst case, booked AFTER with real usage.

Worst case of one call: every input byte is one uncached token written to the cache, plus the
full max_tokens as output. A token is never shorter than one byte, so this is an upper bound,
not an estimate. If a call raises after guard() (e.g. the connection breaks after the provider
accepted the request), its real usage is unknown: settle_reserved() books that worst case as
"reserved", so it still counts against the limits and the local ledger. Unpaid access (local CLI with subscription) books tokens and time but has no
USD limit; its cost is shown as API equivalent where a price is known.
"""
import time


class BudgetExceeded(Exception):
    pass


class Budget:
    def __init__(self, prices, per_run, per_test, max_seconds=None, paid=True, spent_before=0.0):
        self.prices = prices
        self.per_run = per_run
        self.per_test = per_test
        self.max_seconds = max_seconds
        self.paid = paid
        self.spent_before = spent_before   # from the local ledger: earlier starts count against per_test
        self.total = spent_before
        self.run = 0.0
        self.by_role = {}
        self.run_roles = {}
        self.reserved = 0.0     # worst cases booked for calls that raised (usage unknown), this start
        self.run_reserved = 0.0  # the same, this run
        self.pending = 0.0      # worst case of the call guarded last and not yet booked
        self.started = time.monotonic()

    def this_start(self):
        return self.total - self.spent_before

    def start_run(self):
        self.run = 0.0
        self.run_reserved = 0.0
        self.run_roles = {}
        self.pending = 0.0
        self.started = time.monotonic()

    def elapsed(self):
        return time.monotonic() - self.started

    def remaining_seconds(self):
        return None if not self.max_seconds else max(self.max_seconds - self.elapsed(), 0)

    def time_over(self):
        return self.max_seconds is not None and self.elapsed() >= self.max_seconds

    def price(self, model):
        if model in self.prices:
            return self.prices[model]
        if not self.paid:
            return None
        raise KeyError(f"Kein Preis für {model} in tests/config.json – ohne Preis kein Lauf.")

    def cost(self, model, usage):
        p = self.price(model)
        if p is None:
            return 0.0
        return (usage.get("input", 0) * p["input"]
                + usage.get("cache_write", 0) * p["input"] * 1.25
                + usage.get("cache_read", 0) * p["cache_read"]
                + usage.get("output", 0) * p["output"]) / 1e6

    def guard(self, model, input_text, max_tokens):
        """Raise before a call that could break a limit. input_text: everything the call sends."""
        if self.time_over():
            raise BudgetExceeded(f"Zeitgrenze {self.max_seconds} s je Lauf erreicht")
        if not self.paid:
            return
        worst = self.cost(model, {"cache_write": len(input_text.encode("utf-8")), "output": max_tokens})
        if self.run + worst > self.per_run:
            raise BudgetExceeded(f"Lauf-Grenze {self.per_run} USD: bisher {self.run:.3f}, nächster Aufruf bis {worst:.3f}")
        if self.total + worst > self.per_test:
            raise BudgetExceeded(f"Gesamtgrenze {self.per_test} USD: bisher {self.total:.3f}, nächster Aufruf bis {worst:.3f}")
        self.pending = worst

    def book(self, role, model, usage):
        self.pending = 0.0
        c = self.cost(model, usage)
        self.run += c
        self.total += c
        for table in (self.by_role, self.run_roles):
            r = table.setdefault(role, {"model": model, "calls": 0, "input": 0, "output": 0,
                                        "cache_write": 0, "cache_read": 0, "reasoning": 0, "seconds": 0.0, "usd": 0.0})
            r["calls"] += 1
            for k in ("input", "output", "cache_write", "cache_read", "reasoning", "seconds"):
                r[k] += usage.get(k, 0)
            r["usd"] += c
        return c

    def settle_reserved(self):
        """After a call that raised: book its worst case from guard() as "reserved". Returns the amount (0 if none)."""
        c, self.pending = self.pending, 0.0
        self.run += c
        self.total += c
        self.reserved += c
        self.run_reserved += c
        return c


def read_ledger(path):
    import json
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {"spent_usd": 0.0, "starts": []}


def add_to_ledger(path, entry):
    import json
    led = read_ledger(path)
    led["spent_usd"] = round(led["spent_usd"] + entry["usd"], 6)
    led["starts"].append(entry)
    path.write_text(json.dumps(led, indent=1, ensure_ascii=False), encoding="utf-8")
    return led
