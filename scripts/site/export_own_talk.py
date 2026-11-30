#!/usr/bin/env python3
"""Export of the own-voice relevant talk units that the website's paragraphs page reads (build_results_site.py --paragraphs):
units that are candidates and not in stratum X, with L1 = R from at least 2 of the 3 models and L2 voice = OWN from at least 2.
The same rule as recompute_results.py step 5 and exploratory_two_of_three.talk_counts(). Facets (aspect, aspect2, stance,
basis, decision, implementation, modality) are each the value of at least 2 models, else empty. Offline, no model call.

Written 27 Nov 2026 in a cloud session and kept in the project folder; committed 30 Nov 2026 after audit A7b, unchanged in
what it computes (it reproduces OWN_TALK_UNITS_2026-11-27.csv, SHA-256 7c3e19ed1b71..., byte for byte).
The output holds full unit text (for route D the machine translation), so it must lie OUTSIDE the repository.

usage: python3 scripts/site/export_own_talk.py --runs RUNS_c --units UNITS_v13e --out OWN_TALK_UNITS.csv
  --runs   the unzipped PROD_RUNS_FINAL_2026-11-24c.zip (folders runs/ and records/)
  --units  the unzipped CBDC_UNITS_v13e_2026-11-23.zip (folder CBDC_UNITS_v13e)
"""
import argparse, collections, csv, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap = argparse.ArgumentParser(); ap.add_argument("--runs", required=True); ap.add_argument("--units", required=True); ap.add_argument("--out", required=True)
a = ap.parse_args()
RUNS, UNITS, OUT = (os.path.abspath(x) for x in (a.runs, a.units, a.out))
if OUT.startswith(R + os.sep): raise SystemExit("--out is inside the repository; the export holds full unit text")
sys.path[:0] = [os.path.join(R, "scripts", "units")]
import select_candidates as sc
MODELS = {"Claude": "claude", "Sol": "sol62", "DeepSeek": "deepseek"}
def labels(stage, k):
    lab = {}
    for l in open(os.path.join(RUNS, "runs", f"PROD_{stage}_{k}", "ATTEMPTS.jsonl"), encoding="utf-8"):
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
def maj(xs):
    c = collections.Counter(x for x in xs if x not in (None, ""))
    if not c: return None
    v, n = c.most_common(1)[0]
    return v if n >= 2 else None
FIELDS = ("aspect", "aspect2", "stance", "basis", "decision", "implementation", "modality")
cols = ["project", "doc_key", "page_index", "unit_id", "aspect", "voice", "basis", "decision", "text",
        "aspect2", "stance", "implementation", "modality", "stratum", "relevance_votes", "voice_votes", "facet_models"]
manifest = os.path.join(R, "data/units/UNITS_MANIFEST_2026-11-23b.csv")
n = 0
with open(OUT, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, cols); w.writeheader()
    for d in csv.DictReader(open(manifest, encoding="utf-8")):
        if d["stratum"] != "evidence": continue
        p, k = d["project"], d["doc_key"]
        cf = os.path.join(UNITS, k + ".candidates.csv")
        cand = {r["unit_id"]: r for r in csv.DictReader(open(cf, encoding="utf-8"))} if os.path.exists(cf) else {}
        for u in csv.DictReader(open(os.path.join(UNITS, k + ".units.csv"), encoding="utf-8")):
            uid = u["unit_id"]
            if uid not in cand: continue
            hit = bool(sc.BROAD.search(re.sub(r"\[[^\]\n]{1,120}\]", " ", u["text"])))
            if sc.excluded(u["text"], int(u["n_words"]), hit): continue
            rl = [L1[m].get(uid) for m in MODELS]
            if maj(rl) != "R": continue
            l2 = {m: L2[m].get(uid) or {} for m in MODELS}
            vo = [l2[m].get("voice") for m in MODELS]
            if maj(vo) != "OWN": continue
            own = [m for m in MODELS if l2[m].get("voice") == "OWN"]
            row = {f: maj([l2[m].get(f) for m in MODELS]) or "" for f in FIELDS}
            cs = cand[uid]
            row.update(project=p, doc_key=k, page_index=u["page"], unit_id=uid, voice="OWN", text=u["text"],
                       stratum=cs.get("stratum") or cs.get("kind") or "",
                       relevance_votes=" ".join(f"{m}:{x or '-'}" for m, x in zip(MODELS, rl)),
                       voice_votes=" ".join(f"{m}:{x or '-'}" for m, x in zip(MODELS, vo)),
                       facet_models=" ".join(own))
            w.writerow(row); n += 1
print(n, "units ->", OUT)
