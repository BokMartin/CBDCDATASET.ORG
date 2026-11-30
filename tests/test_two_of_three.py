"""The two-of-three combination of ADR-021 D1 (scripts/exploratory_two_of_three.py)."""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "scripts"))
import exploratory_two_of_three as t  # noqa: E402


def cell(v="", es="documented", dec="endorsed", impl="untested_or_unreported", q="a quote"):
    return {"value": v, "evidence_state": es, "decision_status": dec, "implementation_status": impl, "basis": "legal",
            "layer": "official", "retail_or_wholesale": "retail", "quote": q, "document_id": "D", "page_index": 1}


def by(*cs):
    return dict(zip(t.MODELS, ({"F1": c} for c in cs)))


def test_two_agree_third_blank():
    v, lab, agree = t.vote(by(cell("no"), cell("no"), cell("", es="unknown")), "F1")
    assert (v, lab, agree) == ("no", "2 of 3, third has no value", ["Claude", "Sol"])


def test_two_agree_third_differs():
    v, lab, _ = t.vote(by(cell("no"), cell("yes"), cell("no")), "F1")
    assert (v, lab) == ("no", "2 of 3, third differs")


def test_one_model_only_is_undetermined():
    assert t.vote(by(cell("no"), cell("", es="unknown"), cell("", es="unknown")), "F1")[0] == ""


def test_unanimity_needs_three():
    assert t.vote(by(cell("no"), cell("no"), cell("")), "F1", need=3)[0] == ""
    assert t.vote(by(cell("no"), cell("no"), cell("no")), "F1", need=3)[1] == "3 of 3"


def test_located_variant_needs_documented_quote_in_every_agreeing_model():
    assert t.vote(by(cell("no"), cell("no", es="partial"), cell("")), "F1", need_located=True)[0] == ""
    assert t.vote(by(cell("no"), cell("no", q=" "), cell("")), "F1", need_located=True)[0] == ""


def test_na_votes_as_its_own_value():
    na = cell("", es="n.a.")
    assert t.vote(dict(zip(t.MODELS, ({"F4": c} for c in (na, na, cell("no"))))), "F4")[0] == "n.a."


def test_commitment_needs_two_committed_models():
    red = {m: {"P": {"cells": {}}} for m in t.MODELS}
    for m, c in zip(t.MODELS, (cell("no"), cell("no", dec="considered"), cell("no"))):
        red[m]["P"]["cells"] = {"F1": c}
    assert t.combine(red, "P", "two")["F1"]["committed"] is True
    red["DeepSeek"]["P"]["cells"]["F1"] = cell("no", dec="considered")
    assert t.combine(red, "P", "two")["F1"]["committed"] is False


# Site inputs written by the research script since 30 Nov 2026 (audit A7b: their generators of 24 Nov were never committed).
def L(*labels):
    return [dict(zip(("aspect", "aspect2", "basis", "decision"), x)) for x in labels]


def test_facet_shares_need_two_models():
    units = [L(("OFFLINE", "", "ARCHITECTURAL", "ENDORSED"), ("OFFLINE", "", "LEGAL", "ENDORSED"), ("OFFLINE", "", "NONE", "CONSIDERED")),
             L(("GENERAL", "", "NONE", "CONSIDERED"), ("GENERAL", "", "NONE", "CONSIDERED"), ("GENERAL", "", "LEGAL", "ENDORSED")),
             L(("GENERAL", "", "POLICY", "UNCLEAR"), ("GENERAL", "", "LEGAL", "CONSIDERED"), ("GENERAL", "", "NONE", "ENDORSED"))]
    # unit 1: basis ARCHITECTURAL/LEGAL/NONE has no majority -> no mechanism; decision ENDORSED by two -> decision
    assert t.facet_shares(units) == (0.0, round(1 / 3, 3))
    assert t.facet_shares([]) == (None, None)
    two = [L(("OFFLINE", "", "LEGAL", "ENDORSED"), ("OFFLINE", "", "LEGAL", "ENDORSED"), ("OFFLINE", "", "NONE", "NOT_APPLICABLE"))]
    assert t.facet_shares(two) == (1.0, 1.0)


def test_aspects_talked_main_or_second_by_two():
    units = [L(("CB_ACCESS", "INTERMEDIARY_DATA", "", ""), ("CB_ACCESS", "INTERMEDIARY_DATA", "", ""), ("GENERAL", "", "", "")),
             L(("OFFLINE", "", "", ""), ("ANONYMITY", "", "", ""), ("GENERAL", "", "", ""))]
    assert t.aspects_talked(units) == {"CB_ACCESS", "INTERMEDIARY_DATA"}


def test_directional_gap_bounds():
    c = lambda vote, com=False: {"vote": vote, "committed": com}
    cells = {"F1": c("no"), "F2": c(""), "F3": c("via_psp"), "F9": c("yes", True), "F4": c("n.a."), "F7": c(""), "F8": c("yes")}
    talked = {"CB_ACCESS", "INTERMEDIARY_DATA", "AUTHORITY_ACCESS", "OFFLINE", "IDENTIFICATION", "GENERAL"}
    # CB_ACCESS determined, no commitment -> gap; INTERMEDIARY_DATA undetermined -> upper only; AUTHORITY_ACCESS committed on F9 -> none;
    # OFFLINE n.a. is determined, not committed -> gap; IDENTIFICATION F7 undetermined -> upper only; ANONYMITY not talked about
    assert t.directional_gap(talked, cells) == (2, 4)


def test_pet_families_cover_the_codebook():
    import v122
    assert set(t.PET_FAMILY) == set(v122.PET_CODES)
