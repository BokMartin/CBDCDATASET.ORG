/* Model agreement page: where the three models give the same value and where they do not. Reads site/assets/agreement.json
   (written by scripts/site/model_agreement.py from results.json, same classes as scripts/exploratory_two_of_three.py) and
   draws a globe or flat map, a grid of projects and questions, and bars by question, by model and by pair of models. */
(function () {
  "use strict";
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var VAL = { yes: "yes", no: "no", via_psp: "via intermediary", via_cb: "via central bank", via_both: "via both", none_stated: "none stated", "n.a.": "not applicable", "": "no value" };
  var CLS = { all3: "c-all3", two_silent: "c-two_silent", two_differs: "c-two_differs", one: "c-one", split: "c-split", none: "c-none" };
  var SHARE = [[0, .2, "#dbe7f5"], [.2, .4, "#b2cbea"], [.4, .6, "#7ea6d9"], [.6, .8, "#4878bd"], [.8, 1.0001, "#1f4e89"]];
  var NOVAL = "#a8a397";
  var VIEWS = { europe: [-15, -42], americas: [75, -10], asia: [-105, -18], africa: [-20, 0] };

  Promise.all([S.get("assets/agreement.json"), S.get("assets/projects.json"), S.get("assets/vendor/countries-50m.json"), S.get("assets/results.json")])
    .then(function (r) { init(r[0], r[1], r[2], r[3]); })
    .catch(function (e) { $("globe-box").innerHTML = "<p class='small'>Could not load the data (" + S.esc(e.message) + ").</p>"; });

  function init(A, PP, world, R) {
    if (!S.embed) S.prelim(R.meta);
    var M = A.meta, MOD = M.models, CELLS = M.cells, HEAD = M.heads, COL = M.colours, LAB = {}, byId = {};
    M.classes.forEach(function (c) { LAB[c[0]] = c[1]; });
    A.projects.forEach(function (p) { byId[p.id] = p; });
    var PJ = {}, byGeo = {};
    PP.projects.forEach(function (p) { if (p.frame) { PJ[p.code] = p; p.geo.forEach(function (g) { byGeo[g] = p.code; }); } });
    function dir(f, v) { if (!v) return ""; if (f === "F3") return v === "none_stated" ? "none_stated" : "route"; if (v === "n.a.") return "na"; return v === M.protective[f] ? "more" : "less"; }
    var SIGN = { more: "+", less: "−", route: "R", none_stated: "0", na: "n" };
    var DIRLAB = { more: "more privacy", less: "less privacy", route: "lawful access route", none_stated: "no access route stated", na: "not applicable", "": "no value" };
    function order(ps) { var t = { T1: 0, T2: 1, T3: 2 }; return ps.slice().sort(function (a, b) { return t[a.tier] - t[b.tier] || a.name.localeCompare(b.name); }); }
    var P = order(A.projects);

    /* ---------- globe and flat map ---------- */
    var W = 760, H = 520, state = { flat: false, measure: "soft", rot: [-15, -35] };
    var svg = d3.select("#globe").attr("viewBox", "0 0 " + W + " " + H);
    var countries = topojson.feature(world, world.objects.countries).features.filter(function (f) { return f.id !== "010"; });
    var ortho = d3.geoOrthographic().scale(245).translate([W / 2, H / 2]).clipAngle(90).rotate(state.rot);
    var FH = 400, flat = d3.geoEqualEarth().fitExtent([[8, 8], [W - 8, FH - 8]], { type: "Sphere" });
    var proj = ortho, path = d3.geoPath(proj);
    var gSphere = svg.append("path").attr("class", "sphere"), gGrat = svg.append("path").attr("class", "grat");
    var grat = d3.geoGraticule10();
    var land = svg.append("g").selectAll("path").data(countries.filter(function (f) { return !byGeo[f.id]; })).join("path").attr("class", "land");
    var mine = countries.filter(function (f) { return byGeo[f.id]; });
    var shapes = svg.append("g").selectAll("path").data(mine).join("path").attr("class", "proj");
    // small territories get a marker so they can be seen and clicked
    var small = {};
    mine.forEach(function (f) { var c = byGeo[f.id]; if (c !== "EU" && d3.geoArea(f) < 0.00035) small[c] = d3.geoCentroid(f); });
    var marks = svg.append("g").selectAll("circle").data(Object.keys(small)).join("circle").attr("class", "marker").attr("r", 5);

    function share(p) { if (!p || !p.given) return null; return (state.measure === "hard" ? p.hard : p.soft) / p.given; }
    function colour(code) {
      var p = byId[code];
      if (state.measure === "soft" || state.measure === "hard") {
        var s = share(p); if (s === null) return NOVAL;
        for (var i = 0; i < SHARE.length; i++) if (s >= SHARE[i][0] && s < SHARE[i][1]) return SHARE[i][2];
        return SHARE[SHARE.length - 1][2];
      }
      if (!p) return NOVAL; var k = p.cells[state.measure].c; return k === "none" ? NOVAL : COL[k];
    }
    function tipHtml(code) {
      var p = byId[code], pj = PJ[code];
      var h = "<b>" + S.esc(pj ? pj.name : code) + "</b> · " + S.esc(p ? p.tier : "");
      if (!p) return h + "<br>no model values";
      if (state.measure === "soft" || state.measure === "hard") {
        if (!p.given) return h + "<br>no model gives a value on any of the eight questions";
        var n = state.measure === "hard" ? p.hard : p.soft;
        h += "<br>" + n + " of " + p.given + " questions with a value: " + (state.measure === "hard" ? "all three agree" : "at least two agree");
        h += "<br><span class='tsub'>" + M.classes.filter(function (c) { return p.counts[c[0]]; }).map(function (c) { return S.esc(c[1].toLowerCase()) + " " + p.counts[c[0]]; }).join(" · ") + "</span>";
        return h;
      }
      var c = p.cells[state.measure];
      return h + "<br>" + S.esc(state.measure + " " + HEAD[state.measure]) + ": " + S.esc(LAB[c.c].toLowerCase()) + "<br><span class='tsub'>" +
        MOD.map(function (m, i) { return S.esc(m[1]) + " " + S.esc(VAL[c.v[i]] || c.v[i]); }).join(" · ") + "</span>";
    }
    var box = $("globe-box"), tip = $("globe-tip");
    function over(ev, code) {
      shapes.classed("hl", function (f) { return byGeo[f.id] === code; });
      var r = box.getBoundingClientRect(); tip.innerHTML = tipHtml(code);
      tip.style.left = (ev.clientX - r.left) + "px"; tip.style.top = (ev.clientY - r.top) + "px"; tip.style.opacity = 1;
    }
    function out() { shapes.classed("hl", false); tip.style.opacity = 0; }
    function go(code) { location.href = "results.html#" + code; }
    shapes.on("mousemove", function (ev, f) { over(ev, byGeo[f.id]); }).on("mouseleave", out).on("click", function (ev, f) { go(byGeo[f.id]); });
    marks.on("mousemove", function (ev, c) { over(ev, c); }).on("mouseleave", out).on("click", function (ev, c) { go(c); });

    function redraw() {
      path = d3.geoPath(proj);
      gSphere.attr("d", path({ type: "Sphere" }));
      gGrat.attr("d", path(grat));
      land.attr("d", path); shapes.attr("d", path).attr("fill", function (f) { return colour(byGeo[f.id]); });
      var centre = state.flat ? null : [-ortho.rotate()[0], -ortho.rotate()[1]];
      marks.attr("fill", colour).each(function (c) {
        var vis = !centre || d3.geoDistance(small[c], centre) < Math.PI / 2 - 0.2, xy = proj(small[c]);
        d3.select(this).attr("display", vis && xy ? null : "none").attr("cx", xy ? xy[0] : 0).attr("cy", xy ? xy[1] : 0);
      });
    }
    function legend() {
      var items;
      if (state.measure === "soft" || state.measure === "hard") {
        items = SHARE.map(function (b) { return [b[2], Math.round(b[0] * 100) + " to " + Math.min(100, Math.round(b[1] * 100)) + "%"]; }).concat([[NOVAL, "no model gives a value, or not measured"]]);
      } else items = M.classes.map(function (c) { return [c[0] === "none" ? NOVAL : COL[c[0]], c[1]]; });
      $("globe-legend").innerHTML = items.map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + S.esc(x[1]) + "</span>"; }).join("") + '<span><i class="land-i"></i>outside the 44 projects</span>';
      var what = state.measure === "soft" ? "Of the eight design questions that any model answers for a project, the share where at least two models give the same value."
        : state.measure === "hard" ? "Of the eight design questions that any model answers for a project, the share where all three models give the same value."
        : state.measure + " " + HEAD[state.measure] + ": how the three models relate on this question.";
      $("globe-what").textContent = what;
    }
    // drag to turn the globe
    svg.call(d3.drag().on("drag", function (ev) {
      if (state.flat) return;
      var r = ortho.rotate(), k = 75 / ortho.scale();
      ortho.rotate([r[0] + ev.dx * k, Math.max(-80, Math.min(80, r[1] - ev.dy * k))]); redraw();
    }));
    function turnTo(rot) {
      if (state.flat) return;
      var from = ortho.rotate(), it = d3.interpolate(from, rot);
      d3.transition().duration(900).tween("rotate", function () { return function (t) { ortho.rotate(it(t)); redraw(); }; });
    }
    [].forEach.call(document.querySelectorAll("[data-view]"), function (b) { b.addEventListener("click", function () { turnTo(VIEWS[b.getAttribute("data-view")]); }); });
    $("g-flat").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-flat]"); if (!b) return;
      state.flat = b.getAttribute("data-flat") === "1"; proj = state.flat ? flat : ortho;
      [].forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
      box.classList.toggle("is-flat", state.flat); svg.attr("viewBox", "0 0 " + W + " " + (state.flat ? FH : H)); redraw();
    });
    var sel = $("g-measure");
    sel.innerHTML = '<option value="soft">All eight questions: at least two agree</option><option value="hard">All eight questions: all three agree</option>' +
      CELLS.map(function (f) { return '<option value="' + f + '">' + f + " " + S.esc(HEAD[f]) + "</option>"; }).join("");
    var q = new URLSearchParams(location.search);
    if (q.get("measure") && (q.get("measure") === "hard" || CELLS.indexOf(q.get("measure")) >= 0)) state.measure = q.get("measure");
    sel.value = state.measure;
    sel.addEventListener("change", function () { state.measure = sel.value; legend(); redraw(); });
    // the home page sets the measure when its soft/hard switch changes
    window.agreeMeasure = function (m) { if (m !== "soft" && m !== "hard") return; state.measure = m; sel.value = m; legend(); redraw(); };
    legend(); redraw();
    if (S.embed) return;

    /* ---------- grid: project x question ---------- */
    var gmode = "agree";
    function grid() {
      var h = '<table class="agrid"><thead><tr><th scope="col">Project</th>' + CELLS.map(function (f) { return '<th scope="col" title="' + S.esc(HEAD[f]) + '"><b>' + f + "</b><span>" + S.esc(HEAD[f]) + "</span></th>"; }).join("") + "</tr></thead><tbody>";
      var last = "";
      P.forEach(function (p) {
        var core = p.tier === "T3" ? "T3" : "core";
        if (core !== last) { h += '<tr class="grp"><th colspan="' + (CELLS.length + 1) + '">' + (core === "core" ? "Core projects, T1 and T2" : "Exploratory projects, T3") + "</th></tr>"; last = core; }
        h += '<tr><th scope="row"><a href="results.html#' + S.esc(p.id) + '">' + S.esc(p.name) + '</a> <span class="muted">' + p.tier + "</span></th>";
        CELLS.forEach(function (f) {
          var c = p.cells[f], t = p.name + ", " + f + " " + HEAD[f] + ": " + LAB[c.c].toLowerCase() + ". " + MOD.map(function (m, i) { return m[1] + " " + (VAL[c.v[i]] || c.v[i]); }).join(", ");
          if (gmode === "agree") {
            var d = (c.c === "all3" || c.c === "two_silent" || c.c === "two_differs") ? dir(f, c.soft) : "";
            h += '<td class="' + CLS[c.c] + '" title="' + S.esc(t) + '">' + (d ? SIGN[d] : "") + "</td>";
          } else {
            h += '<td class="tri' + (c.c === "two_differs" || c.c === "split" ? " contra" : "") + '" title="' + S.esc(t) + '"><span class="tri3">' + c.v.map(function (v) { return '<i class="d-' + (dir(f, v) || "nil") + '"></i>'; }).join("") + "</span></td>";
          }
        });
        h += "</tr>";
      });
      $("grid").innerHTML = h + "</tbody></table>";
      $("grid-legend").innerHTML = gmode === "agree"
        ? M.classes.map(function (c) { return '<span><i class="' + CLS[c[0]] + '"></i>' + S.esc(c[1]) + "</span>"; }).join("") + '<span class="muted">Signs: + more privacy, − less privacy, R lawful access route, 0 none stated</span>'
        : '<span><i class="d-more"></i>more privacy</span><span><i class="d-less"></i>less privacy</span><span><i class="d-route"></i>lawful access route (F3)</span><span><i class="d-none_stated"></i>no access route stated (F3)</span><span><i class="d-nil"></i>no value</span><span><i class="contra-i"></i>models contradict</span><span class="muted">Squares left to right: Claude, GPT, DeepSeek</span>';
    }
    $("grid-mode").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-g]"); if (!b) return; gmode = b.getAttribute("data-g");
      [].forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); }); grid();
    });
    grid();

    /* ---------- bars ---------- */
    function bar(parts, total, label) {
      return '<div class="bal-row"><div class="bal-lab">' + label + '</div><div class="bal-bar">' + parts.map(function (x) {
        return x[1] ? '<span style="width:' + (100 * x[1] / total) + "%;background:" + x[2] + ";color:" + (x[3] || "var(--g-ink)") + '" title="' + S.esc(x[0] + ": " + x[1]) + '">' + (x[1] * 100 / total >= 6 ? x[1] : "") + "</span>" : "";
      }).join("") + "</div></div>";
    }
    var WHITE = "#fff", DK = "#1d1d1b";
    var TXT = { all3: WHITE, two_silent: DK, two_differs: DK, one: DK, split: WHITE, none: "var(--muted)" };
    var NONEBG = "var(--surface-2)";
    ["core", "t3"].forEach(function (g) {
      var G = A.groups[g];
      $("q-" + g).innerHTML = '<div class="bal">' + CELLS.map(function (f) {
        return bar(M.classes.map(function (c) { return [c[1], G.by_question[f][c[0]], c[0] === "none" ? NONEBG : COL[c[0]], TXT[c[0]]]; }), G.n, "<b>" + f + "</b> " + S.esc(HEAD[f]));
      }).join("") + "</div>";
      var DC = [["more", "more privacy", "#2470c9", WHITE], ["less", "less privacy", "#e5663a", WHITE], ["route", "lawful access route (F3)", "#8a6fb8", WHITE], ["none_stated", "no access route stated (F3)", "#b9b4a8", DK], ["nothing", "no value", NONEBG, "var(--muted)"]];
      $("m-" + g).innerHTML = '<div class="bal">' + MOD.map(function (m) {
        var d = G.by_model[m[0]] || {}; return bar(DC.map(function (x) { return [x[1], d[x[0]] || 0, x[2], x[3]]; }), G.n * CELLS.length, "<b>" + S.esc(m[1]) + "</b>");
      }).join("") + "</div>";
      var PC = [["same", "same value", "#1f4e89", WHITE], ["differ", "different values", "#b4432c", WHITE], ["one", "only one of the two gives a value", "#cdc3e6", DK], ["neither", "neither gives a value", NONEBG, "var(--muted)"]];
      var nm = {}; MOD.forEach(function (m) { nm[m[0]] = m[1]; });
      $("p-" + g).innerHTML = '<div class="bal">' + G.pairs.map(function (pr) {
        var d = pr.by_cell.all, both = d.same + d.differ;
        return bar(PC.map(function (x) { return [x[1], d[x[0]], x[2], x[3]]; }), G.n * CELLS.length, "<b>" + S.esc(nm[pr.a] + " and " + nm[pr.b]) + "</b><br><span class='muted'>" + (both ? Math.round(100 * d.same / both) + "% the same where both answer" : "") + "</span>");
      }).join("") + "</div>";
    });
    $("q-legend").innerHTML = M.classes.map(function (c) { return '<span><i class="' + CLS[c[0]] + '"></i>' + S.esc(c[1]) + "</span>"; }).join("");

    /* who answers alone: the cells of the core that only one model answers, by model */
    var lone = {}, nLone = 0;
    A.projects.forEach(function (p) { if (p.tier === "T3") return; CELLS.forEach(function (f) { var c = p.cells[f]; if (c.c !== "one") return; nLone++; c.v.forEach(function (v, i) { if (v) lone[i] = (lone[i] || 0) + 1; }); }); });
    var most = MOD.map(function (m, i) { return [m[1], lone[i] || 0]; }).sort(function (a, b) { return b[1] - a[1]; });
    var ans = MOD.map(function (m) { var d = A.groups.core.by_model[m[0]] || {}; return [m[1], A.groups.core.n * CELLS.length - (d.nothing || 0)]; }).sort(function (a, b) { return b[1] - a[1]; });
    $("m-note").textContent = "In the core, " + ans[0][0] + " answers " + ans[0][1] + " of " + A.groups.core.n * CELLS.length + " cells and " + ans[2][0] + " " + ans[2][1] + ". Of the " + nLone + " core cells that only one model answers, " + most[0][0] + " gives " + most[0][1] + ".";

    /* ---------- headline numbers ---------- */
    var C = A.groups.core, sum = function (k) { return CELLS.reduce(function (a, f) { return a + C.by_question[f][k]; }, 0); };
    var pairsSame = 0, pairsBoth = 0; C.pairs.forEach(function (pr) { pairsSame += pr.by_cell.all.same; pairsBoth += pr.by_cell.all.same + pr.by_cell.all.differ; });
    $("ag-stats").innerHTML = [[sum("all3") + sum("two_silent") + sum("two_differs"), "of " + C.n * CELLS.length + " core cells have a value that at least two models give"],
      [sum("all3"), "core cells where all three models give the same value"],
      [sum("two_differs") + sum("split"), "core cells where a model states a different value"],
      [Math.round(100 * pairsSame / pairsBoth) + "%", "of the core cells where two models both answer, they give the same value"]]
      .map(function (s) { return "<div class='card stat'><b>" + s[0] + "</b><span>" + S.esc(s[1]) + "</span></div>"; }).join("");

    /* ---------- downloads ---------- */
    var head = ["project_id", "project", "tier", "cell", "question"].concat(MOD.map(function (m) { return "value_" + m[1].toLowerCase(); })).concat(["agreement", "value_soft_2of3", "value_hard_3of3"]);
    function rowsAll() { var out = [head]; P.forEach(function (p) { CELLS.forEach(function (f) { var c = p.cells[f]; out.push([p.id, p.name, p.tier, f, HEAD[f]].concat(c.v).concat([LAB[c.c], c.soft, c.hard])); }); }); return out; }
    S.dlbar($("dl-globe"), "cbdc_model_agreement_map", { png: function () { return [$("globe-fig")]; }, rows: function () {
      return [["project_id", "project", "tier", "questions_with_any_value", "at_least_two_agree", "all_three_agree"].concat(CELLS)].concat(P.map(function (p) { return [p.id, p.name, p.tier, p.given, p.soft, p.hard].concat(CELLS.map(function (f) { return LAB[p.cells[f].c]; })); }));
    } });
    S.dlbar($("dl-grid"), "cbdc_model_agreement_grid", { png: function () { return [$("grid-fig")]; }, rows: rowsAll });
    S.dlbar($("dl-q"), "cbdc_model_agreement_by_question", { png: function () { return [$("q-fig")]; }, rows: function () {
      var out = [["group", "cell", "question"].concat(M.classes.map(function (c) { return c[1]; }))];
      ["core", "t3"].forEach(function (g) { CELLS.forEach(function (f) { out.push([A.groups[g].label, f, HEAD[f]].concat(M.classes.map(function (c) { return A.groups[g].by_question[f][c[0]]; }))); }); });
      return out;
    } });
    S.dlbar($("dl-m"), "cbdc_values_by_model", { png: function () { return [$("m-fig")]; }, rows: function () {
      var out = [["group", "model", "more_privacy", "less_privacy", "access_route", "no_route_stated", "no_value"]];
      ["core", "t3"].forEach(function (g) { MOD.forEach(function (m) { var d = A.groups[g].by_model[m[0]] || {}; out.push([A.groups[g].label, m[1], d.more || 0, d.less || 0, d.route || 0, d.none_stated || 0, d.nothing || 0]); }); });
      return out;
    } });
    S.dlbar($("dl-p"), "cbdc_model_pairs", { png: function () { return [$("p-fig")]; }, rows: function () {
      var out = [["group", "model_a", "model_b", "cell", "same", "different", "only_one", "neither"]], nm = {}; MOD.forEach(function (m) { nm[m[0]] = m[1]; });
      ["core", "t3"].forEach(function (g) { A.groups[g].pairs.forEach(function (pr) { CELLS.concat(["all"]).forEach(function (f) { var d = pr.by_cell[f]; out.push([A.groups[g].label, nm[pr.a], nm[pr.b], f, d.same, d.differ, d.one, d.neither]); }); }); });
      return out;
    } });
  }
})();
