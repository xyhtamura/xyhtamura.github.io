// Records a short walk down Foam Green City in headless Chrome, for the card.
// Needs the workspace server on port 8000.
//   node scripts/capture-fgc.cjs
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || path.join(os.homedir(), "node_modules/playwright"));

const out = path.resolve(__dirname, "../card/clips/foam-green-city.mp4");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "fgc-"));
const size = { width: 960, height: 720 };

(async () => {
  const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--use-angle=d3d11"] });
  let video, from, seconds = 8;
  try {
    const context = await browser.newContext({ viewport: size, recordVideo: { dir: temp, size } });
    const started = Date.now();
    const page = await context.newPage();
    await page.goto("http://localhost:8000/foam-green-city/");
    await page.waitForFunction(() => !document.querySelector("#enter").disabled, null, { timeout: 90000 });
    await page.click("#enter");
    await page.addStyleTag({ content: "body * { visibility: hidden !important } canvas { visibility: visible !important }" });
    await page.waitForTimeout(6000);
    from = (Date.now() - started) / 1000;
    await page.waitForTimeout(seconds * 1000);
    video = page.video();
    await context.close();
    const file = await video.path();
    fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(from), "-t", String(seconds), "-i", file,
      "-an", "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", out]);
    console.log("wrote", out);
  } finally {
    await browser.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})();
