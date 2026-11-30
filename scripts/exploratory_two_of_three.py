#!/usr/bin/env python3
"""Exploratory results under the two-of-three rule (ADR-021, MB and DS, 30 Nov 2026). No model call, no network.

What it does, from committed code and the production run archive only:
 1. rebuilds the production extraction requests and checks them against the freeze (as scripts/audit/recompute_results.py);
 2. reduces each model's accepted responses to cells with the reducer as repaired after audit A5
    (scripts/extraction/reduce_v122.py), once on all documents and once without machine-translated documents (route D);
 3. combines the three models per key (project, cell) by the rule of ADR-021 D1: a cell takes the value that at least two of
    the three models give; otherwise it is undetermined. A cell counts as a commitment (rule C, committed()) only if at least
    two models give the protective value AND their cells pass committed();
 4. computes the stated-design privacy index (mean of seven cells, interval; four-cell variant; F3 category beside it) and the
    hypothesis "much talk, few commitments" (Registration A §3, lower and upper readings), with talk under the same 2-of-3
    rule as before (relevance, then voice);
 5. reports beside the headline the sensitivity readings: unanimity (3 of 3), 2 of 3 with a documented and located quote in
    every agreeing model, 2 of 3 without machine-translated documents, and the frozen ADR-012 D2 rule;
 6. counts the PET profile under the same rule (a technique code named for the project by at least two models).

Selection inside one model is unchanged (reduce_v122 step 4): the claims of the highest status class win (endorsed or
operational, then considered or tested, then unclear) and only among them the newest document. A newer document therefore
replaces an older one only at the same weight of the claim, which is the rule MB confirmed on 30 Nov 2026 (ADR-021 D3).

All outputs carry project values and source quotes, so --out must lie OUTSIDE the repository.

usage: python3 scripts/exploratory_two_of_three.py --runs RUNS_c --units UNITS_v13e --out OUTDIR [--check-cells DIR]
  --runs   the unzipped PROD_RUNS_FINAL_2026-11-24c.zip (folders runs/ and records/), SHA-256 c23bb74d...
  --units  the unzipped CBDC_UNITS_v13e_2026-11-23.zip (folder CBDC_UNITS_v13e)
  --check-cells  optional folder with cells_<model>.json of 26 Nov (audit-2026-11-26/cells-2026-11-26): the reduced cells must
                 be identical, else the script stops
"""
import argparse, collections, csv, hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "scripts"), os.path.join(ROOT, "scripts", "extraction"), os.path.join(ROOT, "scripts", "units")]
import derive_index as di  # noqa: E402
import reduce_v122 as rd  # noqa: E402

MODELS = {"Claude": "claude", "Sol": "sol62", "DeepSeek": "deepseek"}
EX2_SHA = "5590a8da01e186ea02cf617284ed1aa2b2cb8dd0bbe35aeb9470acef73856312"  # docs/FREEZE_2026-11-23.md, amendment 1
HYP_CELLS = ("F1", "F2", "F4", "F7")
NA = "n.a."


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()


def model_value(c):
    """The value a model's cell gives for the vote: its value, 'n.a.' for an adopted exclusion of offline (reduce_v122 step 5),
    else blank (unknown, conflict inside the model, policy pledge, never addressed)."""
    c = c or {}
    v = str(c.get("value") or "").strip().lower()
    if v: return v
    return NA if str(c.get("evidence_state") or "").strip().lower() == NA else ""


def located(c):
    return (c.get("evidence_state") == "documented" and str(c.get("quote") or "").strip() and c.get("document_id")
            and c.get("page_index") not in (None, ""))


def vote(cells_by_model, f, need_located=False, need=2):
    """ADR-021 D1. Returns (value, agreement label, agreeing models). value is '' when no value has `need` models behind it."""
    vs = {m: model_value(cells_by_model[m].get(f)) for m in MODELS}
    cnt = collections.Counter(v for v in vs.values() if v)
    if not cnt: return "", "no value", []
    v, n = cnt.most_common(1)[0]
    if n < need: return "", "no majority (values differ)" if len(cnt) > 1 else "one model only", []
    agree = [m for m in MODELS if vs[m] == v]
    if need_located and not all(located(cells_by_model[m].get(f) or {}) for m in agree): return "", "majority not located", []
    rest = [vs[m] for m in MODELS if vs[m] != v]
    label = "3 of 3" if n == 3 else ("2 of 3, third differs" if any(rest) else "2 of 3, third has no value")
    return v, label, agree


