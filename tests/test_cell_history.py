"""Change-log rules of scripts/site/build_cell_history.py (the rebuilt table of 24 Nov 2026 matches with these rules)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts", "site"))
import build_cell_history as h  # noqa: E402

NV = ("no value", "", "")


def test_kinds():
    assert h.kind_of(NV, ("no", "considered", "tested")) == "first value"
    assert h.kind_of(NV, ("conflict", "considered", "")) == "became conflict"
    assert h.kind_of(("no", "considered", "tested"), ("conflict", "considered", "")) == "value withdrawn"
    assert h.kind_of(("conflict", "considered", ""), ("yes", "considered", "tested")) == "value set after conflict"
    assert h.kind_of(("no", "considered", "tested"), ("no", "endorsed", "tested")) == "status changed"
    assert h.kind_of(("no", "considered", "tested"), ("yes", "considered", "tested")) == "value changed"


def test_categories_and_direction():
    b, a = ("yes", "considered", "tested"), ("no", "considered", "tested")
    assert h.category("F1", "value changed", b, a) == "Value reversed"
    assert h.direction("F1", "value changed", b, a) == "towards privacy"
    assert h.direction("F8", "value changed", a, b) == "away from privacy"
    assert h.category("F3", "value withdrawn", ("none_stated", "", ""), NV) == 'F3 "none stated" revised (search artefact)'
    assert h.category("F3", "value changed", ("via_psp", "considered", ""), ("via_cb", "considered", "")) == "F3 route changed"
    assert h.category("F2", "status changed", ("no", "considered", ""), ("no", "endorsed", "")) == "Status reaches or leaves endorsed/operational"
    assert h.category("F2", "status changed", ("no", "considered", "tested"), ("no", "considered", "")) == "Status detail only"


def test_state():
    assert h.state({"evidence_state": "n.a.", "value": "", "decision_status": "considered", "implementation_status": ""}) == ("offline excluded", "", "")
    assert h.state({"evidence_state": "unknown", "value": "", "decision_status": "", "implementation_status": ""}) == NV
