// Draws Norm's moves as three sheets of pictures, for computers without a graphics card, and his still pictures.
// node scripts/art/norm-strip.mjs          Output: public/norm/base.webp, acts.webp, seat.webp, peek.webp, full.webp, bust.webp and src/three/norm-moves.json
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { lab } from "./norm-lab.mjs";
const W = 260,
  H = 270,
  K = 1.16,
  COLS = 13,
  // One breath, and one swing of his hand
  BREATH = (Math.PI * 2) / 1.9,
  SWAY = (Math.PI * 2) / 10.2;
const w = Math.round(W * K),
  h = Math.round(H * K);
const JSON_FILE = "src/three/norm-moves.json";

/** Opens Norm, lets `film` play moves and saves them as one sheet. Returns [first picture, count, milliseconds] of each move. */
async function sheet(name, film) {
  const { b, p, go, shot, say } = await lab(W, H, K),
    shots = [],
    clips = {};
  // Exact small steps, drawing only the last one
  const tick = (t) =>
    p.evaluate((t) => {
      const n = Math.max(1, Math.round(t * 90));
      for (let i = 1; i <= n; i++) window.norm.step(t / n, i === n);
    }, t);
  /** Saves n pictures over `time` seconds. */
  const clip = async (key, n, time) => {
    clips[key] = [shots.length, n, Math.round((time / n) * 1000)];
    for (let i = 0; i < n; i++) {
      await say("blink", 99);
      await tick(time / n);
      shots.push(await shot());
    }
  };
  const blink = async (key) => {
    clips[key] = [shots.length, 4, 45];
    await say("blink", 0);
    for (let i = 0; i < 4; i++) {
      await tick(0.04);
      shots.push(await shot());
    }
    await say("blink", 99);
  };
  await go(0.2);
  await film({ clip, blink, tick, go, say });
  await b.close();
  const parts = await Promise.all(
    shots.map(async (s, i) => ({
      input: await sharp(s).resize(w, h, { fit: "fill" }).toBuffer(),
      left: (i % COLS) * w,
      top: Math.floor(i / COLS) * h,
    })),
  );
  await sharp({
    create: {
      width: w * COLS,
      height: h * Math.ceil(shots.length / COLS),
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(parts)
    .webp({ quality: 78, alphaQuality: 86, effort: 5 })
    .toFile(`public/norm/${name}.webp`);
  if (clips.rest && name === "base")
    await sharp(shots[clips.rest[0]]).webp({ quality: 90 }).toFile("public/norm/peek.webp");
  console.log(name, shots.length);
  return clips;
}
/** His wave in three parts. The middle one can be repeated. */
const wave = async ({ clip, tick, say, go }, key) => {
  await say("mood", "wave");
  await clip(`${key}Up`, 9, 0.6);
  await clip(`${key}Sway`, 10, SWAY);
  await tick(2.25 - 0.6 - SWAY);
  await clip(`${key}Down`, 9, 0.75);
  await go(2);
};
const films = {
  base: async (c) => {
    const { clip, blink, go, say } = c;
    await say("place", "peek");
    await clip("enter", 27, 1.6);
    await go(BREATH * 2 - 1.6 - 0.2);
    await clip("rest", 10, BREATH);
    await blink("blink");
    await go(1);
    await wave(c, "wave");
    await say("place", "out");
    await clip("step", 12, 0.75);
    await go(BREATH);
    await clip("out", 8, BREATH);
    await wave(c, "outWave");
    await say("place", "peek");
    await clip("back", 9, 0.55);
    await go(2);
    await say("place", "hide");
    await clip("leave", 7, 0.32);
  },
  acts: async ({ clip, go, say }) => {
    await say("place", "peek");
    await go(4);
    for (const [name, parts] of [
      ["look", [[22, 2.8]]],
      ["hat", [[25, 2.4]]],
      ["knock", [[25, 2.3]]],
      [
        "nap",
        [
          [13, 3.5],
          [16, 1.6],
        ],
      ],
      ["slip", [[27, 2.6]]],
      ["point", [[25, 2.8]]],
    ]) {
      await say("act", name);
      for (const [i, [n, time]] of parts.entries()) await clip(name + (i || ""), n, time);
      await go(2.5);
    }
  },
  seat: async (c) => {
    const { clip, blink, go, say } = c;
    await say("place", "seat");
    await go(BREATH);
    await clip("rest", 10, BREATH);
    await blink("blink");
    await go(1);
    await wave(c, "wave");
    await say("mood", "think");
    await clip("thinkIn", 7, 0.45);
    await clip("think", 16, 1.7);
    await say("mood", "idle");
    await clip("thinkOut", 7, 0.5);
    await go(1);
    await say("mood", "talk");
    await clip("talk", 38, 2.95);
    await go(1);
    await say("mood", "listen");
    await clip("listenIn", 6, 0.45);
    await clip("listen", 18, 2.1);
    await say("mood", "idle");
    await clip("listenOut", 6, 0.45);
    await go(1);
    await say("act", "hat");
    await clip("hat", 24, 2.4);
  },
};
// One part can be drawn again alone: node scripts/art/norm-strip.mjs acts, or stills
if (process.argv[2] === "stills") {
  await stills();
  process.exit();
}
const which = process.argv.slice(2).filter((n) => films[n]);
const old = which.length ? JSON.parse(readFileSync(JSON_FILE, "utf8")).sheets : {};
const made = await Promise.all(
  (which.length ? which : Object.keys(films)).map(async (n) => [n, await sheet(n, films[n])]),
);
writeFileSync(
  JSON_FILE,
  JSON.stringify({ w, h, cols: COLS, sheets: { ...old, ...Object.fromEntries(made) } }) + "\n",
);
if (which.length) process.exit();
await stills();
/** The stills for the answer panel and the small face */
async function stills() {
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
}
