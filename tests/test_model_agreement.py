"""Model agreement on the website (MB, 5 Dec 2026): the classes of scripts/site/model_agreement.py are the vote of
scripts/exploratory_two_of_three.py, the files are current, and they carry no quotation."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "scripts", "site"), os.path.join(ROOT, "scripts")]
import model_agreement as ma  # noqa: E402


def cell(*vals):
    return {"models": {k: {"v": v, "es": "documented" if v else "unknown"} for (k, _), v in zip(ma.MODELS, vals)}}


def test_classes_follow_the_vote():
    assert ma.classify(cell("no", "no", "no"))[:3] == ("all3", "no", "no")
    assert ma.classify(cell("no", "", "no"))[:3] == ("two_silent", "no", "")
    assert ma.classify(cell("no", "yes", "no"))[:3] == ("two_differs", "no", "")
    assert ma.classify(cell("", "", "yes"))[:3] == ("one", "", "")
    assert ma.classify(cell("yes", "no", ""))[:3] == ("split", "", "")
    assert ma.classify(cell("", "", ""))[:3] == ("none", "", "")
    assert ma.classify(cell("via_psp", "via_cb", "none_stated"))[0] == "split"


def test_soft_values_match_the_results_file():
    R = json.load(open(os.path.join(ROOT, "site", "assets", "results.json"), encoding="utf-8"))
    A = json.load(open(os.path.join(ROOT, "site", "assets", "agreement.json"), encoding="utf-8"))
    by = {p["id"]: p for p in R["projects"]}
    for p in A["projects"]:
        for f, c in p["cells"].items():
            assert c["soft"] == by[p["id"]]["cells"][f]["maj"], (p["id"], f)
            assert c["hard"] == by[p["id"]]["cells"][f]["strict"], (p["id"], f)
            assert (c["c"] in ma.SOFT) == bool(c["soft"])


def test_files_are_current_and_hold_no_quotation():
    r = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "site", "model_agreement.py"), "--check"], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    for n in ("agreement.json", "agreement_corroborate.json"):
        txt = open(os.path.join(ROOT, "site", "assets", n), encoding="utf-8").read()
        assert '"q"' not in txt and '"quote"' not in txt
