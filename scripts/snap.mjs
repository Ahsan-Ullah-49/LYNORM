// One long picture per page, side by side. Usage: node scripts/snap.mjs <width> <theme> <out.jpg> <columnWidth> <page> <page> ...
import { chromium } from "playwright";
import sharp from "sharp";
const [w, theme, out, cw, ...pages] = process.argv.slice(2);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const phone = +w < 760;
const c = await b.newContext({
  viewport: { width: +w, height: phone ? 800 : 760 },
  isMobile: phone,
  hasTouch: phone,
});
await c.addInitScript((t) => {
  localStorage.setItem("lynorm-theme", t);
  localStorage.setItem("lynorm-tier", "off");
}, theme);
const pics = await Promise.all(
  pages.map(async (x) => {
    const p = await c.newPage();
    await p.goto(`http://localhost:${process.env.PORT || 3211}/${x === "home" ? "" : x}`);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) {
      await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
      await p.waitForTimeout(150);
    }
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await p.waitForTimeout(900);
    await p.addStyleTag({ content: ".head-bar{position:absolute!important}" });
    const s = await p.screenshot({ fullPage: true });
    await p.close();
    return sharp(s).resize(+cw).toBuffer({ resolveWithObject: true });
  }),
);
const h = Math.min(4000, Math.max(...pics.map((p) => p.info.height)));
const parts = await Promise.all(
  pics.map(async (p, i) => ({
    left: i * (+cw + 10),
    top: 0,
    input:
      p.info.height > h
        ? await sharp(p.data).extract({ left: 0, top: 0, width: +cw, height: h }).toBuffer()
        : p.data,
  })),
);
await sharp({
  create: { width: pics.length * (+cw + 10), height: h, channels: 3, background: "#0f0" },
})
  .composite(parts)
  .jpeg({ quality: 78 })
  .toFile(out);
await b.close();
