#!/usr/bin/env python3
"""Cell history: how each model's cells of a project change as its documents are added one by one, oldest first.

For every project and every model, the documents of the project are ordered by issue year, or year and month where the document key names the month, then by document key and the
reducer (scripts/extraction/reduce_v122.py) is run on the first k documents for k = 1..n. Each step gives one row per cell,
so a reader sees which document first set a value, replaced it or turned it into a conflict. No model call, no network.

The change log lists the steps where a model's cell changed against the step before: a value appears, is withdrawn, is
replaced, becomes a conflict, or keeps its value with another status. Consecutive models that change the same cell to the
same state at the same document are grouped in one row.

Inputs lie outside the repository, because the model answers hold source text (ADR-014):
  --runs   the unzipped PROD_RUNS_FINAL_2026-11-24c.zip (folders runs/ and records/)
  --units  the unzipped CBDC_UNITS_v13e_2026-11-23.zip (folder CBDC_UNITS_v13e)
  --checked instead of --units: the text-free replication inputs of scripts/release/build_replication_inputs.py (the checked
           extraction answers); the requests are then not rebuilt
  --out    folder for CBDC_cell_history_all_projects_<tag>.csv and CBDC_change_log_<tag>.csv (OUTSIDE the repository: the
           change log carries short quotations)
  --reducer optional path to another reduce_v122.py, to rebuild a table made with an earlier reducer (the table of 24 Nov
           2026 used the reducer of commit 9258d8f, before the repairs of audit A5)
  --staff-papers optional list of staff-research documents (data/manifest/STAFF_RESEARCH_<date>.csv): those marked switched=yes
           are reduced as staff research, which corroborates and never sets a value (as scripts/exploratory_two_of_three.py)
  --check  optional earlier cell history CSV: the rebuilt table must match it row for row, else the script lists the
           differences and exits with 1

usage: python3 scripts/site/build_cell_history.py --runs RUNS_c (--units UNITS_v13e | --checked CHECKED) --out OUTDIR [--tag T] [--reducer F] [--check CSV]
       [--staff-papers CSV]
The output feeds scripts/site/build_results_site.py --history.
"""
import argparse, csv, importlib.util, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "scripts", "extraction"), os.path.join(ROOT, "scripts", "units")]

MODELS = {"Claude": "claude", "Sol": "sol62", "DeepSeek": "deepseek"}
CELLS = ("F1", "F2", "F3", "F4", "F7", "F8", "F9", "F10")
LOG_COLS = ["log_id", "project", "tier", "cell", "category", "change_kind", "direction", "models", "after_document_no", "date", "doc_key",
            "document_title", "source_url", "page_index", "before_value", "before_decision", "before_implementation", "after_value",
            "after_decision", "after_implementation", "quote"]
HIST_COLS = ["project", "tier", "after_document_no", "date", "doc_key", "model", "cell", "value", "evidence_state",
             "decision_status", "implementation_status", "unknown_reason", "source_document_of_value"]


def load_reducer(path):
    if not path: import reduce_v122 as rd; return rd
    spec = importlib.util.spec_from_file_location("reduce_alt", path); rd = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rd); return rd


def tiers():
    t = {}
    p = os.path.join(ROOT, "site", "assets", "projects.json")
    if os.path.exists(p):
        import json
        for x in json.load(open(p, encoding="utf-8"))["projects"]: t[x["code"]] = x.get("tier", "")
    return t


def requests(rd, runs, units, work, staff=frozenset(), checked=None):
    """Rebuild the frozen requests (as scripts/exploratory_two_of_three.py) and read each model's attempts back, or read the
    checked answers of the text-free replication inputs."""
    import exploratory_two_of_three as ex
    ex.rd = rd
    if checked: return ex.load_docs(staff), {m: ex.checked_requests(runs, work, k, checked) for m, k in MODELS.items()}
    job = os.path.join(work, "PROD_EX2")
    if not os.path.exists(os.path.join(job, "REQUESTS.jsonl")):
        ex.build_requests(runs, units, work)  # builds and checks REQUESTS.jsonl against the freeze
    docs = ex.load_docs(staff)
    reqs = {m: rd.requests_from_run(os.path.join(runs, "runs", f"PROD_EX2_{k}", "ATTEMPTS.jsonl"), os.path.join(job, "REQUESTS.jsonl"))
            for m, k in MODELS.items()}
    return docs, reqs


def doc_date(d):
    """Issue year from the manifest; a key that names the month (UK: ..._2023-02-...) gives year and month, for the order."""
    m = re.search(r"-(\d{4})-(\d{2})-", d["doc_key"])
    return f"{m.group(1)}-{m.group(2)}" if m and m.group(1) == str(d["issue_date"]) else str(d["issue_date"])


