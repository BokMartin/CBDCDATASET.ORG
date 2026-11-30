"""scripts/pipeline/replicate.py prints the chain of existing commands; nothing is sent without --execute and --max-usd."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts", "pipeline"))
import replicate  # noqa: E402


def test_prints_plan_only_without_cap(capsys, tmp_path):
    cmds = replicate.main(["--units", "u", "--projects", "NO", "--provider", "anthropic", "--model", "m", "--work", str(tmp_path / "w")])
    assert [c[1] for c in cmds] == ["scripts/pipeline/build_jobs.py", "scripts/pipeline/runner.py"] and cmds[1][2] == "plan"
    assert "--max-usd" in capsys.readouterr().out


def test_full_chain_with_cap(tmp_path):
    cmds = replicate.main(["--units", "u", "--projects", "NO", "UK", "--provider", "deepseek", "--model", "x", "--work", str(tmp_path / "w"), "--label", "me", "--max-usd", "5"])
    assert [c[2] if c[1].endswith("runner.py") else c[1] for c in cmds] == ["scripts/pipeline/build_jobs.py", "plan", "run", "scripts/extraction/reduce_v122.py"]
    run = cmds[2]
    assert run[run.index("--purpose") + 1] == "replicate" and run[run.index("--max-usd") + 1] == "5.0"
    assert cmds[3][-1].endswith(os.path.join("cells", "cells_me.json"))
    for p in (replicate.PROMPT, replicate.HEADER, replicate.EXCLUDE):
        assert os.path.exists(os.path.join(ROOT, p)), p


def test_compare_cells_against_published_results(tmp_path):
    import json
    sys.path.insert(0, os.path.join(ROOT, "scripts", "site"))
    import compare_cells
    R = json.load(open(os.path.join(ROOT, "site", "assets", "results.json"), encoding="utf-8"))
    p = next(x for x in R["projects"] if not x.get("masked"))
    mine = {p["id"]: {"cells": {f: {"value": p["cells"][f]["maj"]} for f in compare_cells.CELLS}}}
    f = tmp_path / "cells_mine.json"; f.write_text(json.dumps(mine))
    rows = compare_cells.main([str(f), "--csv", str(tmp_path / "out.csv")])
    assert len(rows) == 8 and all(r["ours"] == r["yours"] for r in rows)


def test_work_folder_inside_the_repository_is_refused():
    import pytest
    with pytest.raises(SystemExit):
        replicate.main(["--units", "u", "--projects", "NO", "--provider", "anthropic", "--model", "m", "--work", os.path.join(ROOT, "work")])


def test_compare_cells_reads_the_file_the_reducer_writes(tmp_path):
    """Audit A7b §11: reduce_v122.py writes {"requests": [...], "projects": {...}}; the comparison must accept it as it is."""
    import json
    sys.path.insert(0, os.path.join(ROOT, "scripts", "site"))
    import compare_cells
    R = json.load(open(os.path.join(ROOT, "site", "assets", "results.json"), encoding="utf-8"))
    p = next(x for x in R["projects"] if not x.get("masked"))
    envelope = {"requests": [{"request_id": "r1", "state": "complete", "problems": [], "rejected": [], "observations": 1}],
                "projects": {p["id"]: {"cells": {f: {"value": p["cells"][f]["maj"]} for f in compare_cells.CELLS}}}}
    f = tmp_path / "cells_mine.json"; f.write_text(json.dumps(envelope))
    rows = compare_cells.main([str(f), "--csv", str(tmp_path / "out.csv")])
    assert len(rows) == 8 and all(r["ours"] == r["yours"] for r in rows)
