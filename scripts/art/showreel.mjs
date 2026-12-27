// Cuts the stand-in showreel behind the opening words, until the team's own showreel is ready.
// Usage: FFMPEG=<path to ffmpeg> node scripts/art/showreel.mjs
// The clips come from mixkit.co (Mixkit Stock Video Free License): mixkit.co/free-stock-video/<name>-<number>.
// Put them in scripts/art/raw/showreel, named by number. The other cuts are our own footage.
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const ff = process.env.FFMPEG || "ffmpeg";
const stock = (n) => `scripts/art/raw/showreel/${n}.mp4`,
  site = "public/live/ahsan-portfolio.mp4";
/** Start and length in seconds */
const cuts = [
  [stock(44062), 1, 2],
  [stock(50605), 2, 1.6],
  [site, 7.4, 2],
  [stock(44076), 2, 1.6],
  [stock(50600), 1, 1.8],
  ["public/video/cup.mp4", 0, 2],
  [stock(44054), 3, 1.6],
  [site, 11, 2],
  [stock(44062), 7, 1.8],
  [stock(50605), 6, 1.6],
];
// One warm look for all of them, close to the maroon of the brand
const look =
  "eq=contrast=1.06:saturation=0.5:brightness=-0.02,colorbalance=rs=.10:bs=-.05:rm=.07:gm=-.03:bm=-.05,fps=25,setsar=1";
const make = (out, w, h, crf) => {
  const fit = `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`;
  execFileSync(ff, [
    ...["-v", "error", "-y"],
    ...cuts.flatMap(([f, from, long]) => ["-ss", String(from), "-t", String(long), "-i", f]),
    "-filter_complex",
    cuts.map((_, i) => `[${i}:v]${fit},${look}[v${i}]`).join(";") +
      ";" +
      cuts.map((_, i) => `[v${i}]`).join("") +
      `concat=n=${cuts.length}:v=1[o]`,
    ...["-map", "[o]", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", String(crf)],
    ...["-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
  ]);
};
make("public/video/showreel.mp4", 1280, 720, 28);
make("public/video/showreel-phone.mp4", 480, 854, 30);
const still = execFileSync(
  ff,
  [
    "-v",
    "error",
    "-i",
    "public/video/showreel.mp4",
    "-frames:v",
    "1",
    "-f",
    "image2pipe",
    "-c:v",
    "png",
    "-",
  ],
  { maxBuffer: 1 << 26 },
);
await sharp(still).webp({ quality: 74 }).toFile("public/video/showreel.webp");
