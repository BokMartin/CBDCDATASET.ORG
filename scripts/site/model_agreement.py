#!/usr/bin/env python3
"""Where the three models agree and where they do not (MB, 5 Dec 2026).

Reads the website results (site/assets/results.json and results_corroborate.json, written by build_results_site.py) and
classifies every project and cell by how the three models' values relate. The classification is the vote of
scripts/exploratory_two_of_three.py (ADR-021 D1), so the labels here and in the research tables cannot differ:

  all3         all three models give the same value                            ("3 of 3")
  two_silent   two give the same value, the third gives none                   ("2 of 3, third has no value")
  two_differs  two give the same value, the third gives another one            ("2 of 3, third differs")
  one          one model gives a value, the other two give none                ("one model only")
  split        two or three models give values and no two of them agree        ("no majority (values differ)")
  none         no model gives a value                                           ("no value")

Soft agreement (the main reading) keeps a value for all3, two_silent and two_differs; hard agreement only for all3.

Writes
  site/assets/agreement<S>.json   what the agreement page and the home page draw (S = "" or "_corroborate", the staff switch)
  site/data/model_agreement<S>.csv  one row per project and cell: each model's value, the class, the soft and hard values
  --figures DIR                   PNG figures (300 dpi) and a CSV per figure; needs matplotlib and numpy. The figures of the
                                  paper are no longer these: since 6 Dec 2026 they are taken from site/figures.html by
                                  scripts/site/capture_figures.js, so that they match the website

  --check   fail if the JSON or CSV files differ from what the results files give (run in CI)

The script reads only files in the repository, calls no model and costs nothing. Every figure can be rebuilt with
  python scripts/site/model_agreement.py --figures <folder>
"""
import argparse
import collections
import csv
import hashlib
import io
import json
import math
import os
import sys
import textwrap

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import exploratory_two_of_three as x2  # noqa: E402

SITE = os.path.join(ROOT, "site")
SUFFIXES = ["", "_corroborate"]
MODELS = [("claude", "Claude"), ("sol62", "GPT"), ("deepseek", "DeepSeek")]
X2_NAME = {"claude": "Claude", "sol62": "Sol", "deepseek": "DeepSeek"}  # model names inside exploratory_two_of_three
CELLS = ["F1", "F2", "F4", "F7", "F8", "F9", "F10", "F3"]
HEAD = {"F1": "Central bank sees who pays", "F2": "Intermediary sees who pays", "F4": "Private offline mode",
        "F7": "Low-identity route", "F8": "ID needed for a wallet", "F9": "Re-identification process",
        "F10": "Programmable restrictions", "F3": "Lawful access route"}
PROT = {"F1": "no", "F2": "no", "F4": "yes", "F7": "yes", "F8": "no", "F9": "no", "F10": "no"}
CLASSES = [  # key, label of exploratory_two_of_three.vote, label shown
    ("all3", "3 of 3", "All three agree"),
    ("two_silent", "2 of 3, third has no value", "Two agree, third gives no value"),
    ("two_differs", "2 of 3, third differs", "Two agree, third differs"),
    ("one", "one model only", "One model only"),
    ("split", "no majority (values differ)", "Values differ, no majority"),
    ("none", "no value", "No model gives a value"),
]
BY_X2 = {c[1]: c[0] for c in CLASSES}
LABEL = {c[0]: c[2] for c in CLASSES}
SOFT = ("all3", "two_silent", "two_differs")
PAIRS = [("claude", "sol62"), ("claude", "deepseek"), ("sol62", "deepseek")]
GROUPS = [("core", ("T1", "T2"), "Core projects (T1, T2)"), ("t3", ("T3",), "Exploratory projects (T3)")]
# colours: blues for a majority, amber and brick for contradictions, lavender for a lone value (checked for colour-vision
# deficiency with the dataviz validator); the same values are in site/assets/agreement.js
COL = {"all3": "#1f4e89", "two_silent": "#6f9fd8", "two_differs": "#e8a33d", "one": "#cdc3e6", "split": "#b4432c",
       "none": "#f3f1ec"}
MODEL_COL = {"claude": "#c2652f", "sol62": "#2f7d6d", "deepseek": "#4a5fc1"}


def model_value(m):
    """The value a model gives in results.json, with an adopted exclusion of offline as 'n.a.' (as the vote reads it)."""
    v = (m or {}).get("v") or ""
    if v: return v.strip().lower()
    return x2.NA if ((m or {}).get("es") or "").strip().lower() == x2.NA else ""


def classify(cell):
    """(class, soft value, hard value, values in model order) of one cell of results.json."""
    by = {}
    for k, _ in MODELS:
        v = model_value(cell["models"].get(k))
        by[X2_NAME[k]] = {"c": {"value": "" if v == x2.NA else v, "evidence_state": x2.NA if v == x2.NA else ""}}
    v2, lab, _ = x2.vote(by, "c", need=2)
    v3, _, _ = x2.vote(by, "c", need=3)
    return BY_X2[lab], v2, v3, [model_value(cell["models"].get(k)) for k, _ in MODELS]


