"""Read the offline comparison log from stdin. Reject incomplete or mixed runs."""
from itertools import product
import json
from statistics import median
import sys


def summarise(stream):
    launcher = next(stream).strip()
    report = json.loads(next(stream))
    rows = [json.loads(line) for line in stream]
    engines = ["chromium", "webkit"]
    screens = [(390, 844), (1180, 820)]
    versions = ["full", "trio", "button", "local"]
    if launcher != "Launcher SHA-256 " + report["modules"]["local"]["sha256"]:
        raise ValueError("Launcher does not match the comparison")
    rounds, run = report.get("rounds"), report.get("run")
    if type(rounds) is not int or not 1 <= rounds <= 20:
        raise ValueError("Missing or invalid planned round count")
    if not isinstance(run, str) or not run or any(row.get("run") != run for row in rows):
        raise ValueError("Missing or mixed comparison run identifiers")
    actual = [(r["engine"], (r["width"], r["height"]), r["variant"], r["round"]) for r in rows]
    if sorted(actual) != sorted(product(engines, screens, versions, range(rounds))):
        raise ValueError("Duplicate or missing comparison samples")
    if any(row["away"]["bytes"] != report["modules"][row["variant"]]["served"] for row in rows):
        raise ValueError("Unexpected launcher transfer size")
    print(len(rows), "samples,", rounds, "rounds per configuration")
    print("All bytes on wire exclude page scaffolding and headers")
    for name, entry in report["sizes"].items():
        print(name, entry["raw"], "->", entry["zip"], "ZIP bytes")
    for version in versions:
        group = [r for r in rows if r["variant"] == version]
        mod = report["modules"][version]
        print(version, mod["sha256"])
        for step in ["away", "cachedAway", "cold", "warm"]:
            print(step, sorted({r[step]["bytes"] for r in group}), end=" ")
        for step in ["gallery", "visitor"]:
            print(step, sorted({r[step] for r in group}), end=" ")
        print()
    print("Medians in ms. First two columns are a dashboard without Taplin enabled.")
    print("engine variant size away repeat cold warm resume preview | heap KiB away cold")
    for engine, version, width in product(engines, versions, ["both", 390, 1180]):
        group = [r for r in rows if r["variant"] == version and r["engine"] == engine
                 and width in ("both", r["width"])]
        values = [median(r[key]["ready"] for r in group) for key in ("away", "cachedAway", "cold", "warm")]
        values.extend(median(r[key] for r in group) for key in ("resume", "preview"))
        heap = [median(r[k]["heap"] for r in group) for k in ("away", "cold")] if engine == "chromium" else []
        print(engine, version, width, *(f"{n:.1f}" for n in values), "|", *heap)


if __name__ == "__main__":
    summarise(sys.stdin)
