/**
 * Turns the STL parts of the Norm figure (made in Claude's 3D Builds) into one small file for the website.
 * Usage: node scripts/art/norm.mjs <folder with the STL files>
 * Output: public/norm/norm.bin = uint32 header length, JSON header, then positions (int16), normals (int8 x4) and indices (uint16).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";
await MeshoptSimplifier.ready;
const dir = process.argv[2];
const PARTS = ["body", "head", "panel", "eye_left", "smile", "wedge", "arm_right", "foot_left"];
const STEP = 0.005; // mm per unit
const CREASE = Math.cos((34 * Math.PI) / 180);
const chunks = [];
const head = { step: STEP, parts: {} };
let at = 0;
const push = (typed) => {
  const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
  const pad = Buffer.alloc((4 - (b.length % 4)) % 4);
  const o = at;
  chunks.push(b, pad);
  at += b.length + pad.length;
  return o;
};

for (const name of PARTS) {
  const buf = readFileSync(`${dir}/${name}.stl`);
  const n = buf.readUInt32LE(80);
  if (buf.length !== 84 + n * 50) throw new Error(`${name}: not a binary STL`);
  // Join equal corners, then drop triangles that change the shape by less than 0.06 mm.
  const ids = new Map(),
    points = [],
    faces = [];
  for (let i = 0; i < n; i++)
    for (let v = 0; v < 3; v++) {
      const p = [0, 1, 2].map((c) => buf.readFloatLE(84 + i * 50 + 12 + v * 12 + c * 4));
      const k = p.map((x) => Math.round(x / STEP)).join();
      if (!ids.has(k)) {
        ids.set(k, points.length / 3);
        points.push(...p);
      }
      faces.push(ids.get(k));
    }
  const [small] = MeshoptSimplifier.simplify(
    new Uint32Array(faces),
    new Float32Array(points),
    3,
    0,
    0.06,
    ["ErrorAbsolute"],
  );
  const tri = [];
  for (let i = 0; i < small.length / 3; i++) {
    const p = [0, 1, 2].map((v) => [0, 1, 2].map((c) => points[small[i * 3 + v] * 3 + c]));
    const u = p[1].map((x, c) => x - p[0][c]),
      w = p[2].map((x, c) => x - p[0][c]);
    const c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const len = Math.hypot(...c);
    if (len < 1e-9) continue;
    tri.push({ p, c, n: c.map((x) => x / len) });
  }
  const key = (p) => p.map((x) => Math.round(x / STEP)).join();
  const at3 = new Map();
  tri.forEach((t) =>
    t.p.forEach((p) => {
      const k = key(p);
      if (!at3.has(k)) at3.set(k, []);
      at3.get(k).push(t);
    }),
  );
  const seen = new Map(),
    pos = [],
    nor = [],
    idx = [];
  for (const t of tri)
    for (const p of t.p) {
      const k = key(p);
      const s = [0, 0, 0];
      for (const o of at3.get(k))
        if (o.n[0] * t.n[0] + o.n[1] * t.n[1] + o.n[2] * t.n[2] > CREASE)
          for (let c = 0; c < 3; c++) s[c] += o.c[c];
      const l = Math.hypot(...s) || 1;
      const q = s.map((x) => Math.round((x / l) * 127));
      const id = `${k}|${q}`;
      if (!seen.has(id)) {
        seen.set(id, pos.length / 3);
        pos.push(...p.map((x) => Math.round(x / STEP)));
        nor.push(...q, 0);
      }
      idx.push(seen.get(id));
    }
  if (pos.length / 3 > 65535) throw new Error(`${name}: too many points`);
  head.parts[name] = {
    verts: pos.length / 3,
    tris: idx.length / 3,
    pos: push(new Int16Array(pos)),
    nor: push(new Int8Array(nor)),
    idx: push(new Uint16Array(idx)),
  };
}
let json = JSON.stringify(head);
json += " ".repeat((4 - ((json.length + 4) % 4)) % 4);
const lead = Buffer.alloc(4);
lead.writeUInt32LE(json.length);
mkdirSync("public/norm", { recursive: true });
const out = Buffer.concat([lead, Buffer.from(json), ...chunks]);
writeFileSync("public/norm/norm.bin", out);
console.log(
  Object.entries(head.parts)
    .map(([k, v]) => `${k} ${v.tris}`)
    .join(", "),
  Math.round(out.length / 1024),
  "KB",
);
