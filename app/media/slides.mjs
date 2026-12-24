/** Writes the five gallery slides as 2x PNGs: node slides.mjs <out-dir>. Same setup as render.mjs. */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright-core");
const outDir = process.argv[2];
if (!outDir) throw new Error("usage: node slides.mjs <out-dir>");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1270, height: 760 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.error("page error:", e.message));
for (let n = 1; n <= 5; n++) {
  await page.goto(`http://localhost:5199/media/slides.html?n=${n}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${outDir}/slide-${n}.png` });
}
await browser.close();
