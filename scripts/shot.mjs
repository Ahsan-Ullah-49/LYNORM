// Usage: node scripts/shot.mjs <home or services/ai-automation> <width>x<height> <outName> [y,y,y | full] [theme] [flags: touch,still,nogl]
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
// Outside the project, so the dev server does not notice new files.
const SHOTS = process.env.SHOTS || `${tmpdir()}/lynorm-shots`;
const PORT = process.env.PORT || 3211;
mkdirSync(SHOTS, { recursive: true });
const [, , path = "home", size = "1280x720", out = "shot", ys = "0", theme = "story", flags = ""] =
  process.argv;
const [width, height] = size.split("x").map(Number);
const base = process.env.BASE || `http://localhost:${PORT}`;
const gl = flags.includes("nogl")
  ? ["--disable-gpu", "--disable-webgl", "--disable-webgl2", "--disable-3d-apis"]
  : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const b = await chromium.launch({ channel: "chrome", args: gl });
const phone = width < 760;
const ctx = await b.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
  hasTouch: phone,
  isMobile: phone,
  reducedMotion: flags.includes("still") ? "reduce" : "no-preference",
});
await ctx.addInitScript(
  ([t, k]) => {
    try {
      localStorage.setItem("lynorm-theme", t);
      if (k) localStorage.setItem("lynorm-tier", k);
    } catch {}
  },
  [theme, process.env.TIER],
);
const p = await ctx.newPage();
const log = [];
p.on(
  "console",
  (m) =>
    ["error", "warning"].includes(m.type()) && log.push(`${m.type()}: ${m.text().slice(0, 300)}`),
);
p.on("pageerror", (e) => log.push(`pageerror: ${e.message.slice(0, 300)}`));
p.on("response", (r) => r.status() >= 400 && log.push(`${r.status()} ${r.url()}`));
await p.goto(base + "/" + path.replace(/^\//, "").replace(/^home$/, ""), {
  waitUntil: "load",
  timeout: 60000,
});
await p.waitForTimeout(Number(process.env.WAIT || 3500));
const total = await p.evaluate(() => document.documentElement.scrollHeight);
if (ys === "full")
  await p.screenshot({ path: `${SHOTS}/${out}.jpg`, type: "jpeg", quality: 70, fullPage: true });
else
  for (const [i, y] of ys.split(",").entries()) {
    const to = /^[#.]/.test(y)
      ? await p.evaluate(
          (s) => document.querySelector(s).getBoundingClientRect().top + scrollY - 90,
          y,
        )
      : Number(y);
    const from = await p.evaluate(() => scrollY);
    for (let k = 1; k <= 6; k++) {
      await p.evaluate((v) => window.scrollTo(0, v), from + ((to - from) * k) / 6);
      await p.waitForTimeout(110);
    }
    await p.waitForTimeout(Number(process.env.HOLD || 1600));
    await p.screenshot({ path: `${SHOTS}/${out}-${i}.jpg`, type: "jpeg", quality: 72 });
  }
const over = await p.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
console.log(
  JSON.stringify(
    {
      total,
      over,
      world: await p.evaluate(() => document.documentElement.dataset.world),
      log: [...new Set(log)].slice(0, 12),
    },
    null,
    1,
  ),
);
await b.close();
