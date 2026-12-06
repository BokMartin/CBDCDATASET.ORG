/* Map page: D3 + TopoJSON, world geometry vendored (Natural Earth 1:50m via world-atlas). Reads site/assets/projects.json,
   site/assets/documents.json and, for the privacy index, site/assets/results.json (preliminary, marked as such), and for the
   legal basis site/assets/legal_basis.json. With ?static the controls are hidden (the figures of the paper, figures.html). */
(function () {
  "use strict";
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var W = 960, H = 500;
  var DOC_BINS = [[0, 0, "none yet"], [1, 2, "1 to 2"], [3, 4, "3 to 4"], [5, 7, "5 to 7 (T2 level)"], [8, 999, "8 or more (T1 level)"]];
  var DOC_COL = ["#e9e5da", "#c6dbef", "#85b6da", "#3d88c2", "#0f4d85"];
  // analysis tiers of 17 Nov 2026: T1 and T2 are the 16 core projects, T3 is exploratory (Registration A §1, ADR-012 D1)
  var TIER = { T1: ["T1 · core", "#0f4d85"], T2: ["T2 · core", "#3d88c2"], T3: ["T3 · exploratory, often unfinished CBDC research", "#e3b45c"] };
  S.tierLabel = function (t) { return (TIER[t] || [t])[0]; };

  Promise.all([S.get("assets/projects.json"), S.get("assets/documents.json"), S.get("assets/vendor/countries-50m.json"),
    S.get("assets/results.json").catch(function () { return null; }), S.get("assets/legal_basis.json").catch(function () { return null; })])
    .then(function (r) { init(r[0], r[1], r[2], r[3], r[4]); })
    .catch(function (e) { $("panel").innerHTML = "<p>Could not load the map (" + S.esc(e.message) + ").</p>"; });

  /* privacy index (MB 6 Dec 2026, Figure 3 of the paper): the midpoint of the interval of a core project, orange less privacy,
     blue more (the colours of the cells), a grey middle; hatched where three or fewer of the seven features have a value
     (interval wider than 0.5); T3 projects in a muted pattern, because most of their intervals span nearly 0 to 1. Checked
     for colour-vision deficiency with the dataviz validator, as the legal-basis colours below. */
  var IX_BINS = [[0, 0.2, "#b8461b"], [0.2, 0.4, "#f0a07a"], [0.4, 0.6, "#8f8b80"], [0.6, 0.8, "#86b3e6"], [0.8, 1.01, "#1f5fa8"]];
  var IX_WIDE = 3;  // at most this many of the seven features with a value: hatched
  /* legal basis (Figure 5 of the paper): is a CBDC-specific norm in force, in a bill, announced, not found, or do the models disagree */
  var LB_COL = { in_force: "#1f4e89", adopted_not_effective: "#2f6db3", bill: "#4f8fd6", proposal: "#4f8fd6", announced_intent: "#a3c4ee", none_found: "#8f8b80", not_determined: "#8f8b80", no_agreement: "#b4432c" };
  var LB_ORDER = ["in_force", "adopted_not_effective", "bill", "proposal", "announced_intent", "none_found", "not_determined", "no_agreement"];
  var LB_TXT = { in_force: "CBDC-specific norm in force", adopted_not_effective: "adopted, not yet in force", bill: "bill before the legislature", proposal: "proposal", announced_intent: "legislation announced", none_found: "no CBDC-specific norm found", not_determined: "not determined", no_agreement: "models disagree" };
  function init(PP, DD, world, RR, LB) {
    if (/[?&]static\b/.test(location.search)) document.documentElement.classList.add("static-map");
    var LBP = {}; if (LB) LB.projects.forEach(function (x) { LBP[x.project] = x; });
    var IX = {}; if (RR) RR.projects.forEach(function (x) { IX[x.id] = x; });
    if (RR) S.prelim(RR.meta);
    var RK = RR && RR.meta.rules ? RR.meta.rules[0].key : "maj", RLAB = RR && RR.meta.rules ? RR.meta.rules[0].label.toLowerCase() : "soft agreement: at least two of three models";
    var meta = PP.meta, projects = PP.projects, docs = DD.documents;
    var P = {}, byGeo = {};
    projects.forEach(function (p) { P[p.code] = p; p.geo.forEach(function (g) { byGeo[g] = p; }); });
    var frame = projects.filter(function (p) { return p.frame; });
    $("as-of").innerHTML = "<strong>Documents published up to 18 October 2026, corpus closed on 17 November 2026 (document list of " + meta.as_of + "); official status from the status table of " + meta.status_as_of + ", within the study's as-of date of 18 October 2026.</strong>" + (RR ? " The privacy index is exploratory. It keeps the values that at least two of three models agree on, and the authors have not checked them against the sources." : "");

    var years = [];
    frame.forEach(function (p) { Object.keys(p.ev_by_year).forEach(function (y) { years.push(+y); }); });
    var y0 = Math.min.apply(null, years), y1 = Math.max.apply(null, years);
    $("year").min = y0; $("year").max = y1; $("year").value = y1; $("year-out").textContent = y1;
    var FIRST = d3.scaleSequential(d3.interpolateYlGnBu).domain([y1 + 1, y0 - 2]);

    var state = { mode: "status", year: y1, sel: null };
    var h = new URLSearchParams(location.search);
    if (h.get("mode")) state.mode = h.get("mode");
    $("mode").value = state.mode;

    function pubsUpTo(p, y) { var n = 0; Object.keys(p.ev_by_year).forEach(function (k) { if (+k <= y) n += p.ev_by_year[k]; }); return n; }
    function bin(n) { for (var i = 0; i < DOC_BINS.length; i++) if (n >= DOC_BINS[i][0] && n <= DOC_BINS[i][1]) return i; return 0; }
    function colour(p) {
      if (state.mode === "status") return (S.STATUS[p.status] || S.STATUS.NA)[1];
      if (state.mode === "docs") return DOC_COL[bin(pubsUpTo(p, state.year))];
      if (state.mode === "tier") return (TIER[p.tier] || TIER.T3)[1];
      if (state.mode === "index") {
        var x = IX[p.code]; if (!x || x.masked || p.tier === "T3") return "url(#t3-muted)";
        var m = (x.index[RK][0] + x.index[RK][1]) / 2; for (var i = 0; i < IX_BINS.length; i++) if (m < IX_BINS[i][1]) return IX_BINS[i][2]; return DOC_COL[0];
      }
      if (state.mode === "legal") { var lb = LBP[p.code]; return lb ? LB_COL[lb.fields.specific_norm.value] || DOC_COL[0] : DOC_COL[0]; }
      return p.ev_years.length ? FIRST(p.ev_years[0]) : DOC_COL[0];
    }
    function label(p) {
      if (state.mode === "status") return (S.STATUS[p.status] || S.STATUS.NA)[0];
      if (state.mode === "docs") { var n = pubsUpTo(p, state.year); return n + " evidence publication" + (n === 1 ? "" : "s") + " up to " + state.year; }
      if (state.mode === "tier") return S.tierLabel(p.tier);
      if (state.mode === "index") { var x = IX[p.code]; if (x && x.masked) return "privacy index withheld until the authors' verification"; return x ? "privacy index " + x.index[RK][0].toFixed(2) + (x.index[RK][1] !== x.index[RK][0] ? " to " + x.index[RK][1].toFixed(2) : "") + ", " + x.index["det_" + RK] + " of 7 features with a value" + (p.tier === "T3" ? " (T3, not coloured)" : "") + " (exploratory)" : "no index (no readable text)"; }
      if (state.mode === "legal") { var lb = LBP[p.code]; if (!lb) return "legal basis not collected"; var sn = lb.fields.specific_norm; return "CBDC-specific norm: " + (LB_TXT[sn.value] || sn.label) + " (" + sn.agreement + " models, exploratory)"; }
      return p.ev_years.length ? "first evidence publication " + p.ev_years[0] : "no evidence publication";
    }

    // geometry
    var countries = topojson.feature(world, world.objects.countries).features.filter(function (f) { return f.id !== "010"; });
    var proj = d3.geoEqualEarth().fitExtent([[8, 8], [W - 8, H - 8]], { type: "FeatureCollection", features: countries });
    var path = d3.geoPath(proj);
    var svg = d3.select("#map"), defs = svg.append("defs");
    // hatching: wide index interval (white lines over the colour) and T3 projects (muted grey lines)
    defs.append("pattern").attr("id", "hatch-wide").attr("patternUnits", "userSpaceOnUse").attr("width", 4).attr("height", 4).attr("patternTransform", "rotate(45)")
      .append("rect").attr("width", 1.6).attr("height", 4).attr("fill", "#ffffff");
    var t3p = defs.append("pattern").attr("id", "t3-muted").attr("patternUnits", "userSpaceOnUse").attr("width", 4).attr("height", 4).attr("patternTransform", "rotate(45)");
    t3p.append("rect").attr("width", 4).attr("height", 4).attr("fill", "#ffffff"); t3p.append("rect").attr("width", 1.3).attr("height", 4).attr("fill", "#b9b4a8");
    var g = svg.append("g");
    var outGeo = {}; projects.forEach(function (p) { if (!p.frame) p.geo.forEach(function (x) { outGeo[x] = 1; }); });

    var landp = g.append("g").selectAll("path").data(countries.filter(function (f) { return !(byGeo[f.id] && byGeo[f.id].frame); })).join("path")
      .attr("class", function (f) { return "land" + (outGeo[f.id] ? " out" : ""); }).attr("d", path);
    landp
      .append("title").text(function (f) { var p = byGeo[f.id]; return f.properties.name + (p ? ": documents held, outside the frame" : ""); });
    var inFrame = countries.filter(function (f) { return byGeo[f.id] && byGeo[f.id].frame; });
    var shapes = g.append("g").selectAll("path").data(inFrame).join("path").attr("class", "proj").attr("d", path)
      .attr("tabindex", -1);
    function wide(p) { var x = IX[p.code]; return state.mode === "index" && x && !x.masked && p.tier !== "T3" && x.index["det_" + RK] <= IX_WIDE; }
    var hatch = g.append("g").attr("pointer-events", "none").selectAll("path").data(inFrame).join("path").attr("class", "hatch").attr("d", path).attr("fill", "url(#hatch-wide)");
    // small territories as markers (projected area below a threshold), one marker per project
    var small = {};
    inFrame.forEach(function (f) { var p = byGeo[f.id]; if (p.code !== "EU" && path.area(f) < 30) small[p.code] = f; });
    var markers = g.append("g").selectAll("circle").data(Object.keys(small).map(function (c) { return { p: P[c], f: small[c] }; })).join("circle")
      .attr("class", "marker").attr("r", 5).attr("cx", function (d) { return path.centroid(d.f)[0]; }).attr("cy", function (d) { return path.centroid(d.f)[1]; });
    var mhatch = g.append("g").attr("pointer-events", "none").selectAll("circle").data(Object.keys(small).map(function (c) { return { p: P[c], f: small[c] }; })).join("circle")
      .attr("r", 5).attr("fill", "url(#hatch-wide)").attr("cx", function (d) { return path.centroid(d.f)[0]; }).attr("cy", function (d) { return path.centroid(d.f)[1]; });

    var tip = $("tip"), box = document.querySelector(".map-box");
    function over(ev, p) {
      shapes.classed("hl", function (f) { return byGeo[f.id] === p; });
      var r = box.getBoundingClientRect();
      tip.innerHTML = "<b>" + S.esc(p.name) + "</b> · " + S.esc(label(p)); tip.style.left = (ev.clientX - r.left) + "px"; tip.style.top = (ev.clientY - r.top) + "px"; tip.style.opacity = 1;
    }
    function out() { shapes.classed("hl", false); tip.style.opacity = 0; }
    shapes.on("mousemove", function (ev, f) { over(ev, byGeo[f.id]); }).on("mouseleave", out).on("click", function (ev, f) { select(byGeo[f.id].code); });
    markers.on("mousemove", function (ev, d) { over(ev, d.p); }).on("mouseleave", out).on("click", function (ev, d) { select(d.p.code); });

    var zoom = d3.zoom().scaleExtent([1, 12]).translateExtent([[0, 0], [W, H]]).on("zoom", function (ev) {
      g.attr("transform", ev.transform);
      markers.attr("r", 5 / Math.sqrt(ev.transform.k)).style("stroke-width", 0.8 / ev.transform.k); mhatch.attr("r", 5 / Math.sqrt(ev.transform.k));
      shapes.style("stroke-width", null);
    });
    svg.call(zoom);
    $("zin").onclick = function () { svg.transition().call(zoom.scaleBy, 1.6); };
    $("zout").onclick = function () { svg.transition().call(zoom.scaleBy, 1 / 1.6); };
    $("zreset").onclick = function () { svg.transition().call(zoom.transform, d3.zoomIdentity); };

    function paint() {
      shapes.attr("fill", function (f) { return colour(byGeo[f.id]); }).classed("sel", function (f) { return state.sel && byGeo[f.id].code === state.sel; });
      markers.attr("fill", function (d) { return colour(d.p); }).classed("sel", function (d) { return d.p.code === state.sel; });
      hatch.attr("display", function (f) { return wide(byGeo[f.id]) ? null : "none"; });
      mhatch.attr("display", function (d) { return wide(d.p) ? null : "none"; });
      $("yr-box").style.visibility = state.mode === "docs" ? "visible" : "hidden";
      landp.classed("out", function (f) { return outGeo[f.id] && state.mode !== "index" && state.mode !== "legal"; });
      legend();
    }
    function legend() {
      var items;
      if (state.mode === "status") {
        var seen = {}; frame.forEach(function (p) { seen[p.status] = (seen[p.status] || 0) + 1; });
        items = meta.status_order.filter(function (s) { return seen[s]; }).map(function (s) { return [S.STATUS[s][1], S.STATUS[s][0] + " (" + seen[s] + ")"]; });
      } else if (state.mode === "docs") {
        var cnt = DOC_BINS.map(function () { return 0; }); frame.forEach(function (p) { cnt[bin(pubsUpTo(p, state.year))]++; });
        items = DOC_BINS.map(function (b, i) { return [DOC_COL[i], b[2] + " (" + cnt[i] + ")"]; });
      } else if (state.mode === "index") {
        items = IX_BINS.map(function (b) { return [b[2], b[0].toFixed(1) + " to " + Math.min(b[1], 1).toFixed(1)]; });
        items.push(["hatch-wide", "three or fewer of seven features with a value (interval wider than 0.5)"]);
        items.push(["t3-muted", "T3 exploratory, or not measured: not coloured"]);
        items.push(["transparent", "core projects: middle of the index interval, " + RLAB + "; exploratory, not a ranking"]);
      } else if (state.mode === "legal") {
        var lc = {}; frame.forEach(function (p) { var lb = LBP[p.code]; if (lb) { var v = lb.fields.specific_norm.value; lc[v] = (lc[v] || 0) + 1; } });
        items = LB_ORDER.filter(function (v) { return lc[v]; }).map(function (v) { return [LB_COL[v], LB_TXT[v] + " (" + lc[v] + ")"]; });
        items.push(["transparent", "value where at least two of three models agree; exploratory, not a legal opinion"]);
      } else if (state.mode === "tier") {
        items = ["T1", "T2", "T3"].map(function (t) { return [TIER[t][1], TIER[t][0] + " (" + frame.filter(function (p) { return p.tier === t; }).length + ")"]; });
      } else {
        items = [y0, Math.round((y0 + y1) / 2), y1].map(function (y) { return [FIRST(y), String(y)]; }).concat([[DOC_COL[0], "none"]]);
      }
      var pat = { "hatch-wide": 1, "t3-muted": 1 };
      $("legend").innerHTML = items.map(function (i) { return "<span><i " + (pat[i[0]] ? 'class="' + i[0] + '"' : 'style="background:' + i[0] + '"') + "></i>" + S.esc(i[1]) + "</span>"; }).join("") +
        (state.mode === "index" || state.mode === "legal" ? '<span><i style="background:var(--land)"></i>outside the 44 projects</span>' : '<span><i style="background:var(--land-out)"></i>outside the frame, documents held</span>');
    }

    // panel
    function select(code) {
      state.sel = code; paint(); panel(P[code]);
      history.replaceState(null, "", "#" + code + (state.mode !== "status" ? "" : ""));
      if (window.innerWidth < 980) $("panel").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function panel(p) {
      if (!p) {
        var n = {}, pubs = 0;
        frame.forEach(function (q) { Object.keys(q.n).forEach(function (k) { n[k] = (n[k] || 0) + q.n[k]; }); pubs += q.pubs; });
        $("panel").innerHTML = "<h2>44 projects</h2><div class='sub'>Click a country or a row of the table below.</div>" +
          "<p><b>" + pubs + "</b> evidence publications, <b>" + n.companion + "</b> companions and <b>" + ((n.dropped || 0) + (n.wholesale || 0)) + "</b> documents not used, for the projects in the frame.</p>" +
          "<p><a class='btn sm' href='documents.html'>Browse all documents</a></p>";
        return;
      }
      var mine = docs.filter(function (d) { return d.p === p.code; });
      var ev = mine.filter(function (d) { return d.c === "evidence" && !d.same; }).sort(function (a, b) { return (b.y || 0) - (a.y || 0); });
      var st = S.STATUS[p.status] || S.STATUS.NA;
      var max = Math.max.apply(null, S.CAT_ORDER.map(function (c) { return p.n[c]; }).concat([1]));
      var bars = S.CAT_ORDER.map(function (c) {
        return '<div class="bar"><span>' + S.CAT[c].label + '</span><span class="track"><span class="fill b-' + c + '" style="display:block;width:' + (100 * p.n[c] / max) + '%;background:currentColor"></span></span><span class="v">' + p.n[c] + "</span></div>";
      }).join("");
      var ys = []; for (var y = y0; y <= y1; y++) ys.push(y);
      var mx = Math.max.apply(null, ys.map(function (y) { return p.ev_by_year[y] || 0; }).concat([1]));
      var spark = p.frame ? '<div class="small muted">Evidence publications by year</div><div class="spark" aria-hidden="true">' + ys.map(function (y) { return '<i style="height:' + (100 * (p.ev_by_year[y] || 0) / mx) + '%" title="' + y + ": " + (p.ev_by_year[y] || 0) + '"></i>'; }).join("") + '</div><div class="spark-x"><span>' + y0 + "</span><span>" + y1 + "</span></div>" : "";
      var en = p.frame && p.pubs ? '<p class="small" style="margin-top:12px">English text for measurement: ' + Object.keys(p.english).filter(function (k) { return p.english[k]; }).map(function (k) { return p.english[k] + " " + k; }).join(", ") + ".</p>" : "";
      $("panel").innerHTML = "<h2>" + S.esc(p.name) + "</h2><div class='sub'>" + (p.project_name ? S.esc(p.project_name) + " · " : "") + (p.frame ? "tier " + S.esc(S.tierLabel(p.tier)) : "outside the frame") + "</div>" +
        '<p><span class="dot" style="background:' + st[1] + '"></span> <b>' + S.esc(st[0]) + "</b>" + (p.status_date ? " as of " + S.esc(p.status_date) : "") +
        (p.status_url ? ' · <a href="' + S.esc(p.status_url) + '" target="_blank" rel="noopener">source ↗</a>' : "") + "</p>" +
        (p.members.length ? "<p class='small muted'>One project for " + p.members.length + " member states; documents of the ECB and of national central banks of the euro area belong to it.</p>" : "") +
        (IX[p.code] && IX[p.code].masked ? "<div class='card' style='padding:10px;margin:10px 0'><div class='small muted'>Privacy index</div>Withheld until the authors' verification.</div>" : "") +
        (IX[p.code] && !IX[p.code].masked ? "<div class='card' style='padding:10px;margin:10px 0'><div class='small muted'>Privacy index, exploratory (" + S.esc(RLAB) + ")</div>" + S.ivbar(IX[p.code].index[RK]) + "<div class='small' style='margin-top:6px'><a href='results.html#" + p.code + "'>Cells and quotations</a> · <a href='cells.html#" + p.code + "'>history of the cells</a> · <a href='pets.html'>PETs</a></div></div>" : "") +
        bars + spark + en +
        (ev.length ? "<h3>Evidence publications</h3><ul class='plain doclist'>" + ev.slice(0, 8).map(function (d) {
          return "<li><span class='muted'>" + (d.y || "n.d.") + "</span> " + (d.u ? '<a href="' + S.esc(d.u) + '" target="_blank" rel="noopener">' + S.esc(d.t) + "</a>" : S.esc(d.t)) + "</li>";
        }).join("") + "</ul>" : "") +
        "<p style='margin-top:12px'><a class='btn sm' href='documents.html#project=" + p.code + "'>All " + mine.length + " documents of " + S.esc(p.name) + "</a></p>";
    }

    // table
    var rows = frame.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    d3.select("#ptable tbody").selectAll("tr").data(rows).join("tr").attr("tabindex", 0)
      .html(function (p) {
        var st = S.STATUS[p.status] || S.STATUS.NA;
        return "<td><b>" + S.esc(p.name) + "</b>" + (p.project_name ? "<div class='small muted'>" + S.esc(p.project_name) + "</div>" : "") + "</td>" +
          '<td><span class="dot" style="background:' + st[1] + '"></span> ' + S.esc(st[0]) + "</td><td>" + S.esc(p.tier) + (p.tier === "T3" ? "<div class='small muted'>exploratory</div>" : "") + "</td>" +
          '<td class="n">' + p.pubs + "</td><td>" + (p.ev_years.length ? p.ev_years[0] + (p.ev_years[1] !== p.ev_years[0] ? " to " + p.ev_years[1] : "") : "") + "</td>" +
          '<td class="n">' + p.n.companion + '</td><td class="n">' + ((p.n.dropped || 0) + (p.n.wholesale || 0)) + "</td>";
      })
      .on("click", function (ev, p) { select(p.code); window.scrollTo({ top: 0, behavior: "smooth" }); })
      .on("keydown", function (ev, p) { if (ev.key === "Enter") select(p.code); });

    $("mode").addEventListener("change", function () { state.mode = this.value; paint(); });
    $("year").addEventListener("input", function () { state.year = +this.value; $("year-out").textContent = state.year; paint(); });
    var timer = null;
    $("play").addEventListener("click", function () {
      if (timer) { clearInterval(timer); timer = null; this.textContent = "▶"; return; }
      var b = this; b.textContent = "❚❚"; state.year = y0 - 1;
      timer = setInterval(function () {
        state.year++; $("year").value = state.year; $("year-out").textContent = state.year; paint();
        if (state.year >= y1) { clearInterval(timer); timer = null; b.textContent = "▶"; }
      }, 700);
    });
    paint();
    var start = location.hash.slice(1);
    if (P[start]) select(start); else panel(null);
  }
})();
