// Usage: node scripts/sheet.mjs <columns> <cellWidth> <out.jpg> <image> <image> ...
import sharp from "sharp";
const [, , cols, w, out, ...files] = process.argv;
const cells = await Promise.all(
  files.map((f) => sharp(f).resize({ width: +w }).toBuffer({ resolveWithObject: true })),
);
const h = Math.max(...cells.map((c) => c.info.height)) + 6;
const rows = Math.ceil(cells.length / cols);
await sharp({
  create: { width: cols * (+w + 6), height: rows * h, channels: 3, background: "#00ff88" },
})
  .composite(
    cells.map((c, i) => ({
      input: c.data,
      left: (i % cols) * (+w + 6),
      top: Math.floor(i / cols) * h,
    })),
  )
  .jpeg({ quality: 78 })
  .toFile(out);
