"""scripts/talk/l1_union.py: the units for talk stage L2 are those that at least one model labelled R in L1."""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def write(d, lines, complete=True):
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "ATTEMPTS.jsonl"), "w", encoding="utf-8") as fh:
        fh.write(json.dumps({"complete": complete, "text": "\n".join(lines)}) + "\n")


def test_union_of_r_labels(tmp_path):
    write(tmp_path / "a", ["u1\tR", "u2\tN", "u3\tU"])
    write(tmp_path / "b", ["u2\tR", "u3\tN"])
    write(tmp_path / "c", ["u4\tR"], complete=False)  # incomplete attempts are not used
    out = tmp_path / "l1.txt"
    subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "talk", "l1_union.py"), "--runs",
                    str(tmp_path / "a"), str(tmp_path / "b"), str(tmp_path / "c"), "--out", str(out)], check=True, capture_output=True)
    assert out.read_text(encoding="utf-8") == "u1\nu2\n"
