#!/usr/bin/env node
/* Figures of the paper as PNG, taken from the website (MB 6 Dec 2026).

   Serves site/ on a local port, opens figures.html in a headless Chromium with the light theme and saves the drawing of
   each figure (the element .fig-body, without the web caption) as figN.png. The paper's figures are therefore the
   website's own views: same code, same data files, same colours and labels.

     node scripts/site/capture_figures.js --out <folder> [--scale 3] [--staff issuer|corroborate]

   Needs Node and Playwright with Chromium (npm install playwright; npx playwright install chromium). Reads only files in
   site/, calls no model and costs nothing. The window is 840 px wide (1120 for the cell grid), so the lettering stays legible at print width; --scale 3 gives
   300 dpi or more at 16.5 cm. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const { chromium } = require("playwright");

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = opt("--out"), SCALE = +opt("--scale", "3"), STAFF = opt("--staff", "issuer");
if (!OUT || !["issuer", "corroborate"].includes(STAFF)) { console.error("usage: capture_figures.js --out <folder> [--scale 3] [--staff issuer|corroborate]"); process.exit(2); }
const WIDTH = { 2: 1120 };
const SITE = path.join(__dirname, "..", "..", "site");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".csv": "text/csv", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain" };

const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^([/\\])+/, "");
  const f = path.join(SITE, p || "index.html");
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(ok => server.listen(0, "127.0.0.1", ok));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 840, height: 1000 }, deviceScaleFactor: SCALE, colorScheme: "light" });
    page.on("pageerror", e => { console.error("page error:", e.message); process.exitCode = 1; });
    await page.goto(base + "figures.html?staff=" + STAFF);
    await page.waitForSelector("html[data-figures=ready]", { timeout: 60000 });
    // the sticky site header and the reading switch would cover a figure in an element screenshot
    await page.addStyleTag({ content: "header.site, .prelim { display: none !important; }" });
    await page.waitForTimeout(500);
    fs.mkdirSync(OUT, { recursive: true });
    for (let n = 1; n <= 5; n++) {
      const f = path.join(OUT, "fig" + n + ".png");
      // the cell grid (Figure 2) needs the width of a desktop window; the others are taken narrower so that their lettering
      // stays legible at print width
      await page.setViewportSize({ width: WIDTH[n] || 840, height: 1000 }); await page.waitForTimeout(400);
      await (await page.$("#fig" + n + "-body")).screenshot({ path: f });
      console.log("wrote", f, crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"));
    }
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
