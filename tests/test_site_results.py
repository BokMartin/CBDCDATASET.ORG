"""Results on the website (ADR-019): status and provenance on every results file, short quotations only, and no model
value of the projects the authors are verifying (MB, 27 Nov 2026, after audit A6 §13)."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "site", "assets")
FILES = ("results.json", "cell_history.json", "pets.json", "paragraphs.json")
# Projects whose model values are withheld (--mask). 27 Nov: the 14 under verification; 30 Nov: none, the verification is
# not done and the results are exploratory (MB). A change here needs MB's decision.
UNDER_VERIFICATION = set()


def load(n):
    with open(os.path.join(A, n), encoding="utf-8") as f:
        return json.load(f)


def quotes(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("q", "fn", "text") and isinstance(v, str):
                yield v
            else:
                yield from quotes(v)
    elif isinstance(o, list):
        for v in o:
            yield from quotes(v)


def test_every_results_file_has_status_and_provenance():
    for n in FILES:
        m = load(n)["meta"]
        assert m["status"] and m["inputs"] and m["sources"].get("freeze"), n


def test_quotations_are_short():
    for n in FILES:
        m = load(n)["meta"]["quote_max"]
        for q in quotes(load(n)):
            assert len(q) <= m, (n, q[:60])


def test_index_definition_and_hypothesis():
    r = load("results.json")
    assert r["meta"]["cells7"] == ["F1", "F2", "F4", "F7", "F8", "F9", "F10"]
    h = r["hypothesis"]
    assert h["n"] == 16
    if h["withheld"]:
        assert h["verdict"] is None and "maj" not in h and "strict" not in h
    for p in r["projects"]:
        if p.get("masked"):
            continue
        for lo, hi in (p["talk"]["h"].values() if p.get("talk") else ()):
            assert hi or not lo  # meeting both at the lower reading implies the upper
        for k in ("maj", "strict", "maj4", "strict4"):
            lo, hi = p["index"][k]
            assert 0 <= lo <= hi <= 1


def test_results_pages_show_the_status_banner():
    for page in ("results.html", "cells.html", "pets.html", "paragraphs.html", "map.html"):
        s = open(os.path.join(ROOT, "site", page), encoding="utf-8").read()
        assert 'id="prelim"' in s, page


def test_projects_under_verification_are_withheld():
    r = load("results.json")
    assert set(r["meta"]["masked"]) == UNDER_VERIFICATION
    for p in r["projects"]:
        if p["id"] in UNDER_VERIFICATION:
            assert set(p) == {"id", "name", "tier", "masked"}, p["id"]
    assert set(r["hypothesis"]["withheld"]) <= UNDER_VERIFICATION and not set(r["hypothesis"]["shown"]) & UNDER_VERIFICATION
    h = load("cell_history.json")
    assert all(set(h["projects"][c]) == {"tier", "masked"} for c in UNDER_VERIFICATION if c in h["projects"])
    assert not {c["project"] for c in h["changes"]} & UNDER_VERIFICATION
    assert not {x["project"] for x in load("pets.json")["rows"]} & UNDER_VERIFICATION
    assert not {x["p"] for x in load("paragraphs.json")["rows"]} & UNDER_VERIFICATION


def test_pet_mentions_have_a_page():
    obs = [o for x in load("pets.json")["rows"] for o in x["obs"]]
    assert obs and all(o["doc"] and o["doc"]["pg"] for o in obs if o["doc"] and o["doc"]["u"].lower().split("?")[0].endswith(".pdf"))


def test_main_reading_is_two_of_three():
    """MB and DS, 30 Nov 2026: exploratory results where at least two of the three models agree."""
    import sys
    sys.path.insert(0, os.path.join(ROOT, "scripts", "site"))
    import build_results_site as b
    r = load("results.json")
    assert r["meta"]["rules"][0]["key"] == "maj"
    cm = {"claude": {"X": {"cells": {"F1": {"value": "no"}}}}, "sol62": {"X": {"cells": {"F1": {"value": "no"}}}},
          "deepseek": {"X": {"cells": {"F1": {"value": "yes"}}}}}
    assert b.combined(cm, "X", "maj")["F1"]["value"] == "no" and b.combined(cm, "X", "strict")["F1"]["value"] == ""
    cm["sol62"]["X"]["cells"]["F1"]["value"] = ""
    assert b.combined(cm, "X", "maj")["F1"]["value"] == ""
    for p in r["projects"]:
        if not p.get("masked"):
            assert all(k in p["index"] for k in ("maj", "maj4", "det_maj"))


def test_gap_per_reading_and_no_pack_inputs():
    """Audit A7b: the directional gap follows the reading the site shows; the talk and PET tables come from the research
    script, not from the results package of 24 Nov."""
    r = load("results.json")
    assert not any("PRELIMINARY_2026-11-24" in k for k in r["meta"]["inputs"])
    for p in r["projects"]:
        if p.get("talk"):
            assert set(p["talk"]["gap"]) == {"maj", "strict"}
            for lo, hi in p["talk"]["gap"].values():
                assert 0 <= lo <= hi <= 6


def test_measured_documents_have_an_exact_address_or_a_note():
    import csv, re
    docs = {d["id"]: d for d in load("documents.json")["documents"]}
    man = csv.DictReader(open(os.path.join(ROOT, "data", "units", "UNITS_MANIFEST_2026-11-23b.csv"), encoding="utf-8"))
    for r in man:
        d = docs[r["id"]]
        if not d["u"] or re.match(r"^https?://[^/]+/?$", d["u"]):
            assert d.get("un"), r["id"]
