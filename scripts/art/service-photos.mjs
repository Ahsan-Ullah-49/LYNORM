// Five pictures of "Our services", from Unsplash: node scripts/art/service-photos.mjs [folder with <key>.jpg originals]
// Free for commercial use under the Unsplash License (https://unsplash.com/license).
// To change one: put the new photo id and its maker here, set the crop, run the script.
// The other two (website, AI) are drawn by scripts/art/service-art.mjs.
import sharp from "sharp";
import { mkdir, readFile, stat } from "node:fs/promises";
const photos = [
  // key, slug, id, maker, page, tall crop: middle x and width, wide crop: middle x and y (0 to 1)
  [
    "video",
    "video-editing",
    "1492619193369-af2352531443",
    "@jakobowens1",
    "8-iudQ2otb8",
    0.5,
    0.538,
    0.5,
    0.42,
  ],
  [
    "marketing",
    "digital-marketing",
    "1674027001840-1a3e834eb73f",
    "@growtika",
    "70L6WwrvSC0",
    0.485,
    0.66,
    0.485,
    0.5,
  ],
  [
    "social",
    "social-media-management",
    "1694109010480-2f7aa9ceb339",
    "@manas_rb",
    "D5FEtPXHpPs",
    0.5,
    1,
    0.5,
    0.66,
  ],
  [
    "software",
    "software-development",
    "1669023414180-4dcf35d943e1",
    "@growtika",
    "FQ3lFA4Zi58",
    0.46,
    0.76,
    0.5,
    0.5,
  ],
  [
    "design",
    "graphic-design",
    "1561070791-36c11767b26a",
    "@balazsketyi",
    "FeuEg-8XlA8",
    0.5,
    1,
    0.5,
    0.7,
  ],
];
await mkdir("public/service-art", { recursive: true });
const inside = (v, max) => Math.round(Math.min(max, Math.max(0, v)));
for (const [key, slug, id, , , tx, tw, wx, wy] of photos) {
  const src = process.argv[2]
    ? await readFile(`${process.argv[2]}/${key}.jpg`)
    : Buffer.from(
        await (
          await fetch(`https://images.unsplash.com/photo-${id}?w=2800&q=90&fm=jpg&fit=max`)
        ).arrayBuffer(),
      );
  const { width: w, height: h } = await sharp(src).metadata();
  // Tall. A crop wider than the photo allows gets its plain ground continued above and below.
  const cw = Math.round(w * tw),
    want = Math.round(cw * 1.25),
    use = Math.min(want, h),
    more = want - use > 8 ? want - use : 0,
    ch = use + more,
    top = Math.round(more * 0.52);
  const part = await sharp(src)
    .extract({
      left: inside(w * tx - cw / 2, w - cw),
      top: inside((h - use) / 2, h - use),
      width: cw,
      height: use,
    })
    .toBuffer();
  let full = part;
  if (more) {
    // The continued ground comes from the outermost rows, smoothed so the grain does not turn into stripes.
    const band = async (y, tall) => {
      const rows = 60,
        n = 6,
        from = Math.min(y, use - rows),
        { data, info } = await sharp(part)
          .extract({ left: 0, top: from, width: cw, height: rows })
          .removeAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
      const px = Buffer.alloc(n * 3),
        step = Math.floor(cw / n);
      // The middle value of each stretch, so a small bright thing on the edge does not become a streak.
      for (let c = 0; c < n; c++)
        for (let k = 0; k < 3; k++) {
          const v = [];
          for (let r = 0; r < rows; r++)
            for (let x = c * step; x < (c + 1) * step; x += 3)
              v.push(data[(r * info.width + x) * info.channels + k]);
          px[c * 3 + k] = v.sort((a, b) => a - b)[v.length >> 1];
        }
      return sharp(px, { raw: { width: n, height: 1, channels: 3 } })
        .resize(cw, tall, { fit: "fill", kernel: "cubic" })
        .png()
        .toBuffer();
    };
    const fade = (up) =>
      Buffer.from(
        `<svg width="${cw}" height="60"><defs><linearGradient id="g" x1="0" x2="0" y1="${up ? 0 : 1}" y2="${up ? 1 : 0}"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="${cw}" height="60" fill="url(#g)"/></svg>`,
      );
    const soft = async (y, up) =>
      sharp(await band(y, 60))
        .ensureAlpha()
        .composite([{ input: fade(up), blend: "dest-in" }])
        .png()
        .toBuffer();
    full = await sharp({ create: { width: cw, height: ch, channels: 3, background: "#000" } })
      .composite([
        { input: await band(0, top), left: 0, top: 0 },
        { input: await band(use - 24, more - top), left: 0, top: top + use },
        { input: part, left: 0, top },
        { input: await soft(0, true), left: 0, top },
        { input: await soft(use - 24, false), left: 0, top: top + use - 60 },
      ])
      .png()
      .toBuffer();
  }
  await sharp(full)
    .resize(1280, 1600)
    .webp({ quality: 88, effort: 6 })
    .toFile(`public/service-art/${slug}.webp`);
  const ww = Math.round(Math.min(w, (h * 10) / 7)),
    wh = Math.round(ww * 0.7);
  await sharp(src)
    .extract({
      left: inside(w * wx - ww / 2, w - ww),
      top: inside(h * wy - wh / 2, h - wh),
      width: ww,
      height: wh,
    })
    .resize(1500, 1050)
    .webp({ quality: 88, effort: 6 })
    .toFile(`public/service-art/${slug}-wide.webp`);
  console.log(
    slug,
    (await stat(`public/service-art/${slug}.webp`)).size >> 10,
    (await stat(`public/service-art/${slug}-wide.webp`)).size >> 10,
    "KB",
  );
}
// The square cut of the video picture, for the wide screens of the Services page: the whole monitor.
await sharp("public/service-art/video-editing-wide.webp")
  .extract({ left: 212, top: 0, width: 1050, height: 1050 })
  .webp({ quality: 90, effort: 6 })
  .toFile("public/service-art/video-editing-square.webp");
