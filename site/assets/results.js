/* Privacy index page. Reads assets/results.json (scripts/site/build_results_site.py). Rows by tier and name, never by value. */
(function () {
  "use strict";
  var S = window.SITE, $ = function (id) { return document.getElementById(id); };
  var CELL = {
    F1: "Central bank can link online payments to a person", F2: "Intermediary can link online payments to a person",
    F3: "Lawful access route", F4: "Private offline payments available", F7: "Low-identity route",
    F8: "Identity required at onboarding", F9: "Targeted re-identification possible", F10: "Programmable restrictions"
  };
  var VERDICT = { holds: "holds", fails: "does not hold", inconclusive: "inconclusive" };
  var AGREE = { all3: "all three agree", partial: "one or two give a value, none contradicts", conflict: "models disagree", none: "no model gives a value" };
  function pct(x) { return x == null ? "–" : Math.round(100 * x) + "%"; }
  function yn(b) { return b ? "yes" : "no"; }

  Promise.all([S.get("assets/results.json"), S.get("assets/legal_basis.json").catch(function () { return null; })]).then(function (rr) {
    var R = rr[0], L = rr[1], LB = S.views.lbMap(L);
    S.prelim(R.meta); S.provenance(R.meta);
    var RULES = R.meta.rules || [{ key: "maj", label: "Soft agreement: at least two of three models" }, { key: "strict", label: "Hard agreement: all three models" }];
    var rule = RULES[0].key, RL = {};
    RULES.forEach(function (r) { RL[r.key] = r; });

    function hyp() { S.views.hyp(R, rule, $("hyp")); }
    function glance() { S.views.glance(R, rule, $("glance"), { lb: LB }); }
    var rows = R.projects.slice().sort(function (a, b) { return a.tier.localeCompare(b.tier) || a.name.localeCompare(b.name); });
    function paint() {
      var f = $("tier-filter").value, last = "";
      document.querySelector("#rtable tbody").innerHTML = rows.filter(function (p) {
        return f === "all" || (f === "core" ? (p.tier === "T1" || p.tier === "T2") : p.tier === f);
      }).map(function (p) {
        var t = p.talk, head = "", ix = p.index;
        if (p.tier !== last) { last = p.tier; head = '<tr class="grp"><th colspan="9" scope="rowgroup">' + S.esc(S.TIERLABEL[p.tier] || p.tier) + "</th></tr>"; }
        if (p.masked) return head + '<tr class="masked" id="p-' + S.esc(p.id) + '"><td><b>' + S.esc(p.name) + "</b><div class='small muted'>" + S.esc(p.tier) + "</div></td><td colspan='8' class='muted small'>Withheld until the authors' verification. The authors are checking the cells of this project against the sources without seeing the models' answers, so no model value is published yet.</td></tr>";
        var models = S.MODELS.map(function (m) { return "<div class='mrow'><span class='small muted'>" + m[1] + "</span>" + S.ivbar(ix.models[m[0]], "thin") + "</div>"; }).join("");
        var h = t && (p.tier === "T1" || p.tier === "T2") ? yn(t.h[rule][0]) + " · " + yn(t.h[rule][1]) : "<span class='muted'>–</span>";
        return head + '<tr tabindex="0" data-id="' + S.esc(p.id) + '" id="p-' + S.esc(p.id) + '">' +
          "<td><b>" + S.esc(p.name) + "</b><div class='small muted'>" + S.esc(p.tier) + (p.tier === "T3" ? " · exploratory" : "") + "</div></td>" +
          "<td class='ivc'>" + S.ivbar(ix[rule]) + "<div class='small muted'>" + ix["det_" + rule] + " of 7 cells determined</div></td>" +
          "<td class='ivc'>" + (ix[rule + "4"] ? S.ivbar(ix[rule + "4"], "thin") : "–") + "</td>" +
          "<td class='ivc'>" + models + "</td>" +
          "<td>" + S.esc(S.VAL[p.f3[rule]] || p.f3[rule] || "–") + "</td>" +
          "<td class='n'>" + (t ? t.per100[0].toFixed(1) + (t.per100[1] !== t.per100[0] ? "–" + t.per100[1].toFixed(1) : "") + "<div class='small muted'>" + t.pubs + " publications</div>" : "–") + "</td>" +
          "<td class='n'>" + (t ? pct(t.mech) + " · " + pct(t.dec) : "–") + "</td>" +
          "<td class='n'>" + (t && t.gap[rule] ? (t.gap[rule][0] === t.gap[rule][1] ? t.gap[rule][0] : t.gap[rule][0] + "–" + t.gap[rule][1]) + " of 6" : "–") + "</td>" +
          "<td>" + h + "</td></tr>";
      }).join("");
    }
    function setRule(k) {
      rule = k; S.views.ruleSwitchSet($("rulebar"), rule); $("rule-note").textContent = S.views.ruleNote(R, rule);
      hyp(); glance(); paint();
    }
    S.views.ruleSwitch(R, $("rulebar"), rule, setRule);
    $("rule-note").textContent = S.views.ruleNote(R, rule);
    $("hyp").addEventListener("click", function (e) { var b = e.target.closest("button[data-k]"); if (b) setRule(b.getAttribute("data-k")); });
    $("glance").addEventListener("click", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr) detail(tr.getAttribute("data-id")); });
    $("glance").addEventListener("keydown", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr && e.key === "Enter") detail(tr.getAttribute("data-id")); });
    $("tier-filter").addEventListener("change", paint);
    var tb = document.querySelector("#rtable tbody");
    tb.addEventListener("click", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr) detail(tr.getAttribute("data-id")); });
    tb.addEventListener("keydown", function (e) { var tr = e.target.closest("tr[data-id]"); if (tr && e.key === "Enter") detail(tr.getAttribute("data-id")); });

    function detail(id) {
      var p = R.projects.filter(function (x) { return x.id === id; })[0]; if (!p || p.masked) return;
      var cells = ["F1", "F2", "F4", "F7", "F8", "F9", "F10", "F3"].map(function (f) {
        var c = p.cells[f];
        var ms = S.MODELS.map(function (m) {
          var x = c.models[m[0]];
          var st = [x.ds, x.is].filter(function (s) { return s && s !== "untested_or_unreported"; }).join(", ");
          return "<div class='mcell'><b>" + m[1] + ":</b> " + (x.v ? S.esc(S.VAL[x.v] || x.v) : "<span class='muted'>" + S.esc((x.ur || "no value").replace(/_/g, " ")) + "</span>") +
            (st ? " <span class='small muted'>(" + S.esc(st) + ")</span>" : "") +
            (x.q ? "<blockquote>“" + S.esc(x.q) + "”</blockquote><div class='small'>" + S.docLink(x.doc) + "</div>" : (x.doc ? "<div class='small'>" + S.docLink(x.doc) + "</div>" : "")) + "</div>";
        }).join("");
        return "<tr><th scope='row'><b>" + f + "</b><div class='small muted'>" + S.esc(CELL[f]) + "</div></th><td>" + RULES.map(function (r, i) { var v = c[r.key]; return (i === 0 ? "<b>" : "<span class='small'>") + S.esc(r.label) + ": " + S.esc(S.VAL[v] || v || "–") + (i === 0 ? "</b>" : "</span>"); }).join("<br>") + "<div class='small muted'>" + AGREE[c.agree] + "</div></td><td>" + ms + "</td></tr>";
      }).join("");
      var d = $("detail");
      d.hidden = false;
      d.innerHTML = "<h2 style='margin-top:0'>" + S.esc(p.name) + " <span class='small muted'>" + S.esc(S.TIERLABEL[p.tier] || p.tier) + "</span></h2>" +
        "<p class='small'>Index: " + RULES.map(function (r) { return S.esc(r.label.toLowerCase()) + " " + S.ivbar(p.index[r.key]); }).join(" · ") + ". <a href='cells.html#" + S.esc(p.id) + "'>How the cells developed document by document</a> · <a href='documents.html#project=" + S.esc(p.id) + "'>documents</a> · <a href='map.html#" + S.esc(p.id) + "'>map</a>.</p>" +
        "<div class='scroll-x'><table class='ptable cells'><thead><tr><th>Cell</th><th>Value in each reading</th><th>The three models, with the quotation each value rests on</th></tr></thead><tbody>" + cells + "</tbody></table></div>" +
        "<p class='small muted'>Quotations are short extracts (at most " + R.meta.quote_max + " characters) from the official documents; the link opens the issuer's own copy at the page.</p>" +
        (L ? S.views.lbDetail(L, LB[p.id]) : "");
      d.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", "#" + p.id);
    }
    if (!(R.meta.masked || []).length) $("lg-mask").hidden = true;
    hyp(); glance(); paint();
    function fromHash() {
      var start = location.hash.slice(1);
      var p = R.projects.filter(function (x) { return x.id === start; })[0];
      if (p && p.masked) { var row = $("p-" + p.id); if (row) row.scrollIntoView({ block: "center" }); return; }
      if (p) { if (p.tier === "T3" && $("tier-filter").value === "core") { $("tier-filter").value = "all"; paint(); } detail(start); }
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }).catch(function (e) { $("hyp").textContent = "The results could not be loaded (" + e.message + ")."; });
})();
