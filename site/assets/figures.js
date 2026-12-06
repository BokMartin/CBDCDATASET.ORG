/* Figures of the paper (MB 6 Dec 2026): the five figures drawn by the views the other pages use (views.js, map.js), from
   the same data files, in the main reading (soft agreement). scripts/site/capture_figures.js takes the PNG of each
   .fig-body for the manuscript, so the paper and the website cannot show different numbers or colours.
   When every figure is drawn, <html> gets data-figures="ready". */
(function () {
  "use strict";
  var S = window.SITE, V = S.views, $ = function (id) { return document.getElementById(id); };
  var CAP = {
    1: "Model agreement by feature in the core projects. For each feature the bars show how many of the 16 cells have all three models agreeing, two agreeing with the third silent, two agreeing with the third dissenting, one model only, no majority and no model. The markers under each bar show how many values each of the three models reports.",
    2: "Heat map of the 16 core projects by the eight design features. Cell colour shows the agreed value as more privacy (blue) or less privacy (orange), darker where all three models agree; the lawful access route (F3) has no direction. A marker shows the status of the claim: none for considered or tested, ◆ for endorsed or operational, ◇ where the status is unclear or the agreeing models differ.",
    3: "World map of the 44 projects in the frame. Colours show the midpoint of the stated-design privacy index for the 16 core projects; hatching marks projects with three or fewer of the seven features determined, whose interval is wider than 0.5. Tier 3 projects are shown in a muted pattern.",
    4: "Index intervals per core project as horizontal ranges from the lower to the upper bound, with the midpoint marked. Projects are ordered by their midpoint, without ranking language. The last column gives the number of the seven features determined.",
    5: "Map of the legal basis of the 44 projects. Colours show whether a CBDC-specific norm is in force, a bill is pending, legislation is announced, nothing was found or the models disagree."
  };
  Object.keys(CAP).forEach(function (k) { $("cap" + k).textContent = CAP[k]; });
  var staff = S.SRC === "corroborate" ? "&staff=corroborate" : "";
  var maps = [["f3-map", "index"], ["f5-map", "legal"]].map(function (m) {
    return new Promise(function (ok) {
      var fr = $(m[0]);
      fr.addEventListener("load", function () {
        var w = fr.contentWindow, n = 0;
        // wait until map.js has drawn the shapes and the legend, then fit the frame to its content
        (function wait() {
          var d = w.document, done = d.querySelector("#map path.proj") && d.querySelector("#legend span");
          if (done || n++ > 100) { fr.style.height = d.querySelector(".map-box").offsetHeight + "px"; ok(); } else setTimeout(wait, 50);
        })();
      });
      fr.src = "map.html?embed&static&mode=" + m[1] + staff;
    });
  });
  var data = Promise.all([S.get("assets/results.json"), S.get("assets/agreement.json")]).then(function (r) {
    var R = r[0], A = r[1], rule = V.rules(R).main;
    S.prelim(R.meta);
    V.agreeBars(A, "core", $("f1-bars"), { models: true });
    V.agreeLegend(A, $("f1-legend"), { models: true });
    V.glance(R, rule, $("f2-grid"), { tiers: ["T1", "T2"], cols: false });
    V.glanceLegend($("f2-legend"));
    V.intervals(R, rule, $("f4-iv"), ["T1", "T2"]);
  });
  Promise.all([data].concat(maps)).then(function () { document.documentElement.setAttribute("data-figures", "ready"); },
    function (e) { $("fig1-body").textContent = "The figures could not be drawn (" + e.message + ")."; });
})();
