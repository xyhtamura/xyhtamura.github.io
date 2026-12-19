// Loads card-next.html in headless Chrome, visits every screen, and reports
// pictures that failed to load, tiles outside their box, and script errors.
// Then cuts the network and reloads, to test the offline copy.
//   node scripts/check-card.cjs <output folder> [width height]
// Needs the workspace server on port 8000 and Playwright (PLAYWRIGHT_PATH).
const path = require("path");
const os = require("os");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const [out = ".", width = "1280", height = "800"] = process.argv.slice(2);
const URL_ = "http://localhost:8000/xyhtamura.github.io/card-next.html";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({ viewport: { width: +width, height: +height }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
    await page.goto(URL_);
    const data = await page.evaluate(async () => {
      const { GROUPS } = await import("./card-next.data.js");
      return GROUPS.flatMap(g => g.works.map(w => ({ title: w.title, count: (w.songs || w.media).length })));
    });
    const counts = [6, ...data.map(d => d.count), 0];
    const names = ["home", ...data.map(d => d.title), "contact"];
    for (let i = 0; i < counts.length; i++) {
      await page.evaluate(n => { location.hash = n; }, i);
      await page.reload();
      if (counts[i]) await page.waitForFunction(() => document.querySelector(".cluster")?.tiles, null, { timeout: 15000 });
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const box = document.querySelector(".cluster");
        if (!box) return { shown: 0, outside: 0, smallest: 0 };
        const b = box.getBoundingClientRect();
        const rects = [...box.querySelectorAll(".tile")].map(t => t.getBoundingClientRect());
        return {
          shown: rects.length,
          outside: rects.filter(t => t.left < b.left - 1 || t.right > b.right + 1 || t.top < b.top - 1 || t.bottom > b.bottom + 1).length,
          smallest: Math.round(Math.min(...rects.map(t => Math.min(t.width, t.height)))),
        };
      });
      const bad = r.shown !== counts[i] || r.outside || (counts[i] && r.smallest < 90);
      if (bad) console.log("CHECK", i, names[i], JSON.stringify({ expected: counts[i], ...r }));
      await page.screenshot({ path: path.join(out, `${width}x${height}-${String(i).padStart(2, "0")}.jpg`), quality: 60 });
    }
    console.log("screens:", counts.length);
    await page.waitForFunction(() => /Saved for offline|missing|unavailable/.test(document.querySelector("#offline")?.textContent || ""), null, { timeout: 120000 });
    console.log("offline:", await page.textContent("#offline"));
    await context.setOffline(true);
    await page.evaluate(() => { location.hash = 9; });
    await page.reload();
    await page.waitForFunction(() => document.querySelector(".cluster")?.tiles, null, { timeout: 15000 });
    const offline = await page.evaluate(async () => {
      const audio = new Audio("/mit/media/music/lie.mp3");
      audio.muted = true;
      const song = await new Promise(res => { audio.onloadedmetadata = () => res(audio.duration > 1); audio.onerror = () => res(false); });
      return { title: document.querySelector("h2").textContent, tiles: document.querySelectorAll(".tile").length, song };
    });
    console.log("with network off:", JSON.stringify(offline));
    console.log("errors:", errors.length ? [...new Set(errors)].join("\n") : "none");
  } finally {
    await browser.close();
  }
})();
