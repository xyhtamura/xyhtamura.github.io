// Loads selected/ in headless Chrome and reports broken pictures, script
// errors, overflow, hidden works, and whether a section link stays on the page.
//   node scripts/check-selected.cjs <output folder> [width height]
const path = require("path");
const os = require("os");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const [out = ".", width = "1280", height = "800"] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: +width, height: +height } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
    await page.goto("http://localhost:8000/xyhtamura.github.io/selected/", { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const report = await page.evaluate(async () => {
      const images = [...document.querySelectorAll(".collage img")];
      images.forEach(i => { i.loading = "eager"; });
      await Promise.all(images.map(i => i.decode().catch(() => {})));
      const entries = [...document.querySelectorAll(".work-entry")];
      return {
        works: entries.length,
        hidden: entries.filter(e => e.hidden || !e.offsetHeight).map(e => e.id),
        brokenPictures: images.filter(i => !i.naturalWidth).map(i => i.src),
        sideways: document.documentElement.scrollWidth - innerWidth,
        navigationShown: !document.querySelector(".work-navigation").hidden,
        video: document.querySelector("#intro-video").currentSrc,
      };
    });
    console.log(JSON.stringify(report, null, 1));
    await page.screenshot({ path: path.join(out, `sel-${width}-top.jpg`), quality: 60 });
    await page.click('.page-jumps a[href="#more"]');
    await page.waitForTimeout(1200);
    console.log("after section link:", page.url(), "top of More work:",
      await page.evaluate(() => Math.round(document.querySelector("#more").getBoundingClientRect().top)));
    await page.screenshot({ path: path.join(out, `sel-${width}-more.jpg`), quality: 60 });
    await page.locator("#work-impossibility").scrollIntoViewIfNeeded();
    await page.locator("#work-impossibility .slot").first().click();
    console.log("picture viewer open:", await page.evaluate(() => document.querySelector("#viewer").open));
    console.log("errors:", errors.length ? [...new Set(errors)].join("\n") : "none");
  } finally {
    await browser.close();
  }
})();
