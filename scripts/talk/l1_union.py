#!/usr/bin/env python3
"""The units that go to talk stage L2: every unit that at least one model labelled R (relevant) in L1. Written 30 Nov 2026
after audit A7b; on the production archive it gives the 4,769 units of PROD_L2 exactly (the same set for all three models).

Reads the ATTEMPTS.jsonl of each model's L1 run (complete attempts only; one "unit_id<TAB>label" line per unit) and writes
the unit ids, one per line, sorted, for build_jobs.py --stage talk_L2 --units-file.

usage: python3 scripts/talk/l1_union.py --runs RUN_DIR [RUN_DIR ...] --out l1_relevant.txt
  RUN_DIR  a folder with ATTEMPTS.jsonl of one model's L1 run (in production runs/PROD_L1P_<model>)
"""
import argparse, json, os


def relevant(attempts):
    out = set()
    for line in open(attempts, encoding="utf-8"):
        x = json.loads(line)
        if not x.get("complete"): continue
        for row in (x.get("text") or "").splitlines():
            if "\t" in row:
                u, v = row.split("\t", 1)
                if v.strip() == "R": out.add(u.strip())
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--runs", nargs="+", required=True); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    units = set().union(*[relevant(os.path.join(r, "ATTEMPTS.jsonl")) for r in a.runs])
    with open(a.out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("".join(u + "\n" for u in sorted(units)))
    print(len(units), "units ->", a.out)


if __name__ == "__main__":
    main()
