/* Result views shared by the home page and the privacy index page: hypothesis cards, the cell grid by tier, the cell
   balance chart and the PET chart. They read only assets/results.json and assets/pets.json. */
(function () {
  "use strict";
  var S = window.SITE, V = (S.views = {});
  var VERDICT = { holds: "holds", fails: "does not hold", inconclusive: "inconclusive" };
  var GCOLS = ["F1", "F2", "F4", "F7", "F8", "F9", "F10", "F3"];
  var GHEAD = { F1: "Central bank sees who pays", F2: "Intermediary sees who pays", F4: "Private offline mode", F7: "Low-identity route", F8: "ID needed to open a wallet", F9: "Re-identification process", F10: "Programmable restrictions", F3: "Lawful access route" };
  var PROT = { F1: "no", F2: "no", F4: "yes", F7: "yes", F8: "no", F9: "no", F10: "no" };
  V.GCOLS = GCOLS; V.GHEAD = GHEAD; V.PROT = PROT;
  function yn(b) { return b ? "yes" : "no"; }

  V.rules = function (R) {
    var RULES = R.meta.rules || [{ key: "maj", label: "Soft agreement: at least two of three models" }, { key: "strict", label: "Hard agreement: all three models" }], RL = {};
    RULES.forEach(function (r) { RL[r.key] = r; });
    return { list: RULES, by: RL, main: RULES[0].key };
  };
  /* cells with a value among the core projects under a reading (8 cells x 16 projects) */
  V.coreDetermined = function (R, rule) {
    var n = 0, all = 0;
    R.projects.forEach(function (p) { if (p.masked || (p.tier !== "T1" && p.tier !== "T2")) return; GCOLS.forEach(function (f) { all++; if (p.cells[f][rule]) n++; }); });
    return [n, all];
  };
  /* the soft/hard switch: one button per reading; onPick(key) redraws everything that depends on it */
  V.ruleSwitch = function (R, el, rule, onPick) {
    var RU = V.rules(R);
    el.innerHTML = '<span class="rs-lab">Model agreement</span><span class="seg" role="group" aria-label="Model agreement">' + RU.list.map(function (r) {
      var d = V.coreDetermined(R, r.key), short = r.label.split(":")[0];
      return '<button type="button" data-k="' + S.esc(r.key) + '" aria-pressed="' + (r.key === rule) + '" title="' + S.esc(r.label + ". Core cells with a value: " + d[0] + " of " + d[1]) + '"><b>' + S.esc(short) + "</b><span>" + S.esc((r.label.split(":")[1] || "").trim()) + "</span></button>";
    }).join("") + "</span>";
    el.onclick = function (e) { var b = e.target.closest("button[data-k]"); if (b) onPick(b.getAttribute("data-k")); };
  };
  V.ruleSwitchSet = function (el, rule) { [].forEach.call(el.querySelectorAll("button[data-k]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-k") === rule); }); };
  /* one sentence on what changes between the readings, with the numbers */
  V.ruleNote = function (R, rule) {
    var RU = V.rules(R), H = R.hypothesis;
    if (RU.list.length < 2) return "";
    var a = RU.list[0], b = RU.list[1], da = V.coreDetermined(R, a.key), db = V.coreDetermined(R, b.key);
    var sa = a.label.split(":")[0], sb = b.label.split(":")[0];
    return "You are looking at " + (rule === a.key ? sa : sb).toLowerCase() + ". " + sa + " keeps a value when at least two of the three models give it, " + sb.toLowerCase() + " only when all three do. " +
      "Among the core projects " + da[0] + " of " + da[1] + " cells have a value under " + sa.toLowerCase() + " and " + db[0] + " under " + sb.toLowerCase() + "." +
      (H[a.key] && H[b.key] ? " The lower bound of the hypothesis is L " + H[a.key].L + " under " + sa.toLowerCase() + " and L " + H[b.key].L + " under " + sb.toLowerCase() + ", because fewer committed cells remain when all three must agree." : "");
  };
  V.sorted = function (R) { return R.projects.slice().sort(function (a, b) { return a.tier.localeCompare(b.tier) || a.name.localeCompare(b.name); }); };

  V.hyp = function (R, rule, el) {
    var H = R.hypothesis, RU = V.rules(R);
    if (!H[RU.main]) {
      var shown = R.projects.filter(function (p) { return (H.shown || []).indexOf(p.id) >= 0; });
      el.innerHTML = '<div class="card"><div class="small muted">Verdict</div><div class="verdict v-inconclusive">not yet given</div><p class="small">' + S.esc(H.reason) + "</p>" +
        "<p class='small'>Core projects: " + H.n + ". Withheld for now: " + (H.withheld || []).length + ". Shown: " +
        (shown.length ? shown.map(function (p) { return S.esc(p.name) + " (" + yn(p.talk.h[rule][0]) + " · " + yn(p.talk.h[rule][1]) + ")"; }).join("; ") : "none") + ".</p></div>";
      return;
    }
    el.innerHTML = RU.list.filter(function (r) { return H[r.key]; }).map(function (r) {
      var h = H[r.key], n = h.n;
      return '<button type="button" class="card hcard' + (r.key === rule ? " on" : "") + '" data-k="' + S.esc(r.key) + '" aria-pressed="' + (r.key === rule) + '"><div class="small muted">' + S.esc(r.label) + (r.key === RU.main ? " · main reading" : "") + (r.key === rule ? ' <span class="hc-on">shown</span>' : ' <span class="hc-pick">click to show</span>') + "</div>" +
        '<div class="hc-lu">L ' + h.L + ' <span>to</span> U ' + h.U + ' <span>of ' + n + '</span></div><div class="verdict v-' + h.verdict + '">' + VERDICT[h.verdict] + "</div>" +
        '<div class="lu" role="img" aria-label="L ' + h.L + ", U " + h.U + " of " + n + '"><span class="lu-range" style="left:' + (100 * h.L / n) + "%;width:" + (100 * (h.U - h.L) / n) + '%"></span><span class="lu-maj" style="left:' + (100 * 8.5 / n) + '%"><i>9 of ' + n + "</i></span>" +
        '<span class="lu-tick" style="left:' + (100 * h.L / n) + '%">L ' + h.L + '</span><span class="lu-tick" style="left:' + (100 * h.U / n) + '%">U ' + h.U + "</span></div>" +
        '<div class="lu-axis"><span>0</span><span>' + n + " core projects</span></div></button>";
    }).join("");
  };

  /* status of the claims behind an agreed value (MB 6 Dec 2026, Figure 2 of the paper). Each agreeing model's claim is
     endorsed or operational (decision endorsed or implementation operational), else considered or tested, else unclear:
     the order of Table A1 of the paper. C: every agreeing model reads considered or tested; E: every agreeing model reads
     endorsed or operational; M: the agreeing models differ on the status, or one of them cannot tell. */
  V.STATUS = { C: ["", "considered or tested"], E: ["◆", "endorsed or operational"], M: ["◇", "status unclear, or the agreeing models differ on it"] };
  V.cellStatus = function (c, v) {
    var k = {};
    S.MODELS.forEach(function (m) {
      var x = c.models[m[0]]; if (!x || x.v !== v) return;
      k[x.ds === "endorsed" || x.is === "operational" ? "E" : (x.ds === "considered" || x.is === "tested") ? "C" : "U"] = 1;
    });
    var ks = Object.keys(k); return ks.length === 1 && ks[0] !== "U" ? ks[0] : "M";
  };
  function gcell(p, f, rule, opts) {
    var c = p.cells[f], v = c[rule], n = 0;
    if (!v && c.agree === "conflict") return '<td><span class="gc g-conf" title="' + S.esc(f + ": the models disagree") + '">≠</span></td>';
    if (!v) return '<td><span class="gc g-un" title="' + S.esc(f + ": no value in this reading") + '">·</span></td>';
    S.MODELS.forEach(function (m) { if (c.models[m[0]].v === v) n++; });
    var cls = f === "F3" ? "g-cat" : (v === PROT[f] ? "g-pro" : "g-non") + (n === 3 ? "3" : "");
    var st = opts.status === false ? "C" : V.cellStatus(c, v);
    return '<td><span class="gc ' + cls + '" title="' + S.esc(p.name + " · " + f + ": " + (S.VAL[v] || v) + ", " + n + " of 3 models; claim " + V.STATUS[st][1]) + '">' + S.esc(S.VAL[v] || v) + "<sup>" + n + "/3</sup>" +
      (V.STATUS[st][0] ? '<i class="gst">' + V.STATUS[st][0] + "</i>" : "") + "</span></td>";
  }
  /* the legend of the cell grid, with the status marks unless opts.status is false */
  V.glanceLegend = function (el, opts) {
    opts = opts || {};
    el.innerHTML = '<span><i class="gc g-pro3"></i>more privacy, 3 of 3 models</span><span><i class="gc g-pro"></i>more privacy, 2 of 3</span>' +
      '<span><i class="gc g-non3"></i>less privacy, 3 of 3</span><span><i class="gc g-non"></i>less privacy, 2 of 3</span>' +
      '<span><i class="gc g-cat"></i>lawful access route (no direction)</span><span><i class="gc g-conf"></i>models disagree</span><span><i class="gc g-un"></i>no value</span>' +
      (opts.status === false ? "" : '<span class="gst-leg">Status of the claim behind a value: no mark, considered or tested; <b>◆</b> endorsed or operational; <b>◇</b> unclear, or the agreeing models differ</span>');
  };
  /* legal basis of the CBDC work (exploratory, separate model run): what it rests on today and whether a CBDC-specific norm exists */
  var LBSHORT = { specific_cbdc_norm: "CBDC law", cb_act_explicit_digital: "CB act covers digital", cb_general_mandate_only: "general CB mandate", government_decision: "government decision", no_agreement: "models disagree" };
  var LBNORM = { in_force: "in force", adopted_not_effective: "adopted", bill: "bill", proposal: "proposal", announced_intent: "announced", none_found: "no CBDC norm found", not_determined: "not determined", no_agreement: "models disagree" };
  V.lbCell = function (x) {
    if (!x) return "<td class='glb'>–</td>";
    var a = x.fields.authority_basis, n = x.fields.specific_norm;
    var cls = a.value === "specific_cbdc_norm" || a.value === "cb_act_explicit_digital" ? "lb-law" : a.value === "no_agreement" ? "lb-conf" : "lb-gen";
    var t = x.name + ". What the work rests on: " + a.label + " (" + a.agreement + "). CBDC-specific norm: " + n.label + " (" + n.agreement + "). Based on " + x.summary.basis + ". Exploratory.";
    return '<td class="glb"><span class="lb ' + cls + '" title="' + S.esc(t) + '">' + S.esc(LBSHORT[a.value] || a.label) + "</span>" +
      (n.value !== "none_found" && !(a.value === "specific_cbdc_norm" && n.value === "in_force") ? "<span class='lbn'>" + S.esc(LBNORM[n.value] || n.label) + "</span>" : "") + "</td>";
  };
  V.lbMap = function (L) { var m = {}; (L && L.projects || []).forEach(function (x) { m[x.project] = x; }); return m; };
  /* the seven fields of one project, with the agreement, each model's value and the checked quotation */
  V.lbDetail = function (L, x) {
    if (!x) return "";
    var M = { astra: "astra (OpenAI)", claude: "Claude", deepseek: "DeepSeek" }, lab = L.meta.value_labels || {};
    var rows = Object.keys(x.fields).map(function (k) {
      var f = x.fields[k], q = f.quote;
      return "<tr><th scope='row'>" + S.esc(L.meta.fields[k] || k) + "</th><td><b>" + S.esc(f.label) + "</b><div class='small muted'>" + S.esc(f.agreement) + " models" + (f.status === "agreed_verified" ? ", quotation found in the cited document (page not checked)" : f.status === "agreed_unverified" ? ", quotation not found in the cited document" : "") + "</div></td><td class='small'>" +
        Object.keys(f.values_by_model).map(function (m) { var v = f.values_by_model[m]; return S.esc((M[m] || m) + ": " + (lab[v] || v)); }).join("<br>") + "</td><td class='small'>" +
        (q ? "<blockquote>“" + S.esc(q.text) + "”</blockquote>" + (q.english ? "<div class='muted'>English: " + S.esc(q.english) + "</div>" : "") + "<a href='" + S.esc(q.url) + "' target='_blank' rel='noopener'>" + S.esc(q.article || "source") + (q.pdf_page ? ", p. " + S.esc(q.pdf_page) : "") + " ↗</a>" : "<span class='muted'>no quotation found in the cited document</span>") + "</td></tr>";
    }).join("");
    return "<h3>Legal basis of the CBDC</h3><p class='small muted'>" + S.esc(L.meta.caveat) + " " + S.esc(L.meta.rule) + " This project rests on " + S.esc(x.summary.basis) + ", as of " + S.esc(L.meta.as_of) + ".</p>" +
      "<div class='scroll-x'><table class='ptable cells'><thead><tr><th>Field</th><th>Value</th><th>Each model</th><th>Quotation</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
  };

  /* every project in blocks by tier, one coloured square per cell; opts.link: rows link to results.html#<id> */
  V.glance = function (R, rule, el, opts) {
    opts = opts || {};
    var rows = V.sorted(R);
    var cols = opts.cols !== false;  // false: the eight cells only, without the index and the legal basis (Figure 2 of the paper)
    var head = "<thead><tr><th scope='col' class='gp'>Project</th>" + GCOLS.map(function (f) { return "<th scope='col'><b>" + f + "</b><span>" + GHEAD[f] + "</span></th>"; }).join("") +
      (cols ? "<th scope='col'><b>Index</b><span>7 cells</span></th><th scope='col'><b>Legal basis</b><span>what the work rests on</span></th>" : "") + "</tr></thead>";
    el.innerHTML = (opts.tiers || ["T1", "T2", "T3"]).map(function (t) {
      var ps = rows.filter(function (p) { return p.tier === t; });
      if (!ps.length) return "";
      var body = ps.map(function (p) {
        var name = "<th scope='row' class='gp'>" + (opts.link ? '<a href="results.html#' + S.esc(p.id) + '">' + S.esc(p.name) + "</a>" : S.esc(p.name)) + "</th>";
        if (p.masked) return "<tr class='gmask'>" + name + "<td colspan='" + (GCOLS.length + (cols ? 1 : 0)) + "'><span class='gc g-mask'>withheld for now</span></td>" + (cols ? V.lbCell(opts.lb && opts.lb[p.id]) : "") + "</tr>";
        return '<tr tabindex="0" data-id="' + S.esc(p.id) + '">' + name + GCOLS.map(function (f) { return gcell(p, f, rule, opts); }).join("") +
          (cols ? "<td class='gix'>" + S.ivbar(p.index[rule], "thin") + "</td>" + V.lbCell(opts.lb && opts.lb[p.id]) : "") + "</tr>";
      }).join("");
      return "<section class='card glance'><h3>" + S.esc(S.TIERLABEL[t] || t) + " <span class='small muted'>" + ps.length + " projects</span></h3><div class='scroll-x'><table class='gtable" + (cols ? "" : " gcells") + "'><colgroup><col class='c-p'>" + GCOLS.map(function () { return "<col>"; }).join("") + (cols ? "<col class='c-ix'><col class='c-lb'>" : "") + "</colgroup>" + head + "<tbody>" + body + "</tbody></table></div></section>";
    }).join("");
  };

  /* how the projects of a tier group split on each cell: more privacy, less privacy, models disagree, no value */
  V.balance = function (R, rule, el, tiers) {
    var ps = R.projects.filter(function (p) { return !p.masked && tiers.indexOf(p.tier) >= 0; }), n = ps.length;
    el.innerHTML = '<div class="bal">' + GCOLS.filter(function (f) { return f !== "F3"; }).map(function (f) {
      var k = { pro: 0, non: 0, conf: 0, un: 0 };
      ps.forEach(function (p) { var c = p.cells[f], v = c[rule]; k[v ? (v === PROT[f] ? "pro" : "non") : (c.agree === "conflict" ? "conf" : "un")]++; });
      var seg = function (key, cls, lab) { return k[key] ? '<span class="' + cls + '" style="width:' + (100 * k[key] / n) + '%" title="' + S.esc(GHEAD[f] + ": " + lab + ", " + k[key] + " of " + n + " projects") + '">' + (k[key] * 100 / n >= 7 ? k[key] : "") + "</span>" : ""; };
      return '<div class="bal-row"><div class="bal-lab"><b>' + f + "</b> " + S.esc(GHEAD[f]) + '</div><div class="bal-bar">' + seg("pro", "g-pro3", "more privacy") + seg("non", "g-non3", "less privacy") + seg("conf", "g-conf", "models disagree") + seg("un", "g-un", "no value") + "</div></div>";
    }).join("") + "</div>";
  };

  /* cell history: how often each cell was first stated, reversed or contradicted across the projects of the given tiers */
  var HKIND = [["first", "first stated", "h-first", function (c) { return c.kind === "first value"; }],
    ["rev", "value reversed", "v-non", function (c) { return c.cat === "Value reversed" || c.cat === "F3 route changed"; }],
    ["conf", "documents conflict", "v-conf", function (c) { return c.cat === "Documents conflict"; }],
    ["st", "reaches or leaves endorsed or operational", "v-cat", function (c) { return c.cat.indexOf("Status reaches") === 0; }]];
  V.HKIND = HKIND;
  V.HCELLS = ["F1", "F2", "F3", "F4", "F7", "F8", "F9", "F10"];
  V.historySummary = function (H, el, tiers) {
    var ch = H.changes.filter(function (c) { return !tiers || tiers.indexOf(c.tier) >= 0; }), max = 1, by = {};
    V.HCELLS.forEach(function (f) { by[f] = HKIND.map(function (k) { return ch.filter(function (c) { return c.cell === f && k[3](c); }).length; }); });
    V.HCELLS.forEach(function (f) { max = Math.max(max, by[f].reduce(function (a, b) { return a + b; }, 0)); });
    el.innerHTML = '<div class="bal">' + V.HCELLS.map(function (f) {
      return '<div class="bal-row"><div class="bal-lab"><b>' + f + "</b> " + S.esc(GHEAD[f]) + '</div><div class="bal-bar hbar">' + HKIND.map(function (k, i) {
        var n = by[f][i]; return n ? '<span class="' + k[2] + '" style="width:' + (100 * n / max) + '%" title="' + S.esc(GHEAD[f] + ": " + k[1] + ", " + n) + '">' + (n * 100 / max >= 6 ? n : "") + "</span>" : "";
      }).join("") + "</div></div>";
    }).join("") + '</div><div class="pet-legend small">' + HKIND.map(function (k) { return '<span><i class="' + k[2] + '"></i>' + k[1] + "</span>"; }).join("") + "</div>";
  };
  /* one project's grid: a column per document in order of publication, three squares (one per model) per cell */
  V.historyGrid = function (H, k, el) {
    var P = H.projects[k]; if (!P) { el.innerHTML = ""; return; }
    function cls(f, v) {
      if (!v || !v[0]) return v && v[1] === "conflict" ? "v-conf" : "v-un";
      if (f === "F3") return v[0] === "none_stated" ? "v-un" : "v-cat";
      return v[0] === PROT[f] ? "v-pro" : "v-non";
    }
    var head = "<tr><th></th>" + P.docs.map(function (d, i) { return '<th class="doc" title="' + S.esc((d && d.t) || "") + '">' + (i + 1) + ". " + S.esc(d ? (d.date || "") + " " + (d.t || d.id || "").slice(0, 34) : "") + "</th>"; }).join("") + "</tr>";
    var body = V.HCELLS.map(function (f) {
      var c = P.cells[f] || {};
      return '<tr><th class="cell">' + f + ' <span class="muted">' + S.esc(GHEAD[f]) + "</span></th>" + P.docs.map(function (d, i) {
        return "<td><span class='trip'>" + S.MODELS.map(function (m) { var v = (c[m[0]] || [])[i]; return '<i class="' + cls(f, v) + '" title="' + S.esc(m[1] + ": " + (v && v[0] ? v[0] : "no value")) + '"></i>'; }).join("") + "</span></td>";
      }).join("") + "</tr>";
    }).join("");
    el.innerHTML = "<div class='scroll-x'><table class='hgrid'>" + head + body + "</table></div>";
  };

  /* the index interval of each project of the given tiers, ordered by the midpoint of the interval (ties by name), with
     the number of the seven features that have a value. No rank numbers: the intervals overlap (Figure 4 of the paper). */
  V.intervals = function (R, rule, el, tiers) {
    var ps = R.projects.filter(function (p) { return !p.masked && tiers.indexOf(p.tier) >= 0 && p.index[rule]; });
    var mid = function (p) { return (p.index[rule][0] + p.index[rule][1]) / 2; };
    ps.sort(function (a, b) { return mid(b) - mid(a) || a.name.localeCompare(b.name); });
    var det = function (p) { var d = p.index["det_" + rule]; return d == null ? "" : d + " of 7"; };
    var ticks = [0, .25, .5, .75, 1];
    el.innerHTML = '<div class="ivchart"><div class="ivc-row ivc-head"><span></span><span class="ivc-track ivc-axis">' + ticks.map(function (t) {
      return '<i style="left:' + (100 * t) + '%">' + (t === 0 || t === 1 ? t.toFixed(0) : t.toFixed(2)) + "</i>";
    }).join("") + '</span><span class="ivc-v">interval</span><span class="ivc-d">features with a value</span></div>' + ps.map(function (p) {
      var iv = p.index[rule], lo = 100 * iv[0], hi = 100 * iv[1];
      return '<div class="ivc-row" title="' + S.esc(p.name + ": " + iv[0].toFixed(2) + " to " + iv[1].toFixed(2) + ", " + det(p) + " features with a value") + '"><span class="ivc-name">' + S.esc(p.name) +
        ' <span class="muted">' + S.esc(p.tier) + '</span></span><span class="ivc-track">' + ticks.map(function (t) { return '<b style="left:' + (100 * t) + '%"></b>'; }).join("") +
        '<span class="ivc-iv" style="left:' + lo + "%;width:" + Math.max(hi - lo, 1.2) + '%"></span><span class="ivc-mid" style="left:' + ((lo + hi) / 2) + '%"></span></span>' +
        '<span class="ivc-v">' + iv[0].toFixed(2) + "–" + iv[1].toFixed(2) + '</span><span class="ivc-d">' + det(p) + "</span></div>";
    }).join("") + "</div>";
    return ps;
  };

  /* agreement of the three models by design question for one group of projects (assets/agreement.json), and, when
     opts.models is set, for each model a marker at the number of projects for which it gives a value (Figure 1 of the
     paper; the numbers are those of Table A1). */
  V.MODEL_MARK = { claude: ["●", "#c2652f"], sol62: ["■", "#1f8a70"], deepseek: ["▲", "#4a5fc1"] };
  V.agreeBars = function (A, g, el, opts) {
    opts = opts || {};
    var M = A.meta, G = A.groups[g], COL = M.colours, n = G.n;
    var TXT = { all3: "#fff", two_silent: "#1d1d1b", two_differs: "#1d1d1b", one: "#1d1d1b", split: "#fff", none: "var(--muted)" };
    var given = {};
    A.projects.forEach(function (p) {
      if (G.tiers ? G.tiers.indexOf(p.tier) < 0 : (g === "core") !== (p.tier !== "T3")) return;
      M.cells.forEach(function (f) { M.models.forEach(function (m, i) { if (p.cells[f].v[i]) { var k = f + "|" + m[0]; given[k] = (given[k] || 0) + 1; } }); });
    });
    el.innerHTML = '<div class="bal' + (opts.models ? " bal-mk" : "") + '">' + M.cells.map(function (f) {
      var seg = M.classes.map(function (c) {
        var w = G.by_question[f][c[0]];
        return w ? '<span style="width:' + (100 * w / n) + "%;background:" + (c[0] === "none" ? "var(--surface-2)" : COL[c[0]]) + ";color:" + TXT[c[0]] + '" title="' + S.esc(f + " " + M.heads[f] + ": " + c[1] + ", " + w + " of " + n + " projects") + '">' + (w * 100 / n >= 6 ? w : "") + "</span>" : "";
      }).join("");
      var mk = opts.models ? '<div class="mk-lanes">' + M.models.map(function (m) {
        var v = given[f + "|" + m[0]] || 0, s = V.MODEL_MARK[m[0]] || ["●", "#555"];
        return '<div class="mk-lane" title="' + S.esc(m[1] + " gives a value for " + v + " of " + n + " projects") + '"><span class="mk" style="left:' + (100 * v / n) + "%;color:" + s[1] + '">' + s[0] + '<em>' + v + "</em></span></div>";
      }).join("") + "</div>" : "";
      return '<div class="bal-row"><div class="bal-lab"><b>' + f + "</b> " + S.esc(M.heads[f]) + '</div><div><div class="bal-bar">' + seg + "</div>" + mk + "</div></div>";
    }).join("") + "</div>";
  };
  V.agreeLegend = function (A, el, opts) {
    opts = opts || {};
    var CLS = { all3: "c-all3", two_silent: "c-two_silent", two_differs: "c-two_differs", one: "c-one", split: "c-split", none: "c-none" };
    el.innerHTML = A.meta.classes.map(function (c) { return '<span><i class="' + CLS[c[0]] + '"></i>' + S.esc(c[1]) + "</span>"; }).join("") +
      (opts.models ? '<span class="mk-leg">Projects for which each model gives a value: ' + A.meta.models.map(function (m) {
        var s = V.MODEL_MARK[m[0]] || ["●", "#555"]; return '<b style="color:' + s[1] + '">' + s[0] + "</b> " + S.esc(m[1]);
      }).join(" ") + "</span>" : "");
  };

  /* rows for the downloads, header first */
  V.rowsIndex = function (R, rule, LB) {
    var head = ["project_id", "project", "tier"].concat(V.GCOLS.map(function (f) { return f + " " + GHEAD[f]; }), V.GCOLS.map(function (f) { return f + " models agreeing"; }), ["index_7_lower", "index_7_upper", "index_4_lower", "index_4_upper", "reading"], LB ? ["legal_basis_rests_on", "cbdc_specific_norm", "legal_basis_models"] : []);
    return [head].concat(V.sorted(R).filter(function (p) { return !p.masked; }).map(function (p) {
      var ix = p.index[rule] || [], ix4 = p.index[rule + "4"] || [];
      return [p.id, p.name, p.tier].concat(V.GCOLS.map(function (f) { return p.cells[f][rule] || (p.cells[f].agree === "conflict" ? "models disagree" : ""); }),
        V.GCOLS.map(function (f) { var v = p.cells[f][rule], n = 0; if (v) S.MODELS.forEach(function (m) { if (p.cells[f].models[m[0]].v === v) n++; }); return v ? n : ""; }),
        [ix[0], ix[1], ix4[0], ix4[1], rule], LB ? [LB[p.id] ? LB[p.id].fields.authority_basis.label : "", LB[p.id] ? LB[p.id].fields.specific_norm.label : "", LB[p.id] ? LB[p.id].summary.basis : ""] : []);
    }));
  };
  V.rowsBalance = function (R, rule) {
    var out = [["tier_group", "cell", "question", "more_privacy", "less_privacy", "models_disagree", "no_value", "projects"]];
    [["core T1+T2", ["T1", "T2"]], ["exploratory T3", ["T3"]]].forEach(function (g) {
      var ps = R.projects.filter(function (p) { return !p.masked && g[1].indexOf(p.tier) >= 0; });
      GCOLS.filter(function (f) { return f !== "F3"; }).forEach(function (f) {
        var k = { pro: 0, non: 0, conf: 0, un: 0 };
        ps.forEach(function (p) { var c = p.cells[f], v = c[rule]; k[v ? (v === PROT[f] ? "pro" : "non") : (c.agree === "conflict" ? "conf" : "un")]++; });
        out.push([g[0], f, GHEAD[f], k.pro, k.non, k.conf, k.un, ps.length]);
      });
    });
    return out;
  };
  V.rowsHistory = function (H, names) {
    return [["project_id", "project", "tier", "cell", "date", "change", "detail", "models", "before (Claude, GPT, DeepSeek)", "after (Claude, GPT, DeepSeek)", "document", "page", "url", "quotation"]].concat(H.changes.map(function (c) {
      var d = c.doc || {};
      return [c.project, names[c.project] || c.project, c.tier, c.cell, c.date, c.kind, c.cat, c.models, (c.before || []).join(" | "), (c.after || []).join(" | "), d.t || d.id || "", d.pg || "", d.u || "", c.q || ""];
    }));
  };
  V.rowsPets = function (P, names, minm) {
    var out = [["technique", "family", "project_id", "project", "tier", "models_naming_it", "endorsed_or_operational"]];
    P.rows.filter(function (x) { return x.table === "retail" && x.models.length >= (minm || 1); }).forEach(function (x) {
      out.push([x.code.replace(/^other:/, ""), x.family, x.project, names[x.project] || x.project, x.tier, x.models.length, x.committed ? "yes" : "no"]);
    });
    return out;
  };

  /* the PET matrix: a row per technique, a column per project, a dot where at least minm models name it (filled: endorsed or operational) */
  var PFAM = ["Cryptographic techniques", "Privacy architecture", "Other technologies", "other named", "Baseline / context"];
  var PFAMLAB = { "other named": "Named outside the list of Nijsse and Pinto" };
  V.petMatrix = function (P, names, tiers, el, opts) {
    opts = opts || {};
    var minm = opts.minModels || 2, tf = opts.tiers;
    var nice = function (c) { return c.replace(/^other:/, "").replace(/_/g, " "); };
    var rows = P.rows.filter(function (x) { return x.table === "retail" && x.models.length >= minm && (!tf || tf.indexOf(x.tier) >= 0) && (opts.baseline || x.family !== "Baseline / context"); });
    var projs = {}; (opts.projects || []).forEach(function (k) { projs[k] = 1; }); rows.forEach(function (x) { projs[x.project] = 1; });
    var PR = Object.keys(projs).sort(function (a, b) { return ((tiers[a] || "") + (names[a] || a)).localeCompare((tiers[b] || "") + (names[b] || b)); });
    var by = {}; rows.forEach(function (x) { (by[x.code] = by[x.code] || {})[x.project] = x; });
    var html = "<tr><th></th>" + PR.map(function (p, i) { return '<th class="proj' + (i && tiers[p] !== tiers[PR[i - 1]] ? " tsep" : "") + '" title="' + S.esc((names[p] || p) + ", " + (tiers[p] || "")) + '">' + S.esc(names[p] || p) + "</th>"; }).join("") + "<th>projects</th></tr>";
    PFAM.forEach(function (fam) {
      var codes = Object.keys(by).filter(function (c) { var x = by[c][Object.keys(by[c])[0]]; return x.family === fam; })
        .sort(function (a, b) { return Object.keys(by[b]).length - Object.keys(by[a]).length || a.localeCompare(b); });
      if (!codes.length) return;
      if (fam === "other named" && opts.foldOther) {
        var any = {}; codes.forEach(function (c) { Object.keys(by[c]).forEach(function (p) { any[p] = (any[p] || 0) + 1; }); });
        html += '<tr class="fam"><th colspan="' + (PR.length + 2) + '">' + S.esc(PFAMLAB[fam]) + "</th></tr>" + '<tr><td class="code">techniques in the documents\' own words</td>' + PR.map(function (p, i) {
          var sep = i && tiers[p] !== tiers[PR[i - 1]] ? ' class="tsep"' : "";
          return "<td" + sep + (any[p] ? ' title="' + S.esc((names[p] || p) + ": " + any[p] + " named") + '"><b class="small">' + any[p] + "</b>" : ">") + "</td>";
        }).join("") + '<td class="n">' + Object.keys(any).length + "</td></tr>";
        return;
      }
      html += '<tr class="fam"><th colspan="' + (PR.length + 2) + '">' + S.esc(PFAMLAB[fam] || fam) + "</th></tr>";
      codes.forEach(function (c) {
        html += '<tr><td class="code">' + S.esc(nice(c)) + "</td>" + PR.map(function (p, i) {
          var x = by[c][p], sep = i && tiers[p] !== tiers[PR[i - 1]] ? ' class="tsep"' : "";
          if (!x) return "<td" + sep + "></td>";
          return "<td" + sep + ' title="' + S.esc((names[p] || p) + " · " + nice(c) + ": " + x.models.length + " of 3 models" + (x.committed ? ", endorsed or operational" : "")) + '"><span class="dotc' + (x.committed ? " c" : "") + '"></span></td>';
        }).join("") + '<td class="n">' + Object.keys(by[c]).length + "</td></tr>";
      });
    });
    el.innerHTML = "<div class='scroll-x'><table class='pmatrix'>" + html + "</table></div>";
    return PR.length;
  };

  /* the techniques named by the most projects, by family */
  V.pets = function (P, el, opts) {
    opts = opts || {};
    var minm = opts.minModels || 2, by = {}, fam = {};
    P.rows.filter(function (x) { return x.table === "retail" && x.models.length >= minm && x.family && x.family !== "Baseline / context"; }).forEach(function (x) {
      (by[x.code] = by[x.code] || {})[x.project] = x.committed ? 2 : Math.max(1, (by[x.code] || {})[x.project] || 0); fam[x.code] = x.family;
    });
    var codes = Object.keys(by).sort(function (a, b) { return Object.keys(by[b]).length - Object.keys(by[a]).length || a.localeCompare(b); }).slice(0, opts.top || 12);
    var max = codes.length ? Object.keys(by[codes[0]]).length : 1;
    var FC = { "Cryptographic techniques": "pf-c", "Privacy architecture": "pf-a", "Other technologies": "pf-o", "other named": "pf-n" };
    el.innerHTML = '<div class="petbars">' + codes.map(function (c) {
      var ps = by[c], n = Object.keys(ps).length, com = Object.keys(ps).filter(function (p) { return ps[p] === 2; }).length;
      return '<div class="pb-row"><div class="pb-lab">' + S.esc(c.replace(/^other:/, "").replace(/_/g, " ")) + '<span class="small muted">' + S.esc(fam[c] === "other named" ? "named outside the list" : fam[c]) + '</span></div><div class="pb-bar"><span class="' + (FC[fam[c]] || "pf-o") + '" style="width:' + (100 * n / max) + '%"><i style="width:' + (100 * com / n) + '%"></i></span><b>' + n + "</b></div></div>";
    }).join("") + "</div>";
  };
})();
