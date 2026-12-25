// Still picture of the team scene for visitors without 3D (public/world/team.webp). Needs the site on PORT (3211).
import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
p.setDefaultTimeout(60000);
await p.addInitScript(() => {
  localStorage.setItem("lynorm-tier", "full");
  localStorage.setItem("lynorm-cookies", "no");
});
await p.goto(`http://localhost:${process.env.PORT || 3211}/`);
await p.waitForTimeout(5000);
await p.addStyleTag({
  content:
    "html,body{background:transparent!important}.grounds,main>*>*,.head-bar,.peek,.dock,.cookies,.foot{visibility:hidden!important}main>*{background:transparent!important}",
});
await p.evaluate(() => {
  const r = document.querySelector(".us-scene").getBoundingClientRect();
  scrollTo(0, r.top + scrollY - 100);
});
await p.waitForTimeout(6000);
const r = await p.evaluate(() => {
  const q = document.querySelector(".us-scene").getBoundingClientRect();
  return { x: q.x, y: q.y, width: q.width, height: q.height };
});
await sharp(await p.screenshot({ omitBackground: true, clip: r }))
  .webp({ quality: 86 })
  .toFile("public/world/team.webp");
console.log(r);
await b.close();
