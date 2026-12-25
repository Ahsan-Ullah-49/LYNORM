// Draws Norm's moves as one sheet of pictures, for computers without a graphics card, and his still pictures.
// node scripts/art/norm-strip.mjs          Output: public/norm/moves.webp, peek.webp, full.webp, bust.webp and src/three/norm-moves.json
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { lab } from "./norm-lab.mjs";
const W = 260,
  H = 270,
  K = 1.35,
  COLS = 9,
  SWAY = (Math.PI * 2) / 10.5;
const { b, p, go, shot, say } = await lab(W, H, K);
const shots = [],
  clips = {};
const clip = async (name, n, dt) => {
  clips[name] = [shots.length, n];
  for (let i = 0; i < n; i++) {
    await tick(dt);
    shots.push(await shot());
  }
};
// Exact small steps, drawing only the last one
const tick = (t) =>
  p.evaluate((t) => {
    const n = Math.max(1, Math.round(t * 90));
    for (let i = 1; i <= n; i++) window.norm.step(t / n, i === n);
  }, t);
await go(0.2);
await say("place", "peek");
await clip("enter", 12, 0.055);
await go(1.2);
await clip("peek", 1, 0.02);
await say("mood", "wave");
await clip("rise", 7, SWAY / 10);
await tick(SWAY);
await clip("sway", 10, SWAY / 10);
await go(3);
await say("place", "out");
await clip("step", 9, 0.06);
await go(1.7);
await clip("out", 1, 0.02);
await say("mood", "wave");
await clip("outRise", 7, SWAY / 10);
await tick(SWAY * 2);
await clip("outSway", 10, SWAY / 10);
const w = Math.round(W * K),
  h = Math.round(H * K),
  rows = Math.ceil(shots.length / COLS);
const sheet = await Promise.all(
  shots.map(async (s, i) => ({
    input: await sharp(s).resize(w, h, { fit: "fill" }).toBuffer(),
    left: (i % COLS) * w,
    top: Math.floor(i / COLS) * h,
  })),
);
await sharp({
  create: {
    width: w * COLS,
    height: h * rows,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(sheet)
  .webp({ quality: 82, alphaQuality: 90 })
  .toFile("public/norm/moves.webp");
await sharp(shots[clips.peek[0]]).webp({ quality: 90 }).toFile("public/norm/peek.webp");
writeFileSync("src/three/norm-moves.json", JSON.stringify({ w, h, cols: COLS, clips }) + "\n");
await b.close();
// The stills for the answer panel and the small face
const full = await lab(320, 328, 2);
await full.say("place", "seat");
await full.go(2.2);
await full.say("mood", "wave");
await full.go(0.72);
const pic = await full.shot();
await sharp(pic).webp({ quality: 90 }).toFile("public/norm/full.webp");
await full.go(3);
const calm = await sharp(await full.shot())
  .trim()
  .toBuffer({ resolveWithObject: true });
await sharp(calm.data)
  .extract({
    left: 0,
    top: 0,
    width: calm.info.width,
    height: Math.round(Math.min(calm.info.height, calm.info.width * 0.98)),
  })
  .resize(176)
  .webp({ quality: 90 })
  .toFile("public/norm/bust.webp");
await full.b.close();
console.log("done", shots.length, JSON.stringify(clips));
