// Takes the still pictures of the opening scene, used before the 3D loads and where it cannot run.
// Usage: PORT=3211 node scripts/art/hero-stills.mjs <story|light> <wide|phone> [seven, for the towers of the Services page]   (minutes on a computer with no graphics card)
import { chromium } from "playwright";
import sharp from "sharp";
const [theme, size, scene = "hero"] = process.argv.slice(2);
const wide = size === "wide";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const c = await b.newContext({
  viewport: wide ? { width: 1440, height: 810 } : { width: 420, height: 860 },
  deviceScaleFactor: wide ? 1 : 1.5,
});
await c.addInitScript((t) => {
  localStorage.setItem("lynorm-theme", t);
  localStorage.setItem("lynorm-tier", "full");
}, theme);
// The light that walks from tower to tower stays off, so no tower is caught between two colors.
if (scene === "seven")
  await c.addInitScript(() => {
    const real = window.setInterval;
    window.setInterval = (f, ms, ...r) => (ms === 1900 ? 0 : real(f, ms, ...r));
  });
const p = await c.newPage();
p.setDefaultTimeout(400000);
await p.goto(`http://localhost:${process.env.PORT || 3211}/${scene === "seven" ? "services" : ""}`);
await p.addStyleTag({
  content: "main,header,footer,.dock,.peek,.square-home,.head-bar{visibility:hidden!important}",
});
await p.waitForTimeout(Number(process.env.WAIT || 150000));
const shot = await p.screenshot({ timeout: 100000 });
await sharp(shot)
  .webp({ quality: 80 })
  .toFile(`public/world/${scene}-${theme}${wide ? "" : "-phone"}.webp`);
await b.close();
console.log("done", theme, size);