def row_of(c):
    return {"value": c.get("value", ""), "evidence_state": c.get("evidence_state", ""), "decision_status": c.get("decision_status", ""),
            "implementation_status": c.get("implementation_status", ""), "unknown_reason": c.get("unknown_reason", ""),
            "source_document_of_value": c.get("document_id", "")}


def history(rd, docs, reqs):
    """Rows of the cell history, and for the change log the page and quotation behind each cell after each step: the cell's
    cell's own quotation when it comes from the document just added and is no conflict, else the first claim behind the cell
    from that document, else the cell's own quotation. Against the change log of 24 Nov 2026 this picks another quotation of
    the same document in 4 of 412 rows; every other field matches."""
    tier = tiers(); out = []; quotes = {}
    claims = {}
    for m, rs in reqs.items():
        for r in rs:
            if r["state"] not in rd.USED: continue
            for o in r["observations"]:
                seg = rd._first(o); q = (r["doc_key"], str(seg["page_index"]), seg["quote"])
                claims[(m, f"{r['request_id']}#{o['claim_no']}")] = q
    projects = sorted({docs[r["doc_key"]]["project"] for rs in reqs.values() for r in rs})
    for p in projects:
        # every document of the project in the unit manifest counts as a step, also one left out of the extraction stage
        pd = sorted((d for d in docs.values() if d["project"] == p), key=lambda d: (rd._date(doc_date(d)), d["doc_key"]))
        for m in MODELS:
            for k in range(1, len(pd) + 1):
                keys = {d["doc_key"] for d in pd[:k]}
                sub = {key: d for key, d in docs.items() if d["project"] != p or key in keys}
                red = rd.reduce_project(p, sub, [r for r in reqs[m] if r["doc_key"] in keys])
                for f in CELLS:
                    c = red["cells"][f]
                    own = [claims[(m, i)] for i in c.get("claim_ids", []) if claims.get((m, i), ("",))[0] == pd[k - 1]["doc_key"]]
                    if c.get("quote") and c.get("document_id") == pd[k - 1]["doc_key"] and c.get("evidence_state") != "conflict":
                        quotes[(p, m, f, k)] = (str(c.get("page_index", "")), c["quote"])
                    elif own: quotes[(p, m, f, k)] = own[0][1:]
                    elif c.get("quote"): quotes[(p, m, f, k)] = (str(c.get("page_index", "")), c["quote"])
                    out.append(dict(project=p, tier=tier.get(p, ""), after_document_no=str(k), date=doc_date(pd[k - 1]),
                                    doc_key=pd[k - 1]["doc_key"], model=m, cell=f, **row_of(c)))
    return out, quotes


def state(r):
    """What the change log shows for one history row: a value, conflict, offline excluded or no value, with the status."""
    if r["evidence_state"] == "conflict": return ("conflict", r["decision_status"], "")
    if r["evidence_state"] == "n.a.": return ("offline excluded", "", "")
    if r["value"]: return (r["value"], r["decision_status"], r["implementation_status"])
    return ("no value", "", "")


def kind_of(b, a):
    if b[0] == a[0]: return "status changed"
    if b[0] == "no value":
        return {"conflict": "became conflict", "offline excluded": "became excluded"}.get(a[0], "first value")
    if a[0] in ("no value", "conflict", "offline excluded"): return "value withdrawn"
    if b[0] == "conflict": return "value set after conflict"
    if b[0] == "offline excluded": return "value set after excluded"
    return "value changed"


TOP = ("endorsed", "operational")


def category(cell, kind, b, a):
    if kind == "first value": return "first value"
    if cell == "F3" and b[0] == "none_stated": return 'F3 "none stated" revised (search artefact)'
    if "conflict" in (a[0], b[0]): return "Documents conflict"
    if "offline excluded" in (a[0], b[0]): return "Offline excluded"
    if kind == "status changed":
        return "Status reaches or leaves endorsed/operational" if ((b[1] in TOP or b[2] in TOP) != (a[1] in TOP or a[2] in TOP)) else "Status detail only"
    if cell == "F3": return "F3 route changed"
    return "Value reversed"


def direction(cell, kind, b, a):
    import derive_index as di
    if kind != "value changed" or cell not in di.PROTECTIVE: return ""
    return "towards privacy" if a[0] == di.PROTECTIVE[cell] else ("away from privacy" if b[0] == di.PROTECTIVE[cell] else "")


