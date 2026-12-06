#!/usr/bin/env python3
"""Text-free replication inputs for the public release of the production run (run by the authors, who hold the units).

The research script scripts/exploratory_two_of_three.py reads the source text twice: to rebuild the extraction requests,
against which each model's answer is checked (quotes on the named page, coverage, envelope), and to decide which talk units
are eligible and candidates. This script does both once, with the units, and writes what the research script needs without
any source text:

  PROD_EX2_<model>.checked.jsonl  one row per extraction request: request_id, doc_key, owned_pages, state, the observations
                                  that passed the check (as the model wrote them, quotes included), problems, rejected claims,
                                  model (scripts/extraction/reduce_v122.requests_from_run)
  talk_units.csv                  doc_key, unit_id, eligible (0/1), candidate (0/1) of every unit of the evidence documents,
                                  in unit order, without text
  MANIFEST.json                   SHA-256 of these files, of the rebuilt REQUESTS.jsonl (equal to the freeze) and of the
                                  run archive's attempt files, and the commit of this repository

Then: python3 scripts/exploratory_two_of_three.py --runs RUNS_c --checked THIS_OUT --out OUTDIR
gives the same files as with --units. The observations hold the models' quotations, so --out lies outside the repository.

usage: python3 scripts/release/build_replication_inputs.py --runs RUNS_c --units UNITS_v13e --out OUTDIR
"""
import argparse, csv, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "scripts", "extraction"), os.path.join(ROOT, "scripts", "units")]
import exploratory_two_of_three as x2  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", required=True); ap.add_argument("--units", required=True); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    runs, units, out = (os.path.abspath(x) for x in (a.runs, a.units, a.out))
    if out.startswith(ROOT + os.sep): raise SystemExit("--out is inside the repository; the checked answers carry quotations")
    work = os.path.join(out, "_work"); os.makedirs(work, exist_ok=True)
    x2.build_requests(runs, units, work)
    files = {}
    for m, k in x2.MODELS.items():
        name = f"PROD_EX2_{k}.checked.jsonl"
        with open(os.path.join(out, name), "w", encoding="utf-8") as fh:
            for r in x2.checked_requests(runs, work, k):
                fh.write(json.dumps(r, ensure_ascii=False, sort_keys=True) + "\n")
        files[name] = x2.sha(os.path.join(out, name))
    with open(os.path.join(out, "talk_units.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh); w.writerow(["doc_key", "unit_id", "eligible", "candidate"])
        for d in csv.DictReader(open(os.path.join(ROOT, "data/units/UNITS_MANIFEST_2026-11-23b.csv"), encoding="utf-8")):
            if d["stratum"] != "evidence": continue
            for uid, el, ca in x2.talk_units(units, d["doc_key"]): w.writerow([d["doc_key"], uid, int(el), int(ca)])
    files["talk_units.csv"] = x2.sha(os.path.join(out, "talk_units.csv"))
    commit = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    attempts = {f"runs/PROD_EX2_{k}/ATTEMPTS.jsonl": x2.sha(os.path.join(runs, "runs", f"PROD_EX2_{k}", "ATTEMPTS.jsonl")) for k in x2.MODELS.values()}
    json.dump({"written_by": "scripts/release/build_replication_inputs.py", "repository_commit": commit,
               "requests_sha256": x2.sha(os.path.join(work, "PROD_EX2", "REQUESTS.jsonl")), "requests_match_freeze": True,
               "attempt_files_sha256": attempts, "files_sha256": files},
              open(os.path.join(out, "MANIFEST.json"), "w", encoding="utf-8"), indent=1)
    import shutil; shutil.rmtree(work)  # the rebuilt requests hold source text
    print(json.dumps(files, indent=1))


if __name__ == "__main__":
    main()