def direction(f, v):
    """more / less privacy for the seven index cells, route for F3, '' for no value."""
    if not v: return ""
    if f == "F3": return "none_stated" if v == "none_stated" else "route"
    if v == x2.NA: return "na"
    return "more" if v == PROT.get(f) else "less"


def build(R):
    projects, rows = [], []
    for p in R["projects"]:
        if p.get("masked"): continue
        cells, cnt = {}, collections.Counter()
        for f in CELLS:
            c = p["cells"][f]
            k, v2, v3, vals = classify(c)
            cnt[k] += 1
            cells[f] = {"c": k, "v": vals, "soft": v2, "hard": v3}
            rows.append([p["id"], p["name"], p["tier"], f, HEAD[f]] + vals + [k, LABEL[k], v2, v3])
        given = len(CELLS) - cnt["none"]
        projects.append({"id": p["id"], "name": p["name"], "tier": p["tier"], "cells": cells,
                         "counts": {k: cnt[k] for k, _, _ in CLASSES}, "given": given,
                         "soft": sum(cnt[k] for k in SOFT), "hard": cnt["all3"],
                         "index": {"maj": p["index"]["maj"], "strict": p["index"]["strict"],
                                   "models": p["index"].get("models", {})}})
    agg = {}
    for g, tiers, glabel in GROUPS:
        ps = [p for p in projects if p["tier"] in tiers]
        byq = {f: {k: sum(1 for p in ps if p["cells"][f]["c"] == k) for k, _, _ in CLASSES} for f in CELLS}
        bym = {}
        for i, (m, _) in enumerate(MODELS):
            d = collections.Counter()
            for p in ps:
                for f in CELLS: d[direction(f, p["cells"][f]["v"][i]) or "nothing"] += 1
            bym[m] = dict(d)
        pairs = []
        for a, b in PAIRS:
            ia, ib = [m for m, _ in MODELS].index(a), [m for m, _ in MODELS].index(b)
            per = {}
            for f in CELLS + ["all"]:
                fs = CELLS if f == "all" else [f]
                k = collections.Counter()
                for p in ps:
                    for ff in fs:
                        va, vb = p["cells"][ff]["v"][ia], p["cells"][ff]["v"][ib]
                        k["same" if va and va == vb else "differ" if va and vb else "one" if (va or vb) else "neither"] += 1
                per[f] = dict(same=k["same"], differ=k["differ"], one=k["one"], neither=k["neither"])
            pairs.append({"a": a, "b": b, "by_cell": per})
        agg[g] = {"label": glabel, "n": len(ps), "by_question": byq, "by_model": bym, "pairs": pairs}
    return projects, rows, agg


def payload(R, src_name, src_bytes):
    projects, rows, agg = build(R)
    out = {"meta": {"status": R["meta"].get("status", ""), "source": src_name,
                    "source_sha256": hashlib.sha256(src_bytes).hexdigest(),
                    "staff": (R["meta"].get("staff") or {}).get("reading", "issuer"),
                    "models": [[k, n] for k, n in MODELS], "cells": CELLS, "heads": HEAD, "protective": PROT,
                    "classes": [[k, LABEL[k]] for k, _, _ in CLASSES], "soft": list(SOFT), "colours": COL,
                    "built_by": "scripts/site/model_agreement.py"},
           "projects": projects, "groups": agg}
    header = ["project_id", "project", "tier", "cell", "question"] + ["value_" + n.lower() for _, n in MODELS] + \
             ["agreement", "agreement_label", "value_soft_2of3", "value_hard_3of3"]
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(header); w.writerows(rows)
    return json.dumps(out, ensure_ascii=False, separators=(",", ":")), buf.getvalue(), out


def targets(suffix):
    return (os.path.join(SITE, "assets", "results%s.json" % suffix), os.path.join(SITE, "assets", "agreement%s.json" % suffix),
            os.path.join(SITE, "data", "model_agreement%s.csv" % suffix))


# ---------------------------------------------------------------------------------------------------------------- figures
def topo_features(path, keep):
    """Polygons of the world-atlas TopoJSON (site/assets/vendor/countries-50m.json) as lists of (lon, lat) rings."""
    T = json.load(open(path, encoding="utf-8"))
    sx, sy = T["transform"]["scale"]; tx, ty = T["transform"]["translate"]
    arcs = []
    for a in T["arcs"]:
        x = y = 0; pts = []
        for dx, dy in a:
            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)

    def ring(ix):
        pts = []
        for i in ix:
            seg = arcs[i] if i >= 0 else arcs[~i][::-1]
            pts.extend(seg if not pts else seg[1:])
        return pts
    feats = {}
    for g in T["objects"]["countries"]["geometries"]:
        gid = g.get("id")
        if gid is None or gid == "010": continue
        polys = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]] if g["type"] == "Polygon" else []
        feats[gid] = [[ring(r) for r in poly] for poly in polys]
    return feats