def change_log(rows, quotes, titles):
    """quotes: {(project, model, cell, step): (page_index, quote)} of the cell after the step."""
    seq = {}
    for r in rows: seq.setdefault((r["project"], r["model"], r["cell"]), {})[int(r["after_document_no"])] = r
    found = []
    for (p, m, f), steps in seq.items():
        before = ("no value", "", "")
        for n in sorted(steps):
            r = steps[n]; after = state(r)
            if after != before:
                kind = kind_of(before, after)
                found.append({"p": p, "m": m, "f": f, "n": n, "r": r, "b": before, "a": after, "kind": kind})
            before = after
    groups = {}
    for x in found: groups.setdefault((x["p"], x["n"], x["f"], x["b"], x["a"]), []).append(x)
    out = []
    order = list(MODELS)
    for key in sorted(groups, key=lambda k: (k[0], k[1], CELLS.index(k[2]))):
        xs = sorted(groups[key], key=lambda x: order.index(x["m"])); x = xs[0]; r = x["r"]
        page, quote = next((quotes[(x["p"], y["m"], x["f"], x["n"])] for y in xs if quotes.get((x["p"], y["m"], x["f"], x["n"]))), ("", ""))
        t = titles.get(r["doc_key"], {})
        out.append({"project": x["p"], "tier": r["tier"], "cell": x["f"], "category": category(x["f"], x["kind"], x["b"], x["a"]),
                    "change_kind": x["kind"], "direction": direction(x["f"], x["kind"], x["b"], x["a"]), "models": "; ".join(y["m"] for y in xs),
                    "after_document_no": str(x["n"]), "date": r["date"], "doc_key": r["doc_key"], "document_title": t.get("t", ""),
                    "source_url": t.get("u", ""), "page_index": page, "before_value": x["b"][0], "before_decision": x["b"][1],
                    "before_implementation": x["b"][2], "after_value": x["a"][0], "after_decision": x["a"][1],
                    "after_implementation": x["a"][2], "quote": quote})
    for i, o in enumerate(out, 1): o["log_id"] = f"C{i:03d}"
    return out


def titles():
    import json
    p = os.path.join(ROOT, "site", "assets", "documents.json")
    if not os.path.exists(p): return {}
    return {f"{d['p']}_{d['id']}": d for d in json.load(open(p, encoding="utf-8"))["documents"]}


def compare_log(log, path):
    old = list(csv.DictReader(open(path, encoding="utf-8")))
    cols = [c for c in LOG_COLS if c not in ("log_id", "document_title", "source_url", "tier")]
    a = [tuple(r[c] for c in cols) for r in log]; b = [tuple(r[c] for c in cols) for r in old]
    sa, sb = set(a), set(b)
    print(f"change log: rebuilt {len(a)} rows, earlier {len(b)} rows, {len(sa - sb)} only rebuilt, {len(sb - sa)} only earlier")
    for t in sorted(sa - sb)[:8]: print("  new:", dict(zip(cols, (str(v)[:60] for v in t))))
    for t in sorted(sb - sa)[:8]: print("  old:", dict(zip(cols, (str(v)[:60] for v in t))))
    return sa == sb


def compare(rows, path):
    old = list(csv.DictReader(open(path, encoding="utf-8")))
    key = lambda r: (r["project"], r["model"], r["cell"], int(r["after_document_no"]))
    a = {key(r): r for r in rows}; b = {key(r): r for r in old}
    diff = [k for k in sorted(set(a) | set(b)) if k not in a or k not in b or any(a[k].get(c, "") != b[k].get(c, "") for c in HIST_COLS if c != "tier")]
    print(f"rebuilt {len(a)} rows, earlier table {len(b)} rows, {len(diff)} differ")
    for k in diff[:20]:
        print(" ", k, "\n    new:", {c: a.get(k, {}).get(c) for c in HIST_COLS[3:]}, "\n    old:", {c: b.get(k, {}).get(c) for c in HIST_COLS[3:]})
    return not diff


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", required=True); ap.add_argument("--out", required=True)
    src = ap.add_mutually_exclusive_group(required=True); src.add_argument("--units"); src.add_argument("--checked")
    ap.add_argument("--tag", default="REBUILT"); ap.add_argument("--reducer"); ap.add_argument("--check"); ap.add_argument("--check-log")
    ap.add_argument("--staff-papers")
    a = ap.parse_args()
    if os.path.abspath(a.out).startswith(ROOT + os.sep): raise SystemExit("--out must lie outside the repository")
    os.makedirs(a.out, exist_ok=True)
    rd = load_reducer(a.reducer)
    import exploratory_two_of_three as ex
    docs, reqs = requests(rd, a.runs, a.units, a.out, ex.staff_papers(a.staff_papers), a.checked and os.path.abspath(a.checked))
    rows, quotes = history(rd, docs, reqs)
    log = change_log(rows, quotes, titles())
    with open(os.path.join(a.out, f"CBDC_cell_history_all_projects_{a.tag}.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, HIST_COLS); w.writeheader(); w.writerows(rows)
    with open(os.path.join(a.out, f"CBDC_change_log_{a.tag}.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, LOG_COLS); w.writeheader(); w.writerows(log)
    print(f"{len(rows)} history rows and {len(log)} changes written")
    ok = True
    if a.check: ok = compare(rows, a.check) and ok
    if a.check_log: ok = compare_log(log, a.check_log) and ok
    if not ok: sys.exit(1)


if __name__ == "__main__":
    main()
