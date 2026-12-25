// Opens Norm alone in a browser page, with a clock that is moved by hand. The other picture scripts use it.
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { chromium } from "playwright";
const types = { js: "text/javascript", bin: "application/octet-stream", html: "text/html" };
/** Returns a page with window.norm (see src/three/norm.ts) drawing on a canvas of w by h. */
export async function lab(w, h, scale = 2) {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.route("http://norm.test/**", (r) => {
    const x = new URL(r.request().url()).pathname;
    if (x === "/")
      return r.fulfill({
        contentType: types.html,
        body: `<style>html,body{margin:0;background:transparent}canvas{display:block;width:${w}px;height:${h}px}</style><canvas></canvas><script type="importmap">{"imports":{"three":"/m/three/build/three.module.js","three/":"/m/three/"}}</script>`,
      });
    if (x === "/norm" || x === "/norm-pose")
      return r.fulfill({
        contentType: types.js,
        body: stripTypeScriptTypes(readFileSync(`src/three${x}.ts`, "utf8"), {
          mode: "transform",
        }),
      });
    const file = x.startsWith("/m/") ? `node_modules/${x.slice(3)}` : `public${x}`;
    return r.fulfill({
      contentType: types[x.split(".").pop()] || "text/plain",
      body: readFileSync(file),
    });
  });
  await p.goto("http://norm.test/");
  await p.evaluate(async () => {
    Math.random = () => 0.5;
    const m = await import("/norm");
    window.norm = await m.createNorm(document.querySelector("canvas"), true, () => {});
  });
  /** Moves time on in small steps, so springs settle the same way every time. */
  const go = (seconds) =>
    p.evaluate((s) => {
      for (let i = Math.round(s * 30); i > 0; i--) window.norm.step(1 / 30, i === 1);
    }, seconds);
  const shot = () => p.screenshot({ omitBackground: true });
  const say = (f, v) => p.evaluate(([f, v]) => window.norm[f](v), [f, v]);
  return { b, p, go, shot, say };
}