def _clip(ring, keep):
    """Sutherland-Hodgman clip of a (lon, lat) ring against one vertical line; keep(lon) says which side stays."""
    out = []
    for i in range(len(ring)):
        a, b = ring[i - 1], ring[i]
        ka, kb = keep(a[0]), keep(b[0])
        if ka != kb:
            edge = 180.0 if (a[0] > 180) or (b[0] > 180) else -180.0
            t = (edge - a[0]) / (b[0] - a[0])
            out.append((edge, a[1] + t * (b[1] - a[1])))
        if kb: out.append(b)
    return out


def split_antimeridian(ring):
    """A ring whose longitudes jump across +-180 becomes the pieces left inside [-180, 180] after unwrapping."""
    if not any(abs(ring[i][0] - ring[i - 1][0]) > 180 for i in range(1, len(ring))): return [ring]
    u = [ring[0]]
    for lon, lat in ring[1:]:
        prev = u[-1][0]
        while lon - prev > 180: lon -= 360
        while prev - lon > 180: lon += 360
        u.append((lon, lat))
    pieces = []
    for shift in (-360, 0, 360):
        r = [(x + shift, y) for x, y in u]
        r = _clip(r, lambda x: x >= -180)
        r = _clip(r, lambda x: x <= 180) if r else r
        if len(r) >= 3: pieces.append(r)
    return pieces


def equal_earth(lon, lat):
    import numpy as np
    A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
    M = math.sqrt(3) / 2
    lam, phi = np.radians(lon), np.radians(lat)
    th = np.arcsin(M * np.sin(phi)); t2 = th * th; t6 = t2 ** 3
    x = 2 * math.sqrt(3) * lam * np.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1))
    y = th * (A1 + A2 * t2 + A3 * t6 + A4 * t6 * t2)
    return x, y


def orthographic(lon, lat, lon0, lat0):
    """Orthographic projection; points on the far side are pulled to the horizon so a ring stays closed."""
    import numpy as np
    lam, phi = np.radians(lon) - math.radians(lon0), np.radians(lat)
    p0 = math.radians(lat0)
    cosc = math.sin(p0) * np.sin(phi) + math.cos(p0) * np.cos(phi) * np.cos(lam)
    x = np.cos(phi) * np.sin(lam)
    y = math.cos(p0) * np.sin(phi) - math.sin(p0) * np.cos(phi) * np.cos(lam)
    back = cosc < 0
    r = np.hypot(x, y); r[r == 0] = 1
    x = np.where(back, x / r, x); y = np.where(back, y / r, y)
    return x, y, back