def combine(red, p, rule):
    """Combined cells of one project under a rule: 'two' (headline), 'two_located', 'three' (unanimity)."""
    by = {m: red[m][p]["cells"] for m in MODELS}
    out = {}
    for f in rd.MAKER_CELLS:
        v, lab, agree = vote(by, f, need_located=(rule == "two_located"), need=3 if rule == "three" else 2)
        com = bool(v) and v == di.PROTECTIVE.get(f) and sum(di.committed(by[m].get(f), f) for m in agree) >= 2
        out[f] = {"value": v if v != NA else "", "vote": v, "agreement": lab, "agree": agree, "committed": com,
                  "by_model": {m: model_value(by[m].get(f)) for m in MODELS}}
    return out


def index_of(cells):
    scored = {f: {"value": c["value"]} for f, c in cells.items() if c["value"]}
    x7, x4 = di.axis1(scored), di.axis1(scored, cells_used=di.CORE4)
    return {"lower7": round(x7["lower"], 4), "upper7": round(x7["upper"], 4), "determined7": x7["determined"],
            "lower4": round(x4["lower"], 4), "upper4": round(x4["upper"], 4), "determined4": x4["determined"],
            "committed7": sum(cells[f]["committed"] for f in di.CORE), "F3": cells["F3"]["vote"] or "undetermined"}


def hypothesis(cells, talk):
    """Registration A §3 per project: (lower, upper) of T_p and C_p together."""
    com = sum(cells[f]["committed"] for f in HYP_CELLS)
    und = sum(not cells[f]["vote"] for f in HYP_CELLS)  # F4 n.a. (adopted exclusion of offline) is determined, not committed
    tl, tu = talk["T_lower"], talk["T_upper"]
    return tl and com + und < 2, tu and com < 2, com, und


