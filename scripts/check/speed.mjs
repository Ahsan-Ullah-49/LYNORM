// How busy is the page? Usage: PORT=3211 node scripts/check/speed.mjs <path> <width> [tier]
import { chromium } from "playwright";
const [path = "", w = "1280", tier] = process.argv.slice(2);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
const c = await b.newContext({ viewport: { width: +w, height: +w < 760 ? 844 : 720 } });
if (tier) await c.addInitScript((t) => localStorage.setItem("lynorm-tier", t), tier);
const p = await c.newPage();
await p.addInitScript(() => {
  window.__m = { lcp: 0, cls: 0, long: 0 };
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      window.__m.lcp = e.startTime;
      window.__m.el = e.element?.className || e.element?.tagName;
    }),
  ).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      if (!e.hadRecentInput) window.__m.cls += e.value;
    }),
  ).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      window.__m.long += e.duration;
    }),
  ).observe({ type: "longtask", buffered: true });
});
let kb = 0,
  js = 0;
p.on("response", async (r) => {
  try {
    const s = (await r.request().sizes()).responseBodySize;
    kb += s;
    if (/\.js/.test(r.url())) js += s;
  } catch {}
});
await p.goto(`http://localhost:${process.env.PORT || 3211}/${path}`, { waitUntil: "load" });
await p.waitForTimeout(5000);
const frames = (ms) =>
  p.evaluate(
    (ms) =>
      new Promise((done) => {
        let n = 0,
          worst = 0,
          last = performance.now();
        const t0 = last;
        const f = (t) => {
          n++;
          worst = Math.max(worst, t - last);
          last = t;
          if (t - t0 < ms) requestAnimationFrame(f);
          else done({ fps: Math.round((n * 1000) / (t - t0)), worst: Math.round(worst) });
        };
        requestAnimationFrame(f);
      }),
    ms,
  );
const still = await frames(2500);
const run = frames(3500);
for (let i = 0; i < 16; i++) {
  await p.mouse.wheel(0, 260);
  await p.waitForTimeout(160);
}
console.log(
  JSON.stringify({
    path: path || "home",
    w,
    tier,
    still,
    scroll: await run,
    ...(await p.evaluate(() => window.__m)),
    cost: await p.evaluate(() => window.__cost),
    world: await p.evaluate(() => document.documentElement.dataset.world),
    totalKB: Math.round(kb / 1024),
    jsKB: Math.round(js / 1024),
  }),
);
await b.close();