def figures(out_dir, data, projects_json, world_path, stem=""):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import Polygon, Patch, Circle
    from matplotlib.collections import PatchCollection
    import numpy as np
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 8.5, "axes.edgecolor": "#8a877f", "axes.linewidth": .6,
                         "xtick.color": "#4a4a46", "ytick.color": "#4a4a46", "axes.labelcolor": "#1d1d1b",
                         "font.style": "normal", "savefig.dpi": 300, "savefig.bbox": "tight", "savefig.pad_inches": .08})
    os.makedirs(out_dir, exist_ok=True)
    INK, MUTED, LAND, LINE, NOVAL = "#1d1d1b", "#76756f", "#ebe8e1", "#ffffff", "#a8a397"
    P = data["projects"]; G = data["groups"]
    note = ("Exploratory: values of three language models (Claude, GPT, DeepSeek), not checked by the authors against the "
            "sources." + (" Staff research counts as issuer evidence." if data["meta"]["staff"] == "issuer" else
                          " Staff research corroborates only (frozen rule)."))
    written = []

    def wrap_note(t):
        return "\n".join(textwrap.wrap(t, 175))

    def save(fig, name, rows=None, header=None):
        f = os.path.join(out_dir, stem + name)
        fig.savefig(f + ".png", facecolor="white"); plt.close(fig); written.append(f + ".png")
        if rows is not None:
            with open(f + ".csv", "w", newline="", encoding="utf-8") as fh:
                w = csv.writer(fh); w.writerow(header); w.writerows(rows)
            written.append(f + ".csv")

    def order(ps):
        return sorted(ps, key=lambda p: ({"T1": 0, "T2": 1, "T3": 2}[p["tier"]], p["name"]))  # tier and name, as the site lists them

    # ---- maps
    feats = topo_features(world_path, None)
    PJ = {p["code"]: p for p in projects_json["projects"]}
    byp = {p["id"]: p for p in P}

    def share(p, key):
        return None if not p or not p["given"] else p[key] / p["given"]
    BINS = [(0, .2, "#dbe7f5"), (.2, .4, "#b2cbea"), (.4, .6, "#7ea6d9"), (.6, .8, "#4878bd"), (.8, 1.0001, "#1f4e89")]

    def bincol(s):
        if s is None: return NOVAL
        for lo, hi, c in BINS:
            if lo <= s < hi: return c
        return BINS[-1][2]

    def draw_map(ax, proj, colour_of, small_r, flatmap=False):
        land, mine, centers = [], {}, {}
        for gid, polys in feats.items():
            code = next((c for c, p in PJ.items() if p.get("frame") and gid in p["geo"]), None)
            for poly in polys:
                for k, ring0 in enumerate(poly):
                    for ring in (split_antimeridian(ring0) if flatmap else [ring0]):
                        if len(ring) < 3: continue
                        a = np.array(ring)
                        xs, ys, back = proj(a[:, 0], a[:, 1])
                        if back is not None and back.all(): continue  # on the far side of a globe
                        pts = np.column_stack([xs, ys])
                        col = colour_of(code) if code else LAND
                        patch = Polygon(pts, closed=True, facecolor=col if k == 0 else "white", edgecolor=LINE, linewidth=.25)
                        (mine.setdefault(code, []) if code else land).append(patch)
                        if code and k == 0 and (back is None or not back.any()):
                            area = abs(np.dot(pts[:, 0], np.roll(pts[:, 1], 1)) - np.dot(pts[:, 1], np.roll(pts[:, 0], 1))) / 2
                            if area > centers.get(code, (0, None, None))[0]: centers[code] = (area, pts[:, 0].mean(), pts[:, 1].mean())
        ax.add_collection(PatchCollection(land, match_original=True, zorder=1))
        for code, ps in mine.items(): ax.add_collection(PatchCollection(ps, match_original=True, zorder=2))
        # projects too small to see on the map get a marker
        for code, (area, cx, cy) in centers.items():
            if code != "EU" and area < small_r and (flatmap or math.hypot(cx, cy) < .9):
                ax.add_patch(Circle((cx, cy), radius=.022 if small_r > .0005 else .03, facecolor=colour_of(code), edgecolor=INK,
                                    linewidth=.4, zorder=4))

    def flat(lon, lat):
        x, y = equal_earth(np.asarray(lon), np.asarray(lat))
        return x, y, None

    def world(ax, colour_of):
        ax.set_aspect("equal"); ax.axis("off")
        t = np.linspace(-90, 90, 181)
        ox, oy = equal_earth(np.r_[np.full_like(t, -180), np.full_like(t, 180)[::-1]], np.r_[t, t[::-1]])
        ax.fill(ox, oy, color="#f4f7f9", zorder=0, linewidth=0)
        draw_map(ax, flat, colour_of, .0009, True)
        ax.set_xlim(-2.72, 2.72); ax.set_ylim(-1.0, 1.33)  # Antarctica is not drawn

    def map_figure(key, title, name):
        fig = plt.figure(figsize=(7.2, 3.75))
        ax = fig.add_axes([0, .1, 1, .78])
        world(ax, lambda c: bincol(share(byp.get(c), key)))
        h = [Patch(facecolor=c, edgecolor="none", label="%d to %d%%" % (lo * 100, min(hi, 1) * 100)) for lo, hi, c in BINS]
        h.append(Patch(facecolor=NOVAL, edgecolor="none", label="no model gives a value"))
        h.append(Patch(facecolor=LAND, edgecolor="none", label="outside the 44 projects"))
        fig.legend(handles=h, loc="lower center", frameon=False, fontsize=6.8, ncol=7, bbox_to_anchor=(.5, .045), handlelength=1.2, columnspacing=1)
        fig.text(.01, .985, title, fontsize=10.5, fontweight="bold", color=INK, va="top")
        fig.text(.01, .935, ("Of the eight design questions a model answers for a project, the share where at least two models give the same value"
                             if key == "soft" else "Of the eight design questions a model answers for a project, the share where all three models give the same value"),
                 fontsize=7.3, color=MUTED, va="top")
        fig.text(.01, .005, wrap_note(note + " Small territories are drawn as dots; the euro area is one project."), fontsize=6, color=MUTED, va="bottom")
        rows = [[p["id"], p["name"], p["tier"], p["given"], p[key], round(share(p, key), 4) if p["given"] else ""] for p in order(P)]
        save(fig, name, rows, ["project_id", "project", "tier", "questions_with_any_value", "questions_" + key + "_agreement", "share"])

    map_figure("soft", "Where the three models agree", "fig1_map_agreement_soft")
    map_figure("hard", "Where all three models agree", "fig1b_map_agreement_hard")

    # globe views (3D look): Europe and Africa, the Americas, Asia and the Pacific
    fig, axes = plt.subplots(1, 3, figsize=(7.2, 2.75))
    for ax, (lon0, lat0, lab) in zip(axes, [(15, 30, "Europe and Africa"), (-75, 10, "The Americas"), (105, 15, "Asia and the Pacific")]):
        ax.set_aspect("equal"); ax.axis("off")
        ax.add_patch(Circle((0, 0), 1, facecolor="#eef3f7", edgecolor="#9fb3c4", linewidth=.6, zorder=0))
        draw_map(ax, lambda lo, la: orthographic(lo, la, lon0, lat0), lambda c: bincol(share(byp.get(c), "soft")), .0006)
        ax.set_xlim(-1.03, 1.03); ax.set_ylim(-1.03, 1.03)
        ax.set_title(lab, fontsize=8, color=INK, pad=2)
    h = [Patch(facecolor=c, label="%d to %d%%" % (lo * 100, min(hi, 1) * 100)) for lo, hi, c in BINS] + [Patch(facecolor=NOVAL, label="no value")]
    fig.legend(handles=h, loc="lower center", ncol=6, frameon=False, fontsize=6.8, bbox_to_anchor=(.5, -.04))
    fig.suptitle("Where at least two of the three models agree, share of the questions with a value", fontsize=9, fontweight="bold", y=.97)
    save(fig, "fig1c_globe_agreement_soft")

    # ---- heatmap: project x question, agreement class
    ps = order(P)
    fig, ax = plt.subplots(figsize=(7.2, 0.155 * len(ps) + 1.5))
    for i, p in enumerate(ps):
        for j, f in enumerate(CELLS):
            k = p["cells"][f]["c"]
            ax.add_patch(plt.Rectangle((j + .04, i + .06), .92, .88, facecolor=COL[k], edgecolor="#c9c5bb" if k == "none" else "none", linewidth=.4))
            if k in SOFT:
                v = p["cells"][f]["soft"]
                d = direction(f, v)
                sym = {"more": "+", "less": "–", "route": "R", "none_stated": "0", "na": "n"}.get(d, "")
                ax.text(j + .5, i + .52, sym, ha="center", va="center", fontsize=6.5, color="white" if k == "all3" else INK, fontweight="bold")
    ax.set_xlim(0, len(CELLS)); ax.set_ylim(len(ps), 0)
    ax.set_xticks([j + .5 for j in range(len(CELLS))]); ax.set_xticklabels([f + "\n" + "\n".join(textwrap.wrap(HEAD[f], 13)) for f in CELLS], fontsize=6.4)
    ax.xaxis.tick_top()
    ax.set_yticks([i + .5 for i in range(len(ps))]); ax.set_yticklabels(["%s  %s" % (p["name"], p["tier"]) for p in ps], fontsize=6.6)
    ax.tick_params(length=0)
    for s in ax.spines.values(): s.set_visible(False)
    cut = sum(1 for p in ps if p["tier"] != "T3")
    ax.axhline(cut, color=INK, linewidth=.8)
    ax.text(len(CELLS) + .1, cut - .2, "core above, T3 below", fontsize=6, color=MUTED, va="bottom")
    h = [Patch(facecolor=COL[k], edgecolor="#c9c5bb" if k == "none" else "none", label=LABEL[k]) for k, _, _ in CLASSES]
    ax.legend(handles=h, loc="upper center", bbox_to_anchor=(.45, -.005), ncol=3, frameon=False, fontsize=6.8)
    ax.text(-.3, -.075, wrap_note("Signs give the value that at least two models agree on: + more privacy, – less privacy, R a lawful access route (F3), 0 none stated. " + note),
            fontsize=6, color=MUTED, va="top", transform=ax.transAxes)
    rows = [[p["id"], p["name"], p["tier"]] + [p["cells"][f]["c"] for f in CELLS] for p in ps]
    save(fig, "fig2_agreement_by_project_and_question", rows, ["project_id", "project", "tier"] + CELLS)

    # ---- model values side by side: for each project and question three squares
    fig, ax = plt.subplots(figsize=(7.2, 0.155 * len(ps) + 1.6))
    VC = {"more": "#2470c9", "less": "#e5663a", "route": "#8a6fb8", "none_stated": "#b9b4a8", "na": "#b9b4a8", "": "#ffffff"}
    for i, p in enumerate(ps):
        for j, f in enumerate(CELLS):
            for m in range(3):
                v = p["cells"][f]["v"][m]
                ax.add_patch(plt.Rectangle((j + .06 + m * .3, i + .1), .27, .8, facecolor=VC[direction(f, v)],
                                           edgecolor="#cfcabe" if not v else "none", linewidth=.35))
            if i == 0:
                for m, l in enumerate("CGD"): ax.text(j + .195 + m * .3, -.12, l, ha="center", va="bottom", fontsize=5.5, color=MUTED)
            if p["cells"][f]["c"] in ("two_differs", "split"):
                ax.add_patch(plt.Rectangle((j + .02, i + .03), .96, .94, facecolor="none", edgecolor=INK, linewidth=.7))
    ax.set_xlim(0, len(CELLS)); ax.set_ylim(len(ps), 0)
    ax.set_xticks([j + .5 for j in range(len(CELLS))]); ax.set_xticklabels([f + "\n" + "\n".join(textwrap.wrap(HEAD[f], 13)) for f in CELLS], fontsize=6.4)
    ax.xaxis.tick_top(); ax.tick_params(length=0)
    ax.set_yticks([i + .5 for i in range(len(ps))]); ax.set_yticklabels(["%s  %s" % (p["name"], p["tier"]) for p in ps], fontsize=6.6)
    for s in ax.spines.values(): s.set_visible(False)
    ax.axhline(cut, color=INK, linewidth=.8)
    h = [Patch(facecolor=VC["more"], label="more privacy"), Patch(facecolor=VC["less"], label="less privacy"),
         Patch(facecolor=VC["route"], label="lawful access route (F3)"), Patch(facecolor=VC["none_stated"], label="no access route stated (F3)"),
         Patch(facecolor="white", edgecolor="#cfcabe", label="no value"), Patch(facecolor="none", edgecolor=INK, label="models contradict")]
    ax.legend(handles=h, loc="upper center", bbox_to_anchor=(.45, -.005), ncol=3, frameon=False, fontsize=6.8)
    ax.text(-.3, -.075, wrap_note("Each cell holds three squares, left to right Claude (C), GPT (G) and DeepSeek (D). " + note), fontsize=6, color=MUTED, va="top", transform=ax.transAxes)
    rows = [[p["id"], p["name"], p["tier"], f] + p["cells"][f]["v"] + [p["cells"][f]["c"]] for p in ps for f in CELLS]
    save(fig, "fig3_model_values_side_by_side", rows, ["project_id", "project", "tier", "cell", "claude", "gpt", "deepseek", "agreement"])

    # ---- agreement by question, core and T3
    fig, axes = plt.subplots(1, 2, figsize=(7.2, 3.0), sharey=True)
    rows = []
    for ax, (g, _, glabel) in zip(axes, GROUPS):
        bq = G[g]["by_question"]; n = G[g]["n"]
        for j, f in enumerate(CELLS):
            left = 0
            for k, _, _ in CLASSES:
                w = bq[f][k]
                if w:
                    ax.barh(j, w, left=left, color=COL[k], edgecolor="white", linewidth=1, height=.72)
                    if w >= 2: ax.text(left + w / 2, j, str(w), ha="center", va="center", fontsize=6.3, color="white" if k in ("all3", "split") else INK)
                left += w
                rows.append([g, f, k, w])
        ax.set_xlim(0, n); ax.set_title("%s, %d projects" % (glabel, n), fontsize=8, loc="left", color=INK)
        ax.set_yticks(range(len(CELLS))); ax.set_yticklabels(["%s %s" % (f, HEAD[f]) for f in CELLS], fontsize=7)
        ax.tick_params(length=0); ax.set_xticks([])
        for s in ax.spines.values(): s.set_visible(False)
    axes[0].invert_yaxis()
    h = [Patch(facecolor=COL[k], edgecolor="#c9c5bb" if k == "none" else "none", label=LABEL[k]) for k, _, _ in CLASSES]
    fig.legend(handles=h, loc="lower center", ncol=3, frameon=False, fontsize=6.8, bbox_to_anchor=(.55, -.1))
    fig.suptitle("How the three models agree, by design question", fontsize=9.5, fontweight="bold", x=.01, ha="left", y=1.02)
    fig.text(.01, -.16, wrap_note(note), fontsize=6, color=MUTED)
    save(fig, "fig4_agreement_by_question", rows, ["group", "cell", "agreement", "projects"])

    # ---- what each model reports
    fig, axes = plt.subplots(1, 2, figsize=(7.2, 2.1), sharey=True)
    DC = [("more", "more privacy", "#2470c9"), ("less", "less privacy", "#e5663a"), ("route", "lawful access route (F3)", "#8a6fb8"),
          ("none_stated", "no access route stated (F3)", "#b9b4a8"), ("nothing", "no value", "#f3f1ec")]
    rows = []
    for ax, (g, _, glabel) in zip(axes, GROUPS):
        bm = G[g]["by_model"]; tot = G[g]["n"] * len(CELLS)
        for i, (m, mn) in enumerate(MODELS):
            left = 0
            for k, lab, c in DC:
                w = bm[m].get(k, 0)
                if w:
                    ax.barh(i, w, left=left, color=c, edgecolor="white", linewidth=1, height=.66)
                    if w >= 6: ax.text(left + w / 2, i, str(w), ha="center", va="center", fontsize=6.3, color="white" if k in ("more", "less", "route") else INK)
                left += w
                rows.append([g, mn, k, w])
        ax.set_xlim(0, tot); ax.set_xticks([]); ax.tick_params(length=0)
        ax.set_yticks(range(3)); ax.set_yticklabels([n for _, n in MODELS])
        ax.set_title("%s, %d cells" % (glabel, tot), fontsize=8, loc="left")
        for s in ax.spines.values(): s.set_visible(False)
    axes[0].invert_yaxis()
    fig.legend(handles=[Patch(facecolor=c, edgecolor="#c9c5bb" if k == "nothing" else "none", label=l) for k, l, c in DC],
               loc="lower center", ncol=5, frameon=False, fontsize=6.6, bbox_to_anchor=(.53, -.13))
    fig.suptitle("What each model reports, cells of eight design questions", fontsize=9.5, fontweight="bold", x=.01, ha="left", y=1.04)
    fig.text(.01, -.22, wrap_note(note), fontsize=6, color=MUTED)
    save(fig, "fig5_values_by_model", rows, ["group", "model", "value", "cells"])

    # ---- pairs of models: same value, different values, only one of the two answers
    PC = [("same", "same value", "#1f4e89"), ("differ", "different values", "#b4432c"), ("one", "only one of the two gives a value", "#cdc3e6"),
          ("neither", "neither gives a value", "#f3f1ec")]
    fig, axes = plt.subplots(1, 2, figsize=(7.2, 1.75), sharey=True)
    rows = []
    for ax, (g, _, glabel) in zip(axes, GROUPS):
        for i, pr in enumerate(G[g]["pairs"]):
            d = pr["by_cell"]["all"]; tot = sum(d.values()); left = 0
            for k, lab, c in PC:
                w = d[k]
                if w:
                    ax.barh(i, w, left=left, color=c, edgecolor="white", linewidth=1, height=.64)
                    if w >= 7: ax.text(left + w / 2, i, str(w), ha="center", va="center", fontsize=6.3, color="white" if k in ("same", "differ") else INK)
                left += w
            both = d["same"] + d["differ"]
            ax.text(tot * 1.01, i, "%d%%" % round(100 * d["same"] / both) if both else "", va="center", fontsize=6.5, color=INK)
            for f in CELLS + ["all"]:
                e = pr["by_cell"][f]
                rows.append([g, dict(MODELS)[pr["a"]], dict(MODELS)[pr["b"]], f, e["same"], e["differ"], e["one"], e["neither"]])
        ax.set_xlim(0, G[g]["n"] * len(CELLS) * 1.09); ax.set_xticks([]); ax.tick_params(length=0)
        ax.set_yticks(range(3)); ax.set_yticklabels(["%s and %s" % (dict(MODELS)[a], dict(MODELS)[b]) for a, b in PAIRS], fontsize=7)
        ax.set_title("%s, %d cells" % (glabel, G[g]["n"] * len(CELLS)), fontsize=8, loc="left")
        for sp in ax.spines.values(): sp.set_visible(False)
    axes[0].invert_yaxis()
    fig.legend(handles=[Patch(facecolor=c, edgecolor="#c9c5bb" if k == "neither" else "none", label=l) for k, l, c in PC],
               loc="lower center", ncol=4, frameon=False, fontsize=6.6, bbox_to_anchor=(.53, -.14))
    fig.suptitle("Pairs of models: when both give a value, they mostly give the same one", fontsize=9.5, fontweight="bold", x=.01, ha="left", y=1.06)
    fig.text(.01, -.28, wrap_note("The percentage at the end of each bar is the share of the same value among the cells where both models give one. The CSV has the counts for each design question. " + note), fontsize=6, color=MUTED)
    save(fig, "fig6_pairwise_agreement", rows, ["group", "model_a", "model_b", "cell", "same", "differ", "only_one", "neither"])

    # ---- privacy index per project: soft reading interval and each model's interval
    fig, ax = plt.subplots(figsize=(7.2, 0.16 * len(ps) + 1.2))
    rows = []
    for i, p in enumerate(ps):
        lo, hi = p["index"]["maj"]
        ax.plot([lo, hi], [i, i], color="#9fb3c4", linewidth=4.5, solid_capstyle="round", zorder=1)
        for m, (mk, mn) in enumerate(MODELS):
            iv = p["index"]["models"].get(mk)
            if not iv: continue
            ax.plot([(iv[0] + iv[1]) / 2], [i + (m - 1) * .22], marker="o", markersize=3.4, color=MODEL_COL[mk], zorder=3, linestyle="none")
            rows.append([p["id"], p["name"], p["tier"], mn, iv[0], iv[1]])
        rows.append([p["id"], p["name"], p["tier"], "two of three", lo, hi])
    ax.set_yticks(range(len(ps))); ax.set_yticklabels(["%s  %s" % (p["name"], p["tier"]) for p in ps], fontsize=6.6)
    ax.set_ylim(len(ps) - .4, -.6); ax.set_xlim(-.02, 1.02)
    ax.axhline(cut - .5, color=INK, linewidth=.6)
    ax.grid(axis="x", color="#e2dfd7", linewidth=.5); ax.set_axisbelow(True)
    ax.set_xlabel("Stated-design privacy index, 0 (less privacy) to 1 (more privacy)")
    ax.xaxis.set_label_position("top"); ax.xaxis.tick_top()
    for s in ("right", "bottom", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(length=0)
    h = [plt.Line2D([], [], color="#9fb3c4", linewidth=4.5, label="interval, two of three models")] + \
        [plt.Line2D([], [], marker="o", color=MODEL_COL[k], linestyle="none", markersize=4, label="%s alone, midpoint" % n) for k, n in MODELS]
    ax.legend(handles=h, loc="upper center", bbox_to_anchor=(.45, -.005), ncol=4, frameon=False, fontsize=6.8)
    ax.text(-.3, -.06, wrap_note("An open question counts 0 for the lower and 1 for the upper bound, so the index is an interval. " + note), fontsize=6, color=MUTED, va="top", transform=ax.transAxes)
    save(fig, "fig7_index_by_project_and_model", rows, ["project_id", "project", "tier", "reading", "index_lower", "index_upper"])

    # ---- world map of the index midpoint (soft reading)
    IXB = [(0, .2, "#b5523b"), (.2, .4, "#de8f6e"), (.4, .6, "#e9e1c9"), (.6, .8, "#7fb89b"), (.8, 1.01, "#1f6f50")]

    def ixcol(c):
        p = byp.get(c)
        if not p: return NOVAL
        mid = sum(p["index"]["maj"]) / 2
        return next(col for lo, hi, col in IXB if lo <= mid < hi)
    fig = plt.figure(figsize=(7.2, 3.75))
    ax = fig.add_axes([0, .1, 1, .78])
    world(ax, ixcol)
    h = [Patch(facecolor=c, label="%.1f to %.1f" % (lo, min(hi, 1))) for lo, hi, c in IXB] + [Patch(facecolor=LAND, label="outside the 44 projects")]
    fig.legend(handles=h, loc="lower center", frameon=False, fontsize=6.8, ncol=6, bbox_to_anchor=(.5, .045), handlelength=1.2)
    fig.text(.01, .985, "Stated-design privacy index, midpoint of the interval", fontsize=10.5, fontweight="bold", color=INK, va="top")
    fig.text(.01, .935, "Seven design questions, value where at least two of three models agree. Green more privacy, red less.", fontsize=7.3, color=MUTED, va="top")
    fig.text(.01, .005, wrap_note(note + " Small territories are drawn as dots; the euro area is one project."), fontsize=6, color=MUTED, va="bottom")
    save(fig, "fig8_map_index_soft", [[p["id"], p["name"], p["tier"]] + p["index"]["maj"] for p in order(P)],
         ["project_id", "project", "tier", "index_lower", "index_upper"])
    return written


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--check", action="store_true", help="fail if site/assets/agreement*.json or site/data/model_agreement*.csv are stale")
    ap.add_argument("--figures", help="folder for the PNG figures and their CSV (needs matplotlib)")
    ap.add_argument("--staff", choices=["issuer", "corroborate"], default="issuer", help="which results the figures draw")
    a = ap.parse_args()
    stale, made = [], {}
    for s in SUFFIXES:
        src, js, cs = targets(s)
        if not os.path.exists(src): continue
        b = open(src, "rb").read()
        j, c, obj = payload(json.loads(b), "site/assets/" + os.path.basename(src), b)
        made[s] = obj
        for path, text in ((js, j), (cs, c)):
            cur = open(path, encoding="utf-8").read() if os.path.exists(path) else None
            if cur != text:
                stale.append(os.path.relpath(path, ROOT))
                if not a.check:
                    with open(path, "w", encoding="utf-8", newline="") as fh: fh.write(text)
    if a.check:
        if stale:
            print("stale, run python scripts/site/model_agreement.py: " + ", ".join(stale)); return 1
        print("agreement files match the results files"); return 0
    for p in stale: print("wrote", p)
    if a.figures:
        obj = made["_corroborate" if a.staff == "corroborate" else ""]
        pj = json.load(open(os.path.join(SITE, "assets", "projects.json"), encoding="utf-8"))
        for f in figures(a.figures, obj, pj, os.path.join(SITE, "assets", "vendor", "countries-50m.json")):
            print("wrote", f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
