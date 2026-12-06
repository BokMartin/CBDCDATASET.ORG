/* CBDC privacy dataset: shared site script. Header, footer, theme, data loading, labels, link builders.
   No build step, no third-party requests: the page talks to nothing but its own files until a visitor clicks
   an outbound link (issuer, Internet Archive, translation service). */
(function () {
  "use strict";
  var S = (window.SITE = {});
  var NAV = [["index.html", "Results"], ["documents.html", "Documents"], ["data.html", "Databases"], ["method.html", "Method"], ["replicate.html", "Replicate"], ["paper.html", "Paper"], ["about.html", "About"]];
  var UNDER = { "results.html": "index.html", "cells.html": "index.html", "pets.html": "index.html", "map.html": "index.html", "agreement.html": "index.html", "paragraphs.html": "data.html", "translation.html": "documents.html", "figures.html": "paper.html" };
  S.REPO = "https://github.com/BokMartin/CBDCDATASET.ORG";
  var here = location.pathname.split("/").pop() || "index.html";
  var navHere = UNDER[here] || here;
  // embed mode (a page shown inside another, e.g. the map on the home page): no header or footer, links open in the parent
  S.embed = /[?&]embed\b/.test(location.search);
  if (S.embed) {
    document.documentElement.classList.add("embed");
    var base = document.createElement("base"); base.target = "_top"; document.head.appendChild(base);
  }

  // theme: follows the system, a visitor may override it (kept only in their browser)
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var saved = store("theme");
  if (saved === "light" || saved === "dark") document.documentElement.setAttribute("data-theme", saved);
  S.store = store;

  var header = document.querySelector("header.site");
  if (header && !S.embed) {
    header.innerHTML = '<a class="skip" href="#main">Skip to content</a><div class="in"><a class="brand" href="index.html">CBDC <span>privacy</span> dataset</a>' +
      '<nav class="main" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === navHere ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") + "</nav>" +
      '<button class="theme-btn" type="button" aria-label="Switch colour theme">◐</button></div>';
    header.querySelector(".theme-btn").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next); store("theme", next);
      document.dispatchEvent(new Event("themechange"));
    });
  }
  /* feedback: a plain e-mail link to the authors (no form, no server, nothing stored by the site). The addresses are put
     together in the browser, not written whole in the page, which keeps simple address harvesters away. Empty: no link. */
  var FEEDBACK = [["martin.bok", "vse.cz"]];  // [user, domain] pairs (MB 30 Nov 2026: his address only)
  S.feedbackHref = function (topic) {
    if (!FEEDBACK.length) return "";
    return "mailto:" + FEEDBACK.map(function (a) { return a[0] + "@" + a[1]; }).join(",") + "?subject=" + encodeURIComponent("CBDC privacy dataset: " + (topic || "feedback or idea"));
  };
  S.feedbackLink = function (label, topic, cls) {
    var h = S.feedbackHref(topic); return h ? '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + h + '">' + label + "</a>" : "";
  };
  var footer = document.querySelector("footer.site");
  if (footer && !S.embed) footer.innerHTML = '<div class="in"><div><strong>Bok, M. &amp; Stroukal, D. (2026).</strong> <em>Measuring privacy in retail CBDCs with large language models: an open dataset and index from official documents</em>. Manuscript.</div>' +
    '<div>Data and documentation CC BY 4.0 · code MIT · source on <a href="https://github.com/BokMartin/CBDCDATASET.ORG">GitHub</a>. Official documents are not redistributed: every row links to its issuer.</div>' +
    (S.feedbackHref() ? "<div>Questions, corrections or ideas? " + S.feedbackLink("Send feedback to Martin Bok") + ".</div>" : "") +
    '<div>No cookies, no analytics, no third-party scripts.</div></div>';

  S.esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  S.fmt = function (n) { return n == null ? "" : Number(n).toLocaleString("en-GB"); };
  /* staff-research switch (MB 2 Dec 2026, after audit A8 Q7). The main data count staff research published under an
     authors'-views disclaimer as issuer evidence, as the results of 30 Nov 2026 did, with a note. The files ending in
     _corroborate apply the frozen source rule: such research corroborates only. The choice is kept in the address (?staff=corroborate) or in the
     visitor's browser, so the embedded map follows the page around it. */
  var SRC_FILES = ["assets/results.json", "assets/pets.json", "assets/cell_history.json", "assets/paragraphs.json", "assets/agreement.json"];
  S.SRC = (function () {
    var m = /[?&]staff=(issuer|corroborate)\b/.exec(location.search);
    if (m) { store("staff", m[1]); return m[1]; }
    return store("staff") === "corroborate" ? "corroborate" : "issuer";
  })();
  S.get = function (f) {
    if (S.SRC === "corroborate" && SRC_FILES.indexOf(f) >= 0) f = f.replace(/\.json$/, "_corroborate.json");
    return fetch(f + (f.indexOf("?") < 0 ? "?v=" + S.VER : "")).then(function (r) { if (!r.ok) throw new Error(f + " " + r.status); return r.json(); });
  };
  S.srcSwitch = function (el) {
    if (!el) return;
    var opts = [["issuer", "Count as the issuer", "main reading", "Staff research counts as issuer evidence, by the authors' choice of 2 December 2026"],
                ["corroborate", "Corroborate only", "frozen rule", "Staff research published under an authors'-views disclaimer sets no value, as the rule frozen on 23 November 2026 says"]];
    el.innerHTML = '<span class="rs-lab">Staff papers</span><span class="seg" role="group" aria-label="Staff research papers">' + opts.map(function (o) {
      return '<button type="button" data-src="' + o[0] + '" aria-pressed="' + (o[0] === S.SRC) + '" title="' + S.esc(o[3]) + '"><b>' + o[1] + "</b><span>" + o[2] + "</span></button>";
    }).join("") + "</span>";
    el.onclick = function (e) {
      var b = e.target.closest("button[data-src]"); if (!b || b.getAttribute("data-src") === S.SRC) return;
      store("staff", b.getAttribute("data-src"));
      location.href = location.href.replace(/([?&])staff=[a-z]+&?/, "$1").replace(/[?&]$/, "").replace(/[?&]#/, "#");
    };
  };

  S.CAT = {
    evidence: { label: "Evidence", long: "Evidence: an official document of the competent body that the measurement reads" },
    inclined: { label: "Inclined", long: "Inclined: an official document the authors lean towards (joint or wholesale work of the competent body); read as a separate layer that can support, never establish, a finding" },
    companion: { label: "Companion", long: "Companion: cited for status, timeline or legal state, never measured" },
    dropped: { label: "Not used", long: "Not used: does not meet the source rule (another issuer, off topic, no bearing on design or status)" },
    wholesale: { label: "Wholesale", long: "Wholesale only: outside the retail frame" },
    candidate: { label: "Candidate", long: "Candidate: found after the collection, awaiting an author's decision" }
  };
  S.CAT_ORDER = ["evidence", "inclined", "companion", "dropped", "wholesale", "candidate"];
  S.STATUS = {
    LIVE: ["Live", "#1b7f5b"], PILOT: ["Pilot", "#4aa37c"], PREPARATION: ["Preparation", "#2f74b5"], EXPLORATION: ["Exploration", "#8fb7dd"],
    PAUSED: ["Paused", "#d39b3a"], DISCONTINUED: ["Discontinued", "#b5523b"], UNRESEARCHED: ["Status not yet checked", "#b9b4a8"],
    NONE: ["No retail project", "#cfcabe"], BANNED: ["Retail CBDC barred by law", "#7d5a8c"], NA: ["Not applicable", "#cfcabe"]
  };
  S.BY = { author: "decided by an author", model: "model proposal, not yet confirmed by an author" };
  S.lang = function (code, meta) { return code ? (meta.languages[code] || code) : "unknown"; };

  // outbound links: nothing is hosted here
  S.archive = function (u) { return "https://web.archive.org/web/" + u; };
  S.targetLang = function () {
    var t = store("tl"); if (t) return t;
    var n = (navigator.language || "en").slice(0, 2).toLowerCase(); return n || "en";
  };
  S.googlePage = function (u, tl) { return "https://translate.google.com/translate?sl=auto&tl=" + encodeURIComponent(tl) + "&u=" + encodeURIComponent(u); };
  S.googleDocs = function (tl) { return "https://translate.google.com/?sl=auto&tl=" + encodeURIComponent(tl) + "&op=docs"; };
  S.deeplDocs = "https://www.deepl.com/translator/files";

  // results: status banner and provenance (scripts/site/build_results_site.py writes meta into every results file)
  S.MODELS = [["claude", "Claude"], ["sol62", "GPT"], ["deepseek", "DeepSeek"]];
  S.prelim = function (meta) {
    var el = document.getElementById("prelim");
    if (!el || !meta) return;
    el.hidden = false;
    el.innerHTML = "<strong>" + S.esc(meta.status) + ".</strong> The main reading, soft agreement, keeps a value where at least two of the three models agree; hard agreement needs all three. The rule was set on 30 November 2026, after the results were seen. The authors have not checked the cells against the sources." + (meta.masked && meta.masked.length ? " The model values of " + meta.masked.length + " projects are withheld for now." : "") + (meta.staff ? " " + S.esc(meta.staff.note) : "") + " <a href='replicate.html'>Re-run it yourself</a> · <a href='#provenance'>where these numbers come from</a>." +
      '<div class="rulebar srcbar"></div>';
    S.srcSwitch(el.querySelector(".srcbar"));
  };
  S.provenance = function (meta, id) {
    var el = document.getElementById(id || "provenance");
    if (!el || !meta) return;
    var src = meta.sources || {}, R = S.REPO;
    var li = [];
    if (src.freeze) li.push("Instrument frozen before the production run: commit <a href='" + R + "/commit/" + S.esc(src.freeze) + "'><code>" + S.esc(src.freeze.slice(0, 7)) + "</code></a>" + (src.freeze_time ? ", merged " + S.esc(src.freeze_time) : "") + (src.freeze_amendment ? "; amendment 1 at commit <a href='" + R + "/commit/" + S.esc(src.freeze_amendment) + "'><code>" + S.esc(src.freeze_amendment.slice(0, 7)) + "</code></a>" : "") + " (<a href='" + R + "/blob/main/docs/FREEZE_2026-11-23.md'>freeze record</a>). No tag marks it: a tag added later would not show when the freeze happened.");
    if (src.reducer) li.push("Cells reduced by <code>scripts/extraction/reduce_v122.py</code> at commit <a href='" + R + "/tree/" + S.esc(src.reducer) + "'><code>" + S.esc(src.reducer.slice(0, 10)) + "</code></a>" + (src.reducer_pr ? " (<a href='" + R + "/pull/" + S.esc(src.reducer_pr) + "'>pull request " + S.esc(src.reducer_pr) + "</a>, repairs after audit A5)" : "") + (src.cells_date ? ", " + S.esc(src.cells_date) : "") + ".");
    if (src.talk_date) li.push("Talk counts: results of " + S.esc(src.talk_date) + "; hypothesis flags: computed from these talk counts and the cells above" + (src.cells_date ? " (" + S.esc(src.cells_date) + ")" : "") + "; cell history: " + S.esc(src.history_date || src.talk_date) + (src.paragraphs_date ? "; privacy paragraphs (2 of 3 models label a unit relevant and own-voice; facets by 2-of-3 majority): " + S.esc(src.paragraphs_date) : "") + ".");
    li.push("Index and combination rules: <a href='" + R + "/blob/main/scripts/derive_index.py'><code>scripts/derive_index.py</code></a>, <a href='" + R + "/blob/main/docs/REGISTRATION_A_DRAFT_2026-11-23.md'>Registration A</a>, <a href='" + R + "/blob/main/DECISIONS.md'>ADR-012</a>. Website data built by <a href='" + R + "/blob/main/scripts/site/build_results_site.py'><code>scripts/site/build_results_site.py</code></a>.");
    li.push("Input files and their SHA-256: " + Object.keys(meta.inputs || {}).map(function (k) { return "<code title='" + S.esc(meta.inputs[k]) + "'>" + S.esc(k) + "</code>"; }).join(", ") + ". The model outputs, with their quotations, are public in release v1.0.0 of the repository; the full text of the documents is not published.");
    el.innerHTML = "<h2>Where these numbers come from</h2><ul class='small'>" + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
  };
  S.docLink = function (d, label) {
    if (!d) return "";
    var t = S.esc(label || d.t || d.id) + (d.pg ? ", p. " + d.pg : "");
    if (!d.u) return t;
    var u = d.u + (d.pg && /\.pdf($|\?)/i.test(d.u) ? "#page=" + d.pg : "");
    return '<a href="' + S.esc(u) + '" target="_blank" rel="noopener">' + t + " ↗</a>";
  };
  S.VAL = { yes: "yes", no: "no", via_psp: "via intermediary", via_cb: "via central bank", via_both: "via both", none_stated: "none stated", unspecified: "unspecified", "": "–" };
  S.ivbar = function (iv, cls) {
    if (!iv) return "–";
    var lo = 100 * iv[0], hi = 100 * iv[1];
    return '<span class="ivbar ' + (cls || "") + '" role="img" aria-label="from ' + iv[0].toFixed(2) + " to " + iv[1].toFixed(2) + '"><span class="iv" style="left:' + lo + "%;width:" + Math.max(hi - lo, 1.5) + '%"></span></span><span class="ivnum">' + iv[0].toFixed(2) + (iv[1] !== iv[0] ? "–" + iv[1].toFixed(2) : "") + "</span>";
  };
  S.TIERLABEL = { T1: "T1 · core", T2: "T2 · core", T3: "T3 · exploratory, often unfinished CBDC research" };

  // downloads of a chart (PNG) and of the numbers behind it (CSV, Excel). The libraries are vendored and load on first use.
  S.VER = "20261206d";
  var loaded = {};
  S.load = function (src) {
    if (!loaded[src]) loaded[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src + "?v=" + S.VER; s.onload = ok; s.onerror = function () { no(new Error(src)); }; document.head.appendChild(s); });
    return loaded[src];
  };
  function save(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  S.png = function (el, name, win) {
    win = win || window;
    var bg = win.getComputedStyle(win.document.body).backgroundColor;
    var go = function () { var extra = 0; [].forEach.call(el.querySelectorAll(".scroll-x"), function (x) { extra = Math.max(extra, x.scrollWidth - x.clientWidth); }); if (extra > 1) { el.style.width = (el.offsetWidth + extra + 4) + "px"; el.classList.add("exporting"); } return win.htmlToImage.toBlob(el, { width: el.scrollWidth, height: el.scrollHeight, backgroundColor: bg, pixelRatio: 2, filter: function (n) { return !(n.classList && n.classList.contains("dlbar")); } }); };
    return (win.htmlToImage ? Promise.resolve() : win.SITE.load("assets/vendor/html-to-image.min.js")).then(go).then(function (b) { el.classList.remove("exporting"); el.style.width = ""; save(b, name + ".png"); }, function (e) { el.classList.remove("exporting"); el.style.width = ""; throw e; });
  };
  S.table = function (rows, name, fmt) {
    if (fmt === "csv") {
      var q = function (v) { v = v == null ? "" : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      save(new Blob(["﻿" + rows.map(function (r) { return r.map(q).join(","); }).join("\r\n")], { type: "text/csv;charset=utf-8" }), name + ".csv");
      return Promise.resolve();
    }
    return S.load("assets/vendor/xlsx.mini.min.js").then(function () {
      var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), name.slice(0, 31));
      XLSX.writeFile(wb, name + ".xlsx");
    });
  };
  /* a row of download buttons: opts.png() returns [element, window?]; opts.rows() returns an array of rows, the first being the header */
  S.dlbar = function (host, name, opts) {
    var bar = document.createElement("div"); bar.className = "dlbar";
    bar.innerHTML = '<span class="small muted">Download</span>' + (opts.png ? '<button class="btn ghost sm" type="button" data-f="png">PNG</button>' : "") +
      '<button class="btn ghost sm" type="button" data-f="csv">CSV</button><button class="btn ghost sm" type="button" data-f="xlsx">Excel</button>';
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var f = b.getAttribute("data-f"), t = b.textContent; b.disabled = true;
      var p = f === "png" ? (function () { var x = opts.png(); return S.png(x[0], name, x[1]); })() : S.table(opts.rows(), name, f);
      p.then(function () { b.disabled = false; }, function (err) { b.disabled = false; b.textContent = "failed"; setTimeout(function () { b.textContent = t; }, 2500); if (window.console) console.warn(err); });
    });
    host.appendChild(bar);
    return bar;
  };
})();
