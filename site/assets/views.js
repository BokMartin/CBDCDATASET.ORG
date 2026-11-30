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
    var RULES = R.meta.rules || [{ key: "prov", label: "Provisional" }, { key: "strict", label: "Strict" }], RL = {};
    RULES.forEach(function (r) { RL[r.key] = r; });
    return { list: RULES, by: RL, main: RULES[0].key };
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
      return '<div class="card hcard' + (r.key === rule ? " on" : "") + '"><div class="small muted">' + S.esc(r.label) + (r.key === RU.main ? " · main reading" : "") + "</div>" +
        '<div class="verdict v-' + h.verdict + '">' + VERDICT[h.verdict] + "</div>" +
        '<div class="lu" role="img" aria-label="L ' + h.L + ", U " + h.U + " of " + n + '"><span class="lu-range" style="left:' + (100 * h.L / n) + "%;width:" + (100 * (h.U - h.L) / n) + '%"></span><span class="lu-maj" style="left:' + (100 * 8.5 / n) + '%"><i>9 of ' + n + "</i></span>" +
        '<span class="lu-tick" style="left:' + (100 * h.L / n) + '%">L ' + h.L + '</span><span class="lu-tick" style="left:' + (100 * h.U / n) + '%">U ' + h.U + "</span></div>" +
        '<div class="lu-axis"><span>0</span><span>' + n + " core projects</span></div></div>";
    }).join("");
  };

  function gcell(p, f, rule) {
    var c = p.cells[f], v = c[rule], n = 0;
    if (!v && c.agree === "conflict") return '<td><span class="gc g-conf" title="' + S.esc(f + ": the models disagree") + '">≠</span></td>';
    if (!v) return '<td><span class="gc g-un" title="' + S.esc(f + ": no value in this reading") + '">·</span></td>';
    S.MODELS.forEach(function (m) { if (c.models[m[0]].v === v) n++; });
    var cls = f === "F3" ? "g-cat" : (v === PROT[f] ? "g-pro" : "g-non") + (n === 3 ? "3" : "");
    return '<td><span class="gc ' + cls + '" title="' + S.esc(p.name + " · " + f + ": " + (S.VAL[v] || v) + ", " + n + " of 3 models") + '">' + S.esc(S.VAL[v] || v) + "<sup>" + n + "/3</sup></span></td>";
  }
  /* every project in blocks by tier, one coloured square per cell; opts.link: rows link to results.html#<id> */
  V.glance = function (R, rule, el, opts) {
    opts = opts || {};
    var rows = V.sorted(R);
    var head = "<thead><tr><th scope='col' class='gp'>Project</th>" + GCOLS.map(function (f) { return "<th scope='col'><b>" + f + "</b><span>" + GHEAD[f] + "</span></th>"; }).join("") +
      "<th scope='col'><b>Index</b><span>7 cells</span></th><th scope='col'><b>Legal basis</b><span>of the CBDC</span></th></tr></thead>";
    el.innerHTML = (opts.tiers || ["T1", "T2", "T3"]).map(function (t) {
      var ps = rows.filter(function (p) { return p.tier === t; });
      if (!ps.length) return "";
      var body = ps.map(function (p) {
        var name = "<th scope='row' class='gp'>" + (opts.link ? '<a href="results.html#' + S.esc(p.id) + '">' + S.esc(p.name) + "</a>" : S.esc(p.name)) + "</th>";
        if (p.masked) return "<tr class='gmask'>" + name + "<td colspan='" + (GCOLS.length + 1) + "'><span class='gc g-mask'>withheld for now</span></td><td class='glb'>pending</td></tr>";
        return '<tr tabindex="0" data-id="' + S.esc(p.id) + '">' + name + GCOLS.map(function (f) { return gcell(p, f, rule); }).join("") +
          "<td class='gix'>" + S.ivbar(p.index[rule], "thin") + "</td><td class='glb' title='Legal basis of the CBDC: being collected'>pending</td></tr>";
      }).join("");
      return "<section class='card glance'><h3>" + S.esc(S.TIERLABEL[t] || t) + " <span class='small muted'>" + ps.length + " projects</span></h3><div class='scroll-x'><table class='gtable'><colgroup><col class='c-p'>" + GCOLS.map(function () { return "<col>"; }).join("") + "<col class='c-ix'><col class='c-lb'></colgroup>" + head + "<tbody>" + body + "</tbody></table></div></section>";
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
