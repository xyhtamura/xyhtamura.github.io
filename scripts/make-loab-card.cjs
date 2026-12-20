// Draws the Loab tile (title and three graphs from the DH2027 paper) to card/loab.png.
//   node scripts/make-loab-card.cjs
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const site = path.resolve(__dirname, "..");
const figures = path.resolve(site, "../loosethreads/active/dh2027-submission/experiment/figures");
const figure = name => "data:image/png;base64," + fs.readFileSync(path.join(figures, name)).toString("base64");

const html = `<!DOCTYPE html>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Averia+Gruesa+Libre&family=Averia+Sans+Libre:wght@400;700&display=swap">
<style>
  body { margin: 0; width: 960px; height: 1200px; box-sizing: border-box; padding: 40px;
         display: grid; grid-template-rows: auto 1fr 300px; gap: 24px;
         background: hsl(258 38% 17%); color: hsl(44 68% 93%); font-family: "Averia Sans Libre", sans-serif; }
  h1 { margin: 0; font: 400 72px/1.04 "Averia Gruesa Libre", serif; color: hsl(42 84% 72%); }
  p { margin: 14px 0 0; font-size: 34px; line-height: 1.2; }
  figure { margin: 0; background: white; border-radius: 34px 14px 40px 18px; overflow: hidden; min-height: 0; padding: 12px; }
  img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; min-height: 0; }
</style>
<header><h1>The Negative of a Word</h1><p>Loab and the Poetics of Embedding Space<br>Xyh Tamura</p></header>
<figure><img src="${figure("fig3-space.png")}"></figure>
<div class="two"><figure><img src="${figure("fig1-cone.png")}"></figure><figure><img src="${figure("fig5-decomposition.png")}"></figure></div>`;

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 1200 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(site, "card/loab.png") });
  } finally {
    await browser.close();
  }
})();
