// Draws every sample project image. Usage: node scripts/art/covers.mjs [name part]
// Businesses are invented. Replace the files in public/work with real project images.
import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";
import first from "./covers-a.mjs";
import second from "./covers-b.mjs";

const data = async (f, t) => `data:${t};base64,${(await readFile(f)).toString("base64")}`;
const font = await data("src/fonts/archivo-latin.woff2", "font/woff2");
const cup = await data("scripts/art/raw/cup.webp", "image/webp");
const cupW = await data("scripts/art/raw/cup-wide.webp", "image/webp");
const tide = await data("scripts/art/raw/tide.webp", "image/webp");

const base = `@font-face{font-family:A;src:url(${font});font-weight:400 800;font-stretch:100% 125%}*{box-sizing:border-box;margin:0;padding:0}body{font-family:A;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}.a{position:absolute}`;
const tools = {
  W: [1600, 1000],
  S: [1400, 1400],
  T: [1080, 1920],
  V: [1000, 1250],
  cup,
  cupW,
  tide,
  phone: (x, y, w, bg, html) =>
    `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 2.06}px;background:${bg};border-radius:${w * 0.115}px;border:${w * 0.026}px solid #17130f;overflow:hidden">${html}</div>`,
};
const art = { ...first(tools), ...second(tools) };

await mkdir("public/work", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const only = process.argv[2]?.split(",");
const p = await b.newPage();
for (const [name, [[w, h], css, html]] of Object.entries(art)) {
  if (only && !only.some((o) => name.includes(o))) continue;
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(
    `<!doctype html><style>${base}body{width:${w}px;height:${h}px}${css}</style><body>${html}</body>`,
    { waitUntil: "load" },
  );
  await p.evaluate(() => document.fonts.ready);
  await sharp(await p.screenshot())
    .webp({ quality: 84 })
    .toFile(`public/work/${name}.webp`);
  process.stdout.write(name + " ");
}
await b.close();
