// Loads card-picker.html in headless Chrome: hides and moves a work, checks the
// draft preview, and saves to a browser-private file in place of the real one.
//   node scripts/check-picker.cjs <output folder>
const path = require("path");
const os = require("os");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const [out = "."] = process.argv.slice(2);
const base = "http://localhost:8000/xyhtamura.github.io/";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, height] of [[1280, 800], [390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height } });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
      await page.addInitScript(() => {
        window.showSaveFilePicker = async () =>
          (await navigator.storage.getDirectory()).getFileHandle("card-wall.picks.json", { create: true });
      });
      await page.goto(base + "card-picker.html");
      await page.waitForSelector("section");
      const counts = () => page.$$eval("section .head span", s => s.map(n => n.textContent));
      console.log(width, "counts:", (await counts()).join(" | "));
      const music = () => page.$$eval("#music figcaption", f => f.slice(0, 3).map(n => n.textContent));
      const before = await music();
      await page.click(`#music [aria-label="Move ${before[0]} later"]`);
      await page.click(`#music [aria-label="Show ${before[2]}"]`);
      console.log("order:", before.join(", "), "->", (await music()).join(", "));
      console.log("after hiding:", (await counts())[0]);
      console.log("sideways:", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
      await page.screenshot({ path: path.join(out, `picker-${width}.jpg`), quality: 70 });

      const preview = await context.newPage();
      preview.on("pageerror", e => errors.push(e.message));
      await preview.goto(base + "card.html?draft");
      await preview.waitForSelector(".tile");
      console.log("preview music:", await preview.$$eval("#music .tile",
        t => ({ tiles: t.length, first: t.slice(0, 2).map(n => n.getAttribute("aria-label")) })));

      await page.click("#save");
      await page.waitForFunction(() => /^Saved|^Not saved/.test(document.querySelector("#status").textContent));
      console.log("save:", await page.textContent("#status"));
      console.log("file:", await page.evaluate(async () => {
        const handle = await (await navigator.storage.getDirectory()).getFileHandle("card-wall.picks.json");
        const picks = JSON.parse(await (await handle.getFile()).text());
        return { ordered: picks.order.length, hidden: picks.off.length };
      }));
      console.log("errors:", errors.length ? [...new Set(errors)].join("\n") : "none");
      await context.close();
    }
  } finally {
    await browser.close();
  }
})();
