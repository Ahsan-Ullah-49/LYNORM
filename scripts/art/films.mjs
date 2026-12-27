// Turns the original videos into small files for the site. Originals: scripts/art/raw/videos (never pushed).
// Usage: node scripts/art/films.mjs [slug]        FFMPEG=path/to/ffmpeg if it is not in the PATH
// Makes public/films/<slug>.mp4 (full, with sound), <slug>-loop.mp4 (8 silent seconds) and <slug>.webp (still).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAW = "scripts/art/raw/videos",
  OUT = "public/films",
  LIST = "src/content/films.json";
const ff = process.env.FFMPEG || "ffmpeg";
const only = process.argv[2];
// The list of videos lives in films.ts. Only the slug, the name of the file and the start of the loop are needed here.
const text = fs.readFileSync("src/content/films.ts", "utf8");
const plan = [...text.matchAll(/slug:\s*"([^"]+)",\s*from:\s*"([^"]+)"/g)].map((m) => ({
  slug: m[1],
  from: m[2],
}));
/** Drive and Windows sometimes change spaces, so names are compared without them. */
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });
const here = fs.readdirSync(RAW).filter((f) => /\.(mp4|mov|mkv|webm)$/i.test(f));
const sizes = JSON.parse(fs.readFileSync(LIST, "utf8"));
const run = (args) => {
  const r = spawnSync(ff, ["-hide_banner", "-y", ...args], { encoding: "utf8" });
  if (r.error) throw new Error(`ffmpeg does not start: ${r.error.message}`);
  return r;
};

for (const { slug, from } of plan) {
  if (only && slug !== only) continue;
  const file = here.find((f) => plain(path.parse(f).name) === plain(path.parse(from).name));
  if (!file) {
    console.log(`waiting  ${from}`);
    continue;
  }
  const src = path.join(RAW, file),
    info = run(["-i", src]).stderr;
  const time = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!time) {
    console.log(`broken   ${file}`);
    process.exitCode = 1;
    continue;
  }
  const seconds = Math.round(+time[1] * 3600 + +time[2] * 60 + +time[3]);
  // The long side of the full version is 1280 points, the loop is smaller.
  const fit = (n) =>
    `scale='if(gt(iw,ih),min(${n},iw),-2)':'if(gt(iw,ih),-2,min(${n},ih))':flags=lanczos`;
  const start = Math.min(2, seconds / 5);
  const x264 = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p"];
  const web = ["-movflags", "+faststart"];
  const steps = [
    [
      ...["-ss", `${start}`, "-t", "8", "-i", src, "-an"],
      ...["-vf", `fps=25,${fit(800)}`, ...x264, "-crf", "29", ...web],
      `${OUT}/${slug}-loop.mp4`,
    ],
    [
      ...["-i", src, "-vf", fit(1280), ...x264, "-crf", "26", "-maxrate", "2600k"],
      ...["-bufsize", "5200k", "-c:a", "aac", "-b:a", "128k", ...web],
      `${OUT}/${slug}.mp4`,
    ],
    ["-i", `${OUT}/${slug}-loop.mp4`, "-frames:v", "1", `${OUT}/${slug}.png`],
  ];
  const bad = steps.map(run).find((r) => r.status !== 0);
  if (bad) {
    console.log(`failed   ${file}\n${bad.stderr.slice(-600)}`);
    process.exitCode = 1;
    continue;
  }
  const still = await sharp(`${OUT}/${slug}.png`)
    .webp({ quality: 80 })
    .toFile(`${OUT}/${slug}.webp`);
  fs.rmSync(`${OUT}/${slug}.png`);
  sizes[slug] = { w: still.width, h: still.height, seconds };
  fs.writeFileSync(LIST, JSON.stringify(sizes, null, 2) + "\n");
  const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(1);
  console.log(
    `ready    ${slug}  loop ${mb(`${OUT}/${slug}-loop.mp4`)} MB, full ${mb(`${OUT}/${slug}.mp4`)} MB`,
  );
}
