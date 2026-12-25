// Screens as a visitor sees them, in a grid. Usage: node scripts/view.mjs <width> <theme> <out.jpg> <cellWidth> <columns> <page>[@scrollScreens] ...
import { chromium } from "playwright";
import sharp from "sharp";
const [w, theme, out, cw, cols, ...spots] = process.argv.slice(2);
const phone = +w < 760,
  h = phone ? 800 : 760;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const c = await b.newContext({
  viewport: { width: +w, height: h },
  isMobile: phone,
  hasTouch: phone,
});
await c.addInitScript((t) => {
  localStorage.setItem("lynorm-theme", t);
  localStorage.setItem("lynorm-tier", "off");
}, theme);
const shots = [];
for (let i = 0; i < spots.length; i += 3)
  shots.push(
    ...(await Promise.all(
      spots.slice(i, i + 3).map(async (s) => {
        const [x, n = 0] = s.split("@");
        const p = await c.newPage();
        await p.goto(`http://localhost:${process.env.PORT || 3211}/${x === "home" ? "" : x}`);
        await p.waitForTimeout(500);
        for (let k = 1; k <= Math.ceil(+n); k++) {
          await p.evaluate(
            (v) => window.scrollTo({ top: v, behavior: "instant" }),
            Math.min(k, +n) * h,
          );
          await p.waitForTimeout(200);
        }
        await p.waitForTimeout(1600);
        const r = await sharp(await p.screenshot())
          .resize(+cw)
          .toBuffer({ resolveWithObject: true });
        await p.close();
        return r;
      }),
    )),
  );
const ch = shots[0].info.height;
await sharp({
  create: {
    width: +cols * (+cw + 8),
    height: Math.ceil(shots.length / +cols) * (ch + 8),
    channels: 3,
    background: "#0f0",
  },
})
  .composite(
    shots.map((s, i) => ({
      input: s.data,
      left: (i % +cols) * (+cw + 8),
      top: Math.floor(i / +cols) * (ch + 8),
    })),
  )
  .jpeg({ quality: 80 })
  .toFile(out);
await b.close();
