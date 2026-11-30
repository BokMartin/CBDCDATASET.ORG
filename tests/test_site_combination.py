"""The website and the research tables use one combination (audit A7b §16): scripts/site/build_results_site.py calls the
vote, commitment and hypothesis of scripts/exploratory_two_of_three.py. The four cases the audit named."""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "scripts", "site")]
import build_results_site as site  # noqa: E402


def cell(v="", es="documented", dec="endorsed", impl="untested_or_unreported"):
    return {"value": v, "evidence_state": es, "decision_status": dec, "implementation_status": impl, "basis": "legal",
            "layer": "official", "retail_or_wholesale": "retail", "quote": "a quote", "document_id": "D", "page_index": 1}


def models(f, a, b, c, **other):
    return {k: {"P": {"cells": dict({f: x}, **other)}} for k, x in zip(("claude", "sol62", "deepseek"), (a, b, c))}


TALK = {"eligible_sentences": "1000", "own_voice_relevant": "20", "no_majority": "0", "publications_with_own_talk": "3"}


def test_three_protective_votes_two_pass_rule_c_is_a_commitment():
    m = models("F1", cell("no"), cell("no"), cell("no", dec="considered"))
    comb = site.combined(m, "P", "maj")
    assert comb["F1"]["value"] == "no" and comb["F1"]["committed"] is True
    assert site.hypothesis_flags(comb, TALK, 3)[1] == 1


def test_two_f4_na_votes_are_determined_not_committed():
    na = cell("", es="n.a.")
    comb = site.combined(models("F4", na, na, cell("", es="unknown")), "P", "maj")
    assert comb["F4"]["value"] == "" and comb["F4"]["vote"] == "n.a." and not comb["F4"]["committed"]
    (lo, hi), com = site.hypothesis_flags(comb, TALK, 3)
    # F1, F2, F7 undetermined (3), F4 determined: lower reading 3 >= 2, so lower fails; upper: no commitment, so it holds
    assert (lo, hi, com) == (False, True, 0)


def test_upper_reading_uses_the_upper_count_of_publications():
    one_pub = dict(TALK, publications_with_own_talk="1")
    assert site.talk_flags(one_pub, 1) == {"T_lower": False, "T_upper": False}
    assert site.talk_flags(one_pub, 2) == {"T_lower": False, "T_upper": True}


def test_hard_agreement_needs_three_models():
    comb = site.combined(models("F1", cell("no"), cell("no"), cell("", es="unknown")), "P", "strict")
    assert comb["F1"]["value"] == ""
    comb = site.combined(models("F1", cell("no"), cell("no"), cell("no")), "P", "strict")
    assert comb["F1"]["value"] == "no"


def test_the_old_reading_of_24_nov_is_not_published():
    import json
    r = json.load(open(os.path.join(ROOT, "site", "assets", "results.json"), encoding="utf-8"))
    assert "prov" not in r["hypothesis"] and [x["key"] for x in r["meta"]["rules"]] == ["maj", "strict"]
    for p in r["projects"]:
        assert not {k for k in p["index"] if k.startswith("prov") or k == "det_prov"}, p["id"]
        assert "prov" not in p["f3"] and all("prov" not in c for c in p["cells"].values()), p["id"]


def test_cells_file_of_the_reducer_and_the_bare_map():
    bare = {"NO": {"cells": {}}}
    assert site.projects_of({"requests": [], "projects": bare}) == bare and site.projects_of(bare) == bare