def reduce_all(runs, units, work, drop_route_d):
    job = os.path.join(work, "PROD_EX2")
    if not os.path.exists(os.path.join(job, "REQUESTS.jsonl")):
        meta = json.load(open(os.path.join(runs, "records", "PROD_EX2_claude", "RUN_META.json"), encoding="utf-8"))
        projects = sorted({i["file"].split("/")[1].split("_")[0] for i in meta["inputs"] if i["file"].startswith("units/")})
        subprocess.run([sys.executable, os.path.join(ROOT, "scripts/pipeline/build_jobs.py"), "--stage", "extraction_single",
                        "--units", units, "--projects", *projects,
                        "--prompt", os.path.join(ROOT, "pipeline/prompts/extraction_v12.2.system.md"), "--out", job,
                        "--header-extra", os.path.join(ROOT, "data/manifest/EXTRACTION_HEADER_EXTRA_2026-11-23b.csv"),
                        "--exclude", os.path.join(ROOT, "data/manifest/EXCLUDED_FROM_STAGES_2026-11-23.csv")],
                       check=True, cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    s = sha(os.path.join(job, "REQUESTS.jsonl"))
    if s != EX2_SHA: raise SystemExit(f"rebuilt requests {s} differ from the freeze {EX2_SHA}")
    docs = rd.docs_from_manifest(os.path.join(ROOT, "data/units/UNITS_MANIFEST_2026-11-23b.csv"),
                                 os.path.join(ROOT, "data/manifest/EXTRACTION_HEADER_EXTRA_2026-11-23b.csv"))
    red = {}
    for m, k in MODELS.items():
        reqs = rd.requests_from_run(os.path.join(runs, "runs", f"PROD_EX2_{k}", "ATTEMPTS.jsonl"), os.path.join(job, "REQUESTS.jsonl"))
        ps = sorted({docs[r["doc_key"]]["project"] for r in reqs})
        red[m] = {p: rd.reduce_project(p, docs, reqs, drop_route_d) for p in ps}
    return red


def talk_counts(runs, units):
    """Talk measures as in recompute_results.py step 5 (relevance by 2 of 3, then voice by 2 of 3; non-candidates not relevant)."""
    import select_candidates as sc

    def labels(stage, k):
        lab = {}
        for l in open(os.path.join(runs, "runs", f"PROD_{stage}_{k}", "ATTEMPTS.jsonl"), encoding="utf-8"):
            x = json.loads(l)
            if not x.get("complete"): continue
            t = x.get("text") or ""
            if stage == "L1P":
                for line in t.splitlines():
                    if "\t" in line: u, v = line.split("\t", 1); lab[u.strip()] = v.strip()
            else:
                t = t.replace("\nEND", "").strip()
                if t.startswith("```"): t = t.strip("`").split("\n", 1)[1]
                try: o = json.loads(t)
                except Exception: continue
                lab[o["unit_id"]] = o
        return lab
    L1 = {m: labels("L1P", k) for m, k in MODELS.items()}; L2 = {m: labels("L2", k) for m, k in MODELS.items()}
    maj = lambda xs: (lambda c: c.most_common(1)[0][0] if c and c.most_common(1)[0][1] >= 2 else None)(collections.Counter(x for x in xs if x))
    T = collections.defaultdict(collections.Counter); pubs = collections.defaultdict(set); pubs_u = collections.defaultdict(set)
    for d in csv.DictReader(open(os.path.join(ROOT, "data/units/UNITS_MANIFEST_2026-11-23b.csv"), encoding="utf-8")):
        if d["stratum"] != "evidence": continue
        p, k = d["project"], d["doc_key"]
        cf = os.path.join(units, k + ".candidates.csv")
        cand = {r["unit_id"] for r in csv.DictReader(open(cf, encoding="utf-8"))} if os.path.exists(cf) else set()
        for u in csv.DictReader(open(os.path.join(units, k + ".units.csv"), encoding="utf-8")):
            hit = bool(sc.BROAD.search(re.sub(r"\[[^\]\n]{1,120}\]", " ", u["text"])))
            if sc.excluded(u["text"], int(u["n_words"]), hit): continue
            T[p]["eligible"] += 1
            if u["unit_id"] not in cand: continue
            rl = maj([L1[m].get(u["unit_id"]) for m in MODELS])
            if rl is None: T[p]["nomaj"] += 1; pubs_u[p].add(k); continue
            if rl != "R": continue
            vo = maj([(L2[m].get(u["unit_id"]) or {}).get("voice") for m in MODELS])
            if vo == "OWN": T[p]["own"] += 1; pubs[p].add(k); pubs_u[p].add(k)
            elif vo is None: T[p]["nomaj"] += 1; pubs_u[p].add(k)
    out = {}
    for p, c in T.items():
        el = c["eligible"] or 1
        out[p] = {"eligible": c["eligible"], "own": c["own"], "nomaj": c["nomaj"], "pubs": len(pubs[p]), "pubs_upper": len(pubs_u[p]),
                  "per100_lower": round(c["own"] * 100 / el, 2), "per100_upper": round((c["own"] + c["nomaj"]) * 100 / el, 2),
                  "T_lower": len(pubs[p]) >= 2 and c["own"] * 100 / el >= 1,
                  "T_upper": len(pubs_u[p]) >= 2 and (c["own"] + c["nomaj"]) * 100 / el >= 1}
    return out


def pet_profile(red, p):
    """PET codes named for the project's retail design by at least two models (any status), with the number of models."""
    by = {m: {str(x["code"]).strip() for x in red[m][p].get("pet", [])} for m in MODELS}
    cnt = collections.Counter(c for s in by.values() for c in s)
    return {c: n for c, n in cnt.items() if n >= 2}


def tiers():
    t = {}
    for r in csv.DictReader(open(os.path.join(ROOT, "data/manifest/TIERS_2026-11-21.csv"), encoding="utf-8")):
        t.setdefault(r["project"], r["tier"])
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", required=True); ap.add_argument("--units", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--check-cells")
    a = ap.parse_args()
    for k in ("runs", "units", "out"): setattr(a, k, os.path.abspath(getattr(a, k)))
    if a.out.startswith(ROOT + os.sep): raise SystemExit("--out is inside the repository; the outputs carry project values and quotes")
    os.makedirs(a.out, exist_ok=True); work = os.path.join(a.out, "_work"); os.makedirs(work, exist_ok=True)
    red = reduce_all(a.runs, a.units, work, drop_route_d=False)
    red_noD = reduce_all(a.runs, a.units, work, drop_route_d=True)
    if a.check_cells:
        for m, k in MODELS.items():
            ref = json.load(open(os.path.join(a.check_cells, f"cells_{k}.json"), encoding="utf-8"))
            mine = json.loads(json.dumps(red[m], ensure_ascii=False))
            if mine != ref: raise SystemExit(f"cells of {m} differ from {a.check_cells}/cells_{k}.json")
    talk = talk_counts(a.runs, a.units); tier = tiers()
    projects = sorted(red["Claude"])
    group = lambda p: "core" if tier.get(p) in ("T1", "T2") else "T3"
    variants = {"two": red, "two_located": red, "three": red, "two_noD": red_noD}
    rows, keys, summary = [], [], collections.defaultdict(collections.Counter)
    for p in projects:
        g = group(p); row = {"project": p, "tier": tier.get(p, ""), **{f"talk_{k}": v for k, v in talk[p].items()}}
        for var, R in variants.items():
            cells = combine(R, p, "two" if var == "two_noD" else var)
            ix = index_of(cells); hl, hu, com, und = hypothesis(cells, talk[p])
            row.update({f"{var}_{k}": v for k, v in ix.items()})
            row.update({f"{var}_hyp_lower": hl, f"{var}_hyp_upper": hu, f"{var}_hyp_committed": com, f"{var}_hyp_undetermined": und})
            summary[(var, g)]["projects"] += 1; summary[(var, g)]["L"] += hl; summary[(var, g)]["U"] += hu
            for f in rd.MAKER_CELLS:
                summary[(var, g)]["keys"] += 1; summary[(var, g)]["determined"] += bool(cells[f]["vote"])
                summary[(var, g)]["committed"] += cells[f]["committed"] and f in di.CORE
                if var == "two":
                    summary[("agreement", g)][cells[f]["agreement"]] += 1
                    row[f"{f}_value"] = cells[f]["vote"]; row[f"{f}_agreement"] = cells[f]["agreement"]; row[f"{f}_committed"] = cells[f]["committed"]
                    for m in MODELS:
                        c = red[m][p]["cells"].get(f) or {}
                        keys.append({"project": p, "tier": tier.get(p, ""), "cell": f, "combined": cells[f]["vote"], "agreement": cells[f]["agreement"],
                                     "combined_committed": cells[f]["committed"], "model": m, "model_value": model_value(c),
                                     "agrees": m in cells[f]["agree"], "evidence_state": c.get("evidence_state", ""),
                                     "decision_status": c.get("decision_status", ""), "implementation_status": c.get("implementation_status", ""),
                                     "basis": c.get("basis", ""), "committed_rule_C": di.committed(c, f), "document_id": c.get("document_id", ""),
                                     "page_index": c.get("page_index", ""), "text_route": c.get("text_route", ""), "quote": c.get("quote", ""),
                                     "unknown_reason": c.get("unknown_reason", "")})
        pp = pet_profile(red, p); row["pet_two_of_three"] = "; ".join(f"{c} ({n})" for c, n in sorted(pp.items()))
        for c in pp: summary[("pet", g)][c] += 1
        rows.append(row)
    with open(os.path.join(a.out, "PROJECTS_two_of_three.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    with open(os.path.join(a.out, "CELLS_BY_MODEL_two_of_three.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(keys[0])); w.writeheader(); w.writerows(keys)
    lines = [f"Exploratory results, two-of-three rule (ADR-021). Requests {EX2_SHA[:12]} match the freeze; reducer of PR 29 (audit A5)."]
    names = {"two": "2 of 3 (headline)", "two_located": "2 of 3, every agreeing model documented and located",
             "three": "3 of 3 (unanimity)", "two_noD": "2 of 3, without machine-translated documents"}
    for var in variants:
        for g in ("core", "T3"):
            s = summary[(var, g)]
            lines.append(f"{names[var]:58s} {g:4s}: keys with a value {s['determined']}/{s['keys']}; committed (7 index cells) {s['committed']};"
                         f" hypothesis L={s['L']} U={s['U']} of {s['projects']}" + (" -> holds" if g == "core" and s["L"] >= 9 else
                                                                                       " -> fails" if g == "core" and s["U"] <= 8 else
                                                                                       " -> inconclusive" if g == "core" else ""))
    for g in ("core", "T3"):
        lines.append(f"agreement of the 8 cells, {g}: " + ", ".join(f"{k} {v}" for k, v in summary[("agreement", g)].most_common()))
        lines.append(f"PET codes named by 2+ models, {g} (projects): " + ", ".join(f"{k} {v}" for k, v in summary[("pet", g)].most_common(12)))
    open(os.path.join(a.out, "SUMMARY_two_of_three.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
