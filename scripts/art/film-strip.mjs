// Cuts a clip into one row of small pictures for the timeline of the Video Editing page.
// Start the site first: node scripts/art/film-strip.mjs tide 12
import { chromium } from "playwright";
import sharp from "sharp";
const [name = "tide", count = "12"] = process.argv.slice(2),
  n = +count,
  w = 192,
  h = 108;
const b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage();
await p.goto(`http://localhost:${process.env.PORT || 3211}/privacy`);
const data = await p.evaluate(
  async ([name, n, w, h]) => {
    const v = document.createElement("video"),
      c = document.createElement("canvas"),
      x = c.getContext("2d");
    c.width = w * n;
    c.height = h;
    v.muted = true;
    v.src = `/video/${name}.mp4`;
    await new Promise((r) => (v.onloadeddata = r));
    for (let i = 0; i < n; i++) {
      v.currentTime = ((i + 0.5) / n) * v.duration;
      await new Promise((r) => (v.onseeked = r));
      x.drawImage(v, i * w, 0, w, h);
    }
    return c.toDataURL("image/png");
  },
  [name, n, w, h],
);
await b.close();
await sharp(Buffer.from(data.split(",")[1], "base64"))
  .webp({ quality: 80 })
  .toFile(`public/video/${name}-strip.webp`);
console.log(`public/video/${name}-strip.webp`);
