// Loads card-wall.html in headless Chrome at a tablet size: screenshots each
// screenful, taps one tile, follows a section chip, and reloads with no network.
//   node scripts/check-wall.cjs <output folder> [width height]
const path = require("path");
const os = require("os");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const [out = ".", width = "1280", height = "800"] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({ viewport: { width: +width, height: +height }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
    const start = Date.now();
    await page.goto("http://localhost:8000/xyhtamura.github.io/card-wall.html");
    console.log("loaded in ms:", Date.now() - start);
    await page.waitForFunction(() => document.documentElement.dataset.offline, null, { timeout: 60000 });
    const info = await page.evaluate(() => ({
      tiles: document.querySelectorAll(".tile").length,
      screensToContact: +(document.querySelector("#contact").offsetTop / innerHeight).toFixed(1),
      sideways: document.documentElement.scrollWidth - innerWidth,
      offline: document.documentElement.dataset.offline,
    }));
    console.log(JSON.stringify(info));
    for (let i = 0; i < Math.ceil(info.screensToContact) + 1; i++) {
      await page.evaluate(n => scrollTo({ top: n * (innerHeight - 60), behavior: "instant" }), i);
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(out, `wall-${width}-${i}.jpg`), quality: 70 });
    }
    await page.click('#bar a[href="#writing"]');
    await page.waitForTimeout(1200);
    console.log("chip: Writing heading at y", await page.evaluate(() => Math.round(document.querySelector("#writing").getBoundingClientRect().top)));
    await page.locator("#writing .tile").first().click();
    console.log("tap:", await page.evaluate(() => ({
      open: document.querySelector("#viewer").open,
      title: document.querySelector("#viewer h2").textContent,
      link: document.querySelector("#viewer a").href,
    })));
    await page.screenshot({ path: path.join(out, `wall-${width}-tap.jpg`), quality: 70 });
    await context.setOffline(true);
    await page.reload();
    await page.waitForTimeout(1500);
    console.log("no network:", await page.evaluate(async () => {
      const images = [...document.querySelectorAll(".tile img")];
      images.forEach(i => { i.loading = "eager"; });
      await Promise.all(images.map(i => i.decode().catch(() => {})));
      return { tiles: document.querySelectorAll(".tile").length, brokenPictures: images.filter(i => !i.naturalWidth).length };
    }));
    console.log("errors:", errors.length ? [...new Set(errors)].join("\n") : "none");
  } finally {
    await browser.close();
  }
})();
