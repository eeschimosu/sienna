/**
 * Renders the film frames, or single stills with --stills 0,1.5,3. Needs `pnpm exec vite --config media/vite.config.ts`
 * running, playwright-core on NODE_PATH or installed next to this file, and CHROME set to a Chromium binary.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require("playwright-core");

const [outDir, flag, list] = process.argv.slice(2);
if (!outDir) throw new Error("usage: node render.mjs <out-dir> [--stills t,t,t]");
mkdirSync(outDir, { recursive: true });

const FPS = 60;
const SECONDS = 15;
const jobs =
  flag === "--stills"
    ? list.split(",").map((t) => ({ t: Number(t), name: `still-${Number(t).toFixed(2).padStart(5, "0")}` }))
    : Array.from({ length: FPS * SECONDS }, (_, i) => ({ t: i / FPS, name: String(i).padStart(4, "0") }));

const lanes = Math.min(7, jobs.length);
await Promise.all(
  Array.from({ length: lanes }, async (_, lane) => {
    const browser = await chromium.launch({ executablePath: process.env.CHROME });
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on("pageerror", (e) => console.error("page error:", e.message));
    await page.goto("http://localhost:5199/media/film.html");
    await page.waitForFunction(() => window.ready);
    await page.evaluate(() => window.ready);
    const size = Math.ceil(jobs.length / lanes);
    for (const { t, name } of jobs.slice(lane * size, (lane + 1) * size)) {
      await page.evaluate((at) => window.seek(at), t);
      await page.screenshot({ path: `${outDir}/${name}.png` });
    }
    await browser.close();
  })
);
