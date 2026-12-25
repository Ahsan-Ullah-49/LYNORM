// Screens of one page with the 3D scene on, taken while scrolling down.
// node scripts/look.mjs <width> <height> <tier: full|phone|soft|off> <theme> <out.jpg> <path> <stop,stop,...>
// A stop is a selector plus an optional offset in screens: ".svc-sec+0.5". PORT defaults to 3211.
import { chromium } from "playwright";
import sharp from "sharp";
const [w, h, tier, theme, out, path, stops] = process.argv.slice(2);
const W = Number(w),
  H = Number(h),
  phone = W < 760;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const c = await b.newContext({
  viewport: { width: W, height: H },
  hasTouch: phone,
  isMobile: phone,
});
await c.addInitScript(
  ([t, th]) => {
    localStorage.setItem("lynorm-theme", th);
    localStorage.setItem("lynorm-tier", t);
    localStorage.setItem("lynorm-cookies", "no");
  },
  [tier, theme],
);
const p = await c.newPage();
p.setDefaultTimeout(60000);
p.on("pageerror", (e) => console.log("ERR", e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.log("console:", m.text().slice(0, 200));
});
await p.goto(`http://localhost:${process.env.PORT || 3211}${path === "home" ? "/" : path}`);
await p.addStyleTag({ content: ".cookies{display:none!important}" });
await p.waitForTimeout(tier === "off" ? 1500 : 6000);
const shots = [];
for (const s of stops.split(",")) {
  const [sel, off] = s.split("+");
  const y = await p.evaluate(
    ([q, o]) =>
      (q === "top" ? 0 : document.querySelector(q).getBoundingClientRect().top + scrollY) +
      Number(o || 0) * innerHeight,
    [sel, off],
  );
  const from = await p.evaluate(() => scrollY);
  for (let i = 1; i <= 4; i++) {
    await p.evaluate((v) => window.scrollTo(0, v), from + ((y - from) * i) / 4);
    await p.waitForTimeout(120);
  }
  if (process.env.CLICK) {
    await p.locator(process.env.CLICK).first().click();
  }
  await p.waitForTimeout(tier === "off" ? 1000 : Number(process.env.WAIT || 2600));
  shots.push(await p.screenshot({ type: "jpeg", quality: 82 }));
}
const cols = phone ? 5 : 2,
  cw = phone ? 320 : 900,
  ch = Math.round((cw * H) / W),
  rows = Math.ceil(shots.length / cols);
await sharp({
  create: { width: cols * (cw + 8), height: rows * (ch + 8), channels: 3, background: "#888" },
})
  .composite(
    await Promise.all(
      shots.map(async (s, i) => ({
        input: await sharp(s).resize(cw, ch).toBuffer(),
        left: (i % cols) * (cw + 8),
        top: Math.floor(i / cols) * (ch + 8),
      })),
    ),
  )
  .jpeg({ quality: 82 })
  .toFile(out);
await b.close();
