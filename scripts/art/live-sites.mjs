// Pictures of a live client website for the home page frame, saved in public/live.
// node scripts/art/live-sites.mjs <key> <url> <wide|phone> <scroll,scroll> <header height> [round logo: x,y,r]
// Example: node scripts/art/live-sites.mjs food-point https://aufp.vercel.app wide 900,1400 68
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const [key, url, kind, ys, bar, round] = process.argv.slice(2);
// A changed picture needs a new file name. PRE=b saves b0, b1, b2 and bbar.
const pre = process.env.PRE || "";
const phone = kind === "phone",
  w = phone ? 390 : 1440,
  h = phone ? 844 : 900,
  k = phone ? 2 : 1;
mkdirSync("public/live", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const p = await (
  await b.newContext({
    viewport: { width: w, height: h },
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: k,
  })
).newPage();
p.setDefaultTimeout(25000);
await p.goto(url, { waitUntil: "domcontentloaded" });
await p.waitForTimeout(8000);
const save = (img, name) =>
  sharp(img).webp({ quality: 80 }).toFile(`public/live/${key}-${kind}-${pre}${name}.webp`);
// The opening video is dark at times: keep its brightest moment.
let best = -1,
  first;
for (let i = 0; i < 6; i++) {
  const f = await p.screenshot(),
    v = (await sharp(f).greyscale().stats()).channels[0].mean;
  if (v > best) {
    best = v;
    first = f;
  }
  await p.waitForTimeout(1700);
}
await save(first, 0);
let end = h,
  n = 1;
for (const y of ys.split(",").map(Number)) {
  const from = await p.evaluate(() => scrollY);
  for (let i = 0; i < 10; i++) {
    if (phone) await p.evaluate((d) => scrollBy(0, d), (y - from) / 10);
    else await p.mouse.wheel(0, (y - from) / 10);
    await p.waitForTimeout(70);
  }
  await p.waitForTimeout(6000);
  const at = await p.evaluate(() => Math.round(scrollY));
  if (n === 1) {
    const H = round ? 140 : Number(bar),
      shot = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: H } });
    const [cx, cy, r] = (round || "0,0,0").split(",").map(Number);
    const mask = Buffer.from(
      `<svg width="${w * k}" height="${H * k}" viewBox="0 0 ${w} ${H}"><rect width="${w}" height="${bar}"/><circle cx="${cx}" cy="${cy}" r="${r}"/></svg>`,
    );
    await save(
      await sharp(shot)
        .ensureAlpha()
        .composite([{ input: mask, blend: "dest-in" }])
        .png()
        .toBuffer(),
      "bar",
    );
  }
  // The fixed header is saved on its own. Bars and buttons that stay on the screen would show in every picture.
  await p.evaluate(() =>
    document.querySelectorAll("body *").forEach((e) => {
      const c = getComputedStyle(e),
        q = e.getBoundingClientRect();
      if (
        c.position === "fixed" ||
        (c.position === "sticky" && q.top < 60 && q.height < 200 && q.width > innerWidth / 2)
      )
        [e, ...e.querySelectorAll("*")].forEach((x) => {
          // Without this a header with a transition is still there in the picture.
          x.style.setProperty("transition", "none", "important");
          x.style.setProperty("visibility", "hidden", "important");
        });
    }),
  );
  await p.waitForTimeout(200);
  const over = Math.max(0, end - at);
  await save(
    await sharp(await p.screenshot())
      .extract({ left: 0, top: over * k, width: w * k, height: (h - over) * k })
      .toBuffer(),
    n++,
  );
  end = at + h;
  await p.evaluate(() =>
    document
      .querySelectorAll("[style*=visibility]")
      .forEach((e) => e.style.removeProperty("visibility")),
  );
}
console.log(key, kind, "brightest", best.toFixed(0));
await b.close();
