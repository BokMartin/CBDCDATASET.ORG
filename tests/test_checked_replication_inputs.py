"""The text-free replication inputs (scripts/release/build_replication_inputs.py) give the research script the same talk
units and checked requests that it computes from the units."""
import csv, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "scripts", "extraction"), os.path.join(ROOT, "scripts", "units")]
import exploratory_two_of_three as t  # noqa: E402


def _units(d, key, rows, cands):
    with open(os.path.join(d, key + ".units.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, ["unit_id", "text", "n_words"]); w.writeheader(); w.writerows(rows)
    with open(os.path.join(d, key + ".candidates.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, ["unit_id"]); w.writeheader(); w.writerows({"unit_id": c} for c in cands)


def test_talk_units_round_trip(tmp_path):
    rows = [{"unit_id": "X_D:p1:s1", "text": "The central bank will not see the identity of users of the digital currency.", "n_words": "14"},
            {"unit_id": "X_D:p1:s2", "text": "Table 3", "n_words": "2"},
            {"unit_id": "X_D:p2:s3", "text": "Privacy of payments is protected by design in the retail wallet for every holder.", "n_words": "15"}]
    _units(str(tmp_path), "X_D", rows, ["X_D:p1:s1"])
    direct = t.talk_units(str(tmp_path), "X_D")
    with open(tmp_path / "talk_units.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["doc_key", "unit_id", "eligible", "candidate"])
        for uid, el, ca in direct: w.writerow(["X_D", uid, int(el), int(ca)])
    assert t.talk_units_checked(str(tmp_path))["X_D"] == direct
    assert [u for u, _, _ in direct] == [r["unit_id"] for r in rows]
    assert direct[0][2] is True and direct[2][2] is False


def test_checked_requests_read_back(tmp_path):
    reqs = [{"request_id": "X_D:p1-2", "doc_key": "X_D", "owned_pages": [1, 2], "state": "ok", "observations": [{"claim_no": 1}],
             "problems": [], "rejected": [], "model": "m"}]
    with open(tmp_path / "PROD_EX2_claude.checked.jsonl", "w", encoding="utf-8") as f:
        for r in reqs: f.write(json.dumps(r) + "\n")
    assert t.checked_requests("unused", "unused", "claude", str(tmp_path)) == reqs
