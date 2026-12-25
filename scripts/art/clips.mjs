// Usage: node scripts/art/clips.mjs stills | cup | tide
// Draws the sample clips. Nothing here comes from a real client.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const root = process.cwd(),
  what = process.argv[2] || "stills";
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
const srv = createServer(async (q, s) => {
  try {
    const f = normalize(join(root, decodeURIComponent(q.url.split("?")[0])));
    if (!f.startsWith(root)) throw 0;
    s.setHeader("content-type", types[extname(f)] || "application/octet-stream");
    s.end(await readFile(f));
  } catch {
    s.statusCode = 404;
    s.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
p.on("pageerror", (e) => console.log("ERR", e.message));
await p.goto(`http://localhost:${srv.address().port}/scripts/art/clips.html`);
await p.waitForFunction("window.ready");
await mkdir("public/video", { recursive: true });
await mkdir("scripts/art/raw", { recursive: true });
const save = async (f, url) => {
  await writeFile(f, Buffer.from(url.split(",")[1], "base64"));
  console.log(f);
};
if (what === "stills") {
  await save("public/video/cup.webp", await p.evaluate(() => still("cup", 1280, 720, 0, 0.8)));
  await save("public/video/tide.webp", await p.evaluate(() => still("tide", 1280, 720, 0, 0.8)));
  await save(
    "scripts/art/raw/cup.webp",
    await p.evaluate(() => still("cup", 1400, 1400, 3.4, 0.95)),
  );
  await save(
    "scripts/art/raw/cup-wide.webp",
    await p.evaluate(() => still("cup", 1600, 1000, 1.8, 0.95)),
  );
  await save(
    "scripts/art/raw/tide.webp",
    await p.evaluate(() => still("tide", 1600, 1000, 1.2, 0.95)),
  );
} else {
  const s = await p.evaluate(([k]) => encode(k, 1280, 720, 24, k === "cup" ? 1300 : 1900), [what]);
  console.log(await p.evaluate(() => window.fail || window.done));
  await writeFile(`public/video/${what}.mp4`, Buffer.from(s, "base64"));
  console.log(what, ((s.length * 0.75) / 1024).toFixed(0), "KB");
}
await b.close();
srv.close();
