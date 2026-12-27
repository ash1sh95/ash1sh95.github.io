"""Compare the kit's smoke test with a fixture-derived contract.

Run against an unmodified databricks-agent-kit checkout:
git clone https://github.com/ash1sh95/databricks-agent-kit.git kit
git -C kit checkout bb4863353dbf2572b3cc76aa5169ac043c3d562a
PYTHONPATH=kit/src:kit python research/replay.py

Python 3.10+, standard library plus the kit. No network calls during replay.
"""
import csv
import json
import re
from decimal import Decimal
from pathlib import Path
from subprocess import check_output

from agent_kit.evals import load_dataset, score_case
from examples.workspace_insight_agent import DATA, build_agent

ROOT = DATA.parents[1]
REVISION = "bb4863353dbf2572b3cc76aa5169ac043c3d562a"


def rows(name):
    with (DATA / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def evaluate():
    revision = check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD"], text=True).strip()
    if revision != REVISION:
        raise ValueError("Use the pinned kit revision: " + REVISION)
    cases = {c.id: c for c in load_dataset(ROOT / "evals/dataset.jsonl")}
    total = sum(Decimal(r["cost_usd"]) for r in rows("billing_usage.csv"))
    failed = sum(r["status"] in {"FAILED", "TIMEOUT"} for r in rows("job_runs.csv"))
    results = []
    for key, title, description, pattern, expected, replacement in [
        ("billing-total", "Incorrect total", "Change only the total by one dollar.",
         r"total spend (\$[\d,.]+)", f"${total:,.2f}", f"${total + 1:,.2f}"),
        ("failed-jobs-count", "Incorrect count", "Prefix the count with 1, preserving the original substring.",
         r"\b(\d+) failed or timed-out jobs", str(failed), "1" + str(failed)),
        ("unknown-question", "Unexpected tool", "Add a billing lookup to a weather question. Leave the answer untouched.",
         None, None, None),
    ]:
        case = cases[key]
        output = build_agent().run(case.question)
        original = output.answer
        tools = list(output.tools_used)
        if pattern:
            match = re.search(pattern, original)
            if not match or match[1] != expected:
                raise ValueError("Unexpected fixture output: " + key)
            changed = original[:match.start(1)] + replacement + original[match.end(1):]
            changed_tools = tools
        else:
            changed, changed_tools = original, tools + ["query_billing"]

        def grade(answer, calls):
            baseline = score_case(case, answer, calls)
            correct_route = calls == ([case.expected_tool] if case.expected_tool else [])
            exact = not pattern or re.findall(pattern, answer) == [expected]
            return dict(answer=answer, calls=calls, original=baseline.passed,
                        strict=baseline.passed and correct_route and exact)

        clean, injected = grade(original, tools), grade(changed, changed_tools)
        if not (clean["strict"] and injected["original"] and not injected["strict"]):
            raise ValueError("Comparison changed: " + key)
        results.append(dict(id=key, title=title, question=case.question, description=description,
                            expected=expected or "No tool call", clean=clean, injected=injected))
    return dict(revision=revision, cases=results)


if __name__ == "__main__":
    out = Path(__file__).resolve().parents[1] / "replay.json"
    out.write_text(json.dumps(evaluate(), indent=2) + "\n", encoding="utf-8")
