#!/usr/bin/env python3
"""Compare your model's cells with the published results (site/assets/results.json), cell by cell.

Input: a cells file written by scripts/extraction/reduce_v122.py (or scripts/pipeline/replicate.py). For every project and
cell it prints our combined value (main reading: at least two of the three models), each of our models' values and yours,
and at the end how often yours agrees with ours where both give a value.

usage: compare_cells.py cells_mine.json [--results site/assets/results.json] [--rule maj] [--csv out.csv]
"""
import argparse
import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CELLS = ("F1", "F2", "F3", "F4", "F7", "F8", "F9", "F10")


def projects_of(data):
    """reduce_v122.py writes {"requests": [...], "projects": {...}}; an older cells file is the bare map of projects."""
    if isinstance(data, dict) and isinstance(data.get("projects"), dict) and "requests" in data:
        return data["projects"]
    return data


def compare(mine, results, rule):
    rows = []
    for p in results["projects"]:
        if p.get("masked") or p["id"] not in mine:
            continue
        yours = (mine[p["id"]] or {}).get("cells", {})
        for f in CELLS:
            c = p["cells"][f]
            rows.append({"project": p["id"], "cell": f, "ours": c.get(rule, ""),
                         **{"ours_" + k: v["v"] for k, v in c["models"].items()},
                         "yours": (yours.get(f) or {}).get("value") or ""})
    return rows


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("cells")
    ap.add_argument("--results", default=os.path.join(ROOT, "site", "assets", "results.json"))
    ap.add_argument("--rule", default="maj")
    ap.add_argument("--csv")
    a = ap.parse_args(argv)
    rows = compare(projects_of(json.load(open(a.cells, encoding="utf-8"))), json.load(open(a.results, encoding="utf-8")), a.rule)
    if not rows:
        raise SystemExit("no project of the results is in your cells file")
    both = [r for r in rows if r["ours"] and r["yours"]]
    same = sum(r["ours"] == r["yours"] for r in both)
    if a.csv:
        with open(a.csv, "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=list(rows[0]))
            w.writeheader(); w.writerows(rows)
    else:
        w = csv.DictWriter(sys.stdout, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)
    print(f"# {len(rows)} cells of {len({r['project'] for r in rows})} projects; both give a value in {len(both)}; "
          f"same value in {same}" + (f" ({100 * same / len(both):.0f} %)" if both else ""), file=sys.stderr)
    return rows


if __name__ == "__main__":
    main()
