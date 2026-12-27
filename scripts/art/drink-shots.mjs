// Renders the cans of our invented drink brand Tarro. scripts/art/designs.mjs builds four designs from them.
// Usage: node scripts/art/drink-shots.mjs [shot,shot] [passes] [scale]   Writes scripts/art/raw/tarro/<shot>.webp
// More passes make softer shadows. Without a graphics card one shot takes up to a minute.
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const OUT = "scripts/art/raw/tarro";
const [, , only, passes = "16", scale = "1"] = process.argv;
const font = `data:font/woff2;base64,${(await readFile("src/fonts/archivo-latin.woff2")).toString("base64")}`;

/** Runs in the page. Every shot is the average of many pictures with the lamp moved a little, so shadows are soft. */
const scene = `
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
await document.fonts.load("900 200px A"); await document.fonts.load("600 40px A");
const FL = {
  orange: { can: "#ff6a1f", dark: "#8f1d0c", light: "#ffe2b8", rind: "#ff8a1c", flesh: "#ff8f1a", name: "Blood orange" },
  lime: { can: "#b9d934", dark: "#1d4a2c", light: "#f4f7cf", rind: "#6fa82a", flesh: "#d8ea7c", name: "Lime and mint" },
  plum: { can: "#7a2048", dark: "#36081f", light: "#ffc9cf", rind: "#a3214f", flesh: "#f07a8c", name: "Plum and rose" },
};
const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
function slicePaint(g, x, y, r, f) {
  g.fillStyle = f.rind; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = f.light; g.beginPath(); g.arc(x, y, r * 0.92, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, b = a + (Math.PI * 2) / 9; g.fillStyle = f.flesh; g.beginPath();
    const p = 0.055, m = (a + b) / 2, ox = x + Math.cos(m) * r * 0.1, oy = y + Math.sin(m) * r * 0.1;
    g.moveTo(ox, oy); g.lineTo(x + Math.cos(a + p) * r * 0.8, y + Math.sin(a + p) * r * 0.8); g.arc(x, y, r * 0.84, a + p, b - p); g.closePath(); g.fill(); }
}
const label = (f) => canvas(4096, 2048, (g, w, h) => {
  g.fillStyle = f.can; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 2; k++) { const x = k * w / 2;
    g.save(); g.beginPath(); g.rect(x, 0, w / 2, h); g.clip();
    slicePaint(g, x + 1500, 1500, 640, f);
    g.fillStyle = f.dark; g.beginPath(); g.moveTo(x, 1660); g.bezierCurveTo(x + 500, 1420, x + 900, 1900, x + 2048, 1660); g.lineTo(x + 2048, h); g.lineTo(x, h); g.fill();
    g.restore();
    g.save(); g.translate(x + 600, 1470); g.rotate(-Math.PI / 2); g.fillStyle = f.light; g.font = "900 420px A"; g.fontStretch = "expanded"; g.textBaseline = "middle"; g.letterSpacing = "-14px"; g.fillText("Tarro", 0, 0); g.restore();
    g.fillStyle = f.light; g.font = "700 74px A"; g.fillText(f.name, x + 1010, 330); g.font = "550 56px A"; g.fillText("Sparkling drink", x + 1010, 410); g.fillText("330 ml", x + 1010, 1900);
  }
});
const r3 = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap; r3.toneMapping = T.NeutralToneMapping; r3.toneMappingExposure = 1.02;
document.body.append(r3.domElement);
const env = new T.PMREMGenerator(r3).fromScene(new RoomEnvironment(), 0.03).texture;
const metal = new T.MeshPhysicalMaterial({ color: "#dfe3e6", metalness: 1, roughness: 0.24 });
const lathe = (pts) => new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), 160);
const labels = {};
function can(kind, wet = 0) {
  const g = new T.Group(), f = FL[kind]; labels[kind] ??= label(f);
  const skin = new T.MeshPhysicalMaterial({ map: labels[kind], metalness: 0.35, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.14 });
  const body = new T.Mesh(new T.CylinderGeometry(1, 1, 3.3, 160, 1, true), skin); body.position.y = 2;
  const low = new T.Mesh(lathe([[0, 0.06], [0.7, 0.06], [0.78, 0], [0.84, 0.05], [0.97, 0.26], [1, 0.35]]), metal);
  const top = new T.Mesh(lathe([[1, 3.65], [0.96, 3.78], [0.82, 4.0], [0.8, 4.05], [0.85, 4.1], [0.85, 4.15], [0.79, 4.16], [0.75, 4.05], [0.72, 4.03], [0, 4.03]]), metal);
  const ring = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 16, 48), metal); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 4.08, 0.2); ring.scale.set(1, 1.3, 1);
  g.add(body, low, top, ring);
  if (wet) { let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const drop = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0, transparent: true, opacity: 0.34, clearcoat: 1, envMapIntensity: 2.2 }), wet), o = new T.Object3D();
    for (let i = 0; i < wet; i++) { const a = rnd() * Math.PI * 2, y = 0.45 + rnd() * 3.1, k = 0.012 + rnd() ** 4 * 0.05; o.position.set(Math.sin(a), y, Math.cos(a)); o.rotation.set(0, a, 0); o.scale.set(k, k * (1 + rnd() * 0.5), k * 0.5); o.updateMatrix(); drop.setMatrixAt(i, o.matrix); } g.add(drop); }
  g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.castShadow = m.receiveShadow = true; });
  return g;
}
function slice(kind, r = 1) {
  const f = FL[kind], face = canvas(1024, 1024, (g) => slicePaint(g, 512, 512, 512, f));
  const m = new T.Mesh(new T.CylinderGeometry(r, r, 0.2, 96), [new T.MeshPhysicalMaterial({ color: f.rind, roughness: 0.42, clearcoat: 0.4 }), ...[0, 1].map(() => new T.MeshPhysicalMaterial({ map: face, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.2 }))]);
  m.castShadow = m.receiveShadow = true; return m;
}
const put = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };
const block = (w, h, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: 0.85 })); m.castShadow = m.receiveShadow = true; return m; };
const SHOTS = {
  // three cans on steps
  trio: { size: [1500, 1200], bg: "#ffb03b", cam: [0, 3.1, 14.5, 0, 2.55, 0, 27], add: () => [
    put(block(2.7, 1.1, 2.7, "#ff8a1c"), -2.75, 0.55, 0), put(can("lime"), -2.75, 1.1, 0, 0, -0.5),
    put(can("orange"), 0, 0, 1.1, 0, -0.42), put(block(2.7, 0.55, 2.7, "#ff8a1c"), 2.75, 0.275, -0.1), put(can("plum"), 2.75, 0.55, -0.1, 0, -0.34),
    put(slice("orange", 0.8), 1.55, 0.1, 2.3), put(slice("lime", 0.62), -1.6, 0.1, 2.6), put(slice("orange", 0.8), -0.95, 0.8, -1.2, Math.PI / 2 - 0.15, 0, 0) ] },
  // one can on its own, without ground, for the poster
  hero: { size: [1100, 1700], cam: [0, 2.05, 15, 0, 2.05, 0, 20], add: () => [put(can("orange", 900), 0.1, 0.12, 0, 0.1, -0.42, -0.16)] },
  cut: { size: [900, 900], cam: [0, 0, 9, 0, 0, 0, 16], add: () => [put(slice("orange", 1), 0, 0, 0, Math.PI / 2 - 0.5, 0.3, 0.3)] },
  limecan: { size: [1000, 1000], bg: "#1d4a2c", cam: [0, 2.6, 13, 0, 1.95, 0, 24], add: () => [put(can("lime", 700), 0, 0, 0, 0, -0.45), put(slice("lime", 0.95), -1.75, 0.94, -0.5, Math.PI / 2, 0, 0.3), put(slice("lime", 0.7), 1.5, 0.1, 1.2)] },
  plumcan: { size: [1000, 1000], bg: "#ff9aa6", cam: [0, 2.3, 13, 0, 1.95, 0, 24], add: () => [put(can("plum", 700), 0.2, 0, 0, 0, -0.45), put(slice("plum", 1.1), 1.75, 1.08, -0.7, Math.PI / 2, 0, 0.2), put(slice("plum", 0.6), -1.4, 0.1, 1.3)] },
  above: { size: [1000, 1000], bg: "#ff6a1f", cam: [0, 13, 0.01, 0, 0, 0, 27], add: () => [put(can("orange", 500), -0.5, 1, 1.9, -Math.PI / 2, 0, 0.5), ...[[2, 1.6, 0.9], [-2.3, -1.7, 1], [1.9, -1.9, 0.7], [-2.2, 1.9, 0.6]].map(([x, z, r]) => put(slice("orange", r), x, 0.1, z))] },
  row: { size: [1000, 1000], bg: "#ffe2b8", cam: [0, 4.2, 15, 0, 1.75, 0, 26], add: () => ["plum", "orange", "lime", "orange", "plum"].map((k, i) => put(can(k), (i - 2) * 2.25, 0, -Math.abs(i - 2) * 0.9, 0, -0.42)) },
  slices: { size: [1000, 1000], bg: "#b9d934", cam: [0, 13, 0.01, 0, 0, 0, 24], add: () => Array.from({ length: 16 }, (_, i) => put(slice(i % 3 ? "lime" : "orange", 0.62), ((i % 4) - 1.5) * 1.5, 0.1, (Math.floor(i / 4) - 1.5) * 1.5, 0, i, 0)) },
};
window.shoot = (name, PASSES, small) => {
  const s = SHOTS[name], [w, h] = s.size.map((v) => Math.round(v * small)), sc = new T.Scene(); sc.environment = env; sc.environmentIntensity = 0.55;
  r3.setPixelRatio(1); r3.setSize(w, h); r3.setClearColor(0, 0);
  const cam = new T.PerspectiveCamera(s.cam[6], w / h, 0.1, 80); cam.position.set(...s.cam.slice(0, 3)); cam.lookAt(...s.cam.slice(3, 6)); 
  sc.add(...s.add());
  if (s.bg) { // floor that bends up into a wall, in one color
    const c = new T.Color(s.bg), pts = [[-14, 0]]; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; pts.push([4 + Math.sin(a) * 3, 3 - Math.cos(a) * 3]); } pts.push([7, 22]);
    const v = [], idx = []; pts.forEach(([z, y]) => { v.push(-30, y, -z, 30, y, -z); }); for (let i = 0; i < pts.length - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.95, side: T.DoubleSide })); m.receiveShadow = true; sc.add(m); }
  const sun = new T.DirectionalLight("#fff4e4", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sc.add(sun);
  const rim = new T.DirectionalLight("#ffffff", 1.1); rim.position.set(9, 5, -5); sc.add(rim);
  const N = PASSES, sum = new Float32Array(w * h * 4), px = new Uint8Array(w * h * 4), gl = r3.getContext();
  for (let i = 0; i < N; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / N) * 1.7; sun.position.set(-7 + Math.cos(a) * q, 11 + Math.sin(a) * q * 0.6, 8 + Math.sin(a) * q);
    cam.setViewOffset(w, h, (i % 8) / 8 - 0.5, ((i * 3) % 8) / 8 - 0.5, w, h); r3.render(sc, cam); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let k = 0; k < px.length; k++) sum[k] += px[k]; }
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4, al = sum[a + 3] / N; for (let k = 0; k < 3; k++) im.data[b + k] = al ? (sum[a + k] / N) * (255 / al) : 0; im.data[b + 3] = al; }
  g.putImageData(im, 0, 0); return c.toDataURL("image/png");
};
window.names = Object.keys(SHOTS); window.ready = true;`;

await mkdir(OUT, { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"],
});
const p = await b.newPage();
p.on("pageerror", (e) => console.log("page error", e.message));
p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
await p.route("http://art.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/")
    return r.fulfill({
      contentType: "text/html",
      body: `<!doctype html><style>@font-face{font-family:A;src:url(${font});font-weight:400 900;font-stretch:100% 125%}</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">${scene}</script>`,
    });
  return r.fulfill({
    contentType: "text/javascript",
    body: await readFile(`node_modules${path}`),
  });
});
await p.goto("http://art.local/");
await p.waitForFunction("window.ready", null, { timeout: 60000 });
for (const name of await p.evaluate("window.names")) {
  if (only && !only.split(",").includes(name)) continue;
  const t = Date.now();
  const url = await p.evaluate(([n, q, s]) => window.shoot(n, q, s), [name, +passes, +scale]);
  await sharp(Buffer.from(url.split(",")[1], "base64"))
    .webp({ quality: 90 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(name, `${((Date.now() - t) / 1000).toFixed(1)} s`);
}
// Chrome can hang for minutes while it closes, so do not wait for it longer than two seconds.
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 2000))]);
process.exit(0);
