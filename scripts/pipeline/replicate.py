#!/usr/bin/env python3
"""Plug-and-play replication of the cell extraction with any model the runner supports (site page replicate.html).

Chains the existing scripts, nothing here is new logic:
  1. scripts/pipeline/build_jobs.py --stage extraction_single   requests from your sentence units, frozen prompt v12.2
  2. scripts/pipeline/runner.py plan                             tokens and cost estimate, no call
  3. scripts/pipeline/runner.py run --purpose replicate          the paid run, refuses to start without --max-usd
  4. scripts/extraction/reduce_v122.py                           one model's answers -> cells_<label>.json
Put cells_<label>.json beside ours (cells_claude.json, cells_sol62.json, cells_deepseek.json) and rebuild the site data with
scripts/site/build_results_site.py to compare cell by cell.

By default it only prints the commands. --execute runs them in order and stops at the first failure; the run step is
skipped unless --max-usd is given. API keys come from the environment (ANTHROPIC_API_KEY, OPENAI_API_KEY, DEEPSEEK_API_KEY).

usage: replicate.py --units <units dir> --projects NO UK --provider anthropic --model claude-opus-5-5 --work <dir> \
         [--label mymodel] [--batch] [--max-usd 20] [--execute]
"""
import argparse
import os
import shlex
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PROMPT = "pipeline/prompts/extraction_v12.2.system.md"
HEADER = "data/manifest/EXTRACTION_HEADER_EXTRA_2026-11-23b.csv"
EXCLUDE = "data/manifest/EXCLUDED_FROM_STAGES_2026-11-23.csv"


def commands(a):
    py = sys.executable or "python3"
    label = a.label or a.model.replace("/", "_")
    job = os.path.join(a.work, "jobs", "extraction_" + label)
    run = a.run or "replicate_" + label
    base = ["--job", job, "--provider", a.provider, "--model", a.model] + (["--batch"] if a.batch else [])
    out = [
        [py, "scripts/pipeline/build_jobs.py", "--stage", "extraction_single", "--units", a.units, "--projects", *a.projects,
         "--prompt", PROMPT, "--header-extra", HEADER, "--exclude", EXCLUDE, "--out", job],
        [py, "scripts/pipeline/runner.py", "plan", *base],
    ]
    if a.max_usd is not None:
        out.append([py, "scripts/pipeline/runner.py", "run", *base, "--work", a.work, "--run", run, "--purpose", "replicate",
                    "--max-usd", str(a.max_usd), "--wait"])
        out.append([py, "scripts/extraction/reduce_v122.py", "--job", job, "--run-dir", os.path.join(a.work, run),
                    "--header-extra", HEADER, "--out", os.path.join(a.work, "cells", "cells_" + label + ".json")])
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--units", required=True, help="folder of <doc_key>.units.csv made by scripts/units/unitise.py")
    ap.add_argument("--projects", nargs="+", required=True)
    ap.add_argument("--provider", required=True, choices=["anthropic", "openai", "deepseek"])
    ap.add_argument("--model", required=True)
    ap.add_argument("--work", required=True, help="work folder outside the repository (answers hold source text)")
    ap.add_argument("--label", help="short name of your model in the file names")
    ap.add_argument("--run")
    ap.add_argument("--batch", action="store_true")
    ap.add_argument("--max-usd", type=float, help="spending cap; without it the paid run and the reducer are left out")
    ap.add_argument("--execute", action="store_true", help="run the commands instead of printing them")
    a = ap.parse_args(argv)
    a.work = os.path.abspath(a.work)
    if a.work == ROOT or a.work.startswith(ROOT + os.sep):
        raise SystemExit("--work is inside the repository; the answers and cells carry source text (use e.g. ../work)")
    cmds = commands(a)
    if a.execute:
        os.makedirs(os.path.join(a.work, "jobs"), exist_ok=True)
        os.makedirs(os.path.join(a.work, "cells"), exist_ok=True)
    for c in cmds:
        print("$ " + " ".join(shlex.quote(x) for x in c), flush=True)
        if a.execute:
            subprocess.run(c, check=True, cwd=ROOT)
    if a.max_usd is None:
        print("# add --max-usd N to include the paid run and the reducer", flush=True)
    return cmds


if __name__ == "__main__":
    main()
