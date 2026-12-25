import type { Color, Quaternion } from "three";

/**
 * Draws lit blocks on a plain 2D canvas. No graphics card is needed and every edge is sharp,
 * because the browser draws real polygons at the full resolution of the screen.
 * Same space as the WebGL scene: CSS pixels, camera on the z axis looking at the page.
 */
const L = [-0.413, 0.597, 0.688];
/** Every value from 0 to 255 as two hex digits, so no text is built while drawing. */
const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
/** linear light to a screen value */
const SRGB = new Uint8Array(2049).map((_, i) => {
  const v = i / 2048;
  return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
});
/** One channel of a color as hex. */
const ch = (v: number) => HEX[SRGB[Math.min(2048, Math.max(0, Math.round(v * 2048)))]];
/** A color made brighter or darker by f, for the canvas. */
export const ink = (c: Color, f: number) => `#${ch(c.r * f)}${ch(c.g * f)}${ch(c.b * f)}`;
/** How much light a side gets, from the direction it faces. */
export const light = (nx: number, ny: number, nz: number) =>
  0.4 + 0.84 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) + ny * 0.07;

/** Outline around a set of points on a plane. */
export const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (l: [number, number][]) => {
    const h: [number, number][] = [];
    for (const q of l) {
      while (h.length > 1) {
        const [a, b] = [h[h.length - 2], h[h.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half([...p].reverse())];
};

/** One block as plain numbers: middle, three half edges, color. */
const STRIDE = 16;
type P = [number, number];

/** The renderer. Use begin(), add() for each block, then end(). */
export class Flat {
  private ctx: CanvasRenderingContext2D;
  private data: Float32Array;
  private colors: Color[] = [];
  private order: number[] = [];
  private n = 0;
  private w = 1;
  private h = 1;
  private dist = 1;
  dpr = 1;
  /** How dark a side gets at its base. 1 = no shading. */
  deep = 0.42;
  constructor(
    private canvas: HTMLCanvasElement,
    max: number,
  ) {
    // This renderer only runs without a graphics card, where drawing in plain memory is the faster way.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("no canvas");
    this.ctx = ctx;
    this.data = new Float32Array(max * STRIDE);
  }
  resize(w: number, h: number, dist: number, dpr: number) {
    this.w = w;
    this.h = h;
    this.dist = dist;
    this.dpr = dpr;
    const cw = Math.round(w * dpr),
      chh = Math.round(h * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== chh) {
      this.canvas.width = cw;
      this.canvas.height = chh;
    }
  }
  begin() {
    this.n = 0;
    this.order.length = 0;
    this.colors.length = 0;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.ctx.lineJoin = "round";
  }
  /** Adds a block. Keep `c` unchanged until end(). */
  add(
    x: number,
    y: number,
    z: number,
    q: Quaternion,
    sx: number,
    sy: number,
    sz: number,
    c: Color,
  ) {
    const k = this.dist / Math.max(1, this.dist - z);
    if (sx * k < 0.6 || sy * k < 0.6) return;
    const r = (sx + sy + sz) * k * 0.6;
    if (
      x * k + r < -this.w / 2 ||
      x * k - r > this.w / 2 ||
      y * k + r < -this.h / 2 ||
      y * k - r > this.h / 2
    )
      return;
    const i = this.n++,
      o = i * STRIDE,
      d = this.data;
    const { x: a, y: b, z: e, w } = q;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = 1 - 2 * (b * b + e * e);
    d[o + 4] = 2 * (a * b + e * w);
    d[o + 5] = 2 * (a * e - b * w);
    d[o + 6] = 2 * (a * b - e * w);
    d[o + 7] = 1 - 2 * (a * a + e * e);
    d[o + 8] = 2 * (b * e + a * w);
    d[o + 9] = 2 * (a * e + b * w);
    d[o + 10] = 2 * (b * e - a * w);
    d[o + 11] = 1 - 2 * (a * a + b * b);
    d[o + 12] = sx / 2;
    d[o + 13] = sy / 2;
    d[o + 14] = sz / 2;
    d[o + 15] = x * x + y * y + (this.dist - z) ** 2;
    this.colors[i] = c;
    this.order.push(i);
  }
  /** Adds a block and paints it at once, for scenes with a fixed order. */
  now(
    x: number,
    y: number,
    z: number,
    q: Quaternion,
    sx: number,
    sy: number,
    sz: number,
    c: Color,
  ) {
    const i = this.n;
    this.add(x, y, z, q, sx, sy, sz, c);
    if (this.n > i) this.block(i * STRIDE, c);
  }
  /** Paints what was added, far blocks first. Pass sorted = true when the caller already knows the order. */
  end(sorted = false) {
    const d = this.data;
    if (!sorted) this.order.sort((a, b) => d[b * STRIDE + 15] - d[a * STRIDE + 15]);
    for (const i of this.order) this.block(i * STRIDE, this.colors[i]);
  }
  private px = new Float64Array(8);
  private to(x: number, y: number, z: number, at: number) {
    const k = this.dist / Math.max(1, this.dist - z);
    this.px[at] = this.w / 2 + x * k;
    this.px[at + 1] = this.h / 2 - y * k;
  }
  private path(grow: number) {
    const p = this.px,
      c = this.ctx;
    const mx = (p[0] + p[2] + p[4] + p[6]) / 4,
      my = (p[1] + p[3] + p[5] + p[7]) / 4;
    c.beginPath();
    for (let i = 0; i < 8; i += 2) {
      const dx = p[i] - mx,
        dy = p[i + 1] - my,
        l = Math.hypot(dx, dy) || 1,
        g = 1 + grow / l;
      if (i) c.lineTo(mx + dx * g, my + dy * g);
      else c.moveTo(mx + dx * g, my + dy * g);
    }
    c.closePath();
  }
  private block(o: number, col: Color) {
    const d = this.data,
      c = this.ctx,
      X = d[o],
      Y = d[o + 1],
      Z = d[o + 2];
    // Sides first, the face towards the reader last, so its clean edge stays on top.
    for (let a = 0; a < 3; a++) {
      const n = o + 3 + a * 3,
        half = d[o + 12 + a];
      let nx = d[n],
        ny = d[n + 1],
        nz = d[n + 2];
      const see = -X * nx - Y * ny + (this.dist - Z) * nz;
      if (Math.abs(see) <= half) continue;
      const s = see > 0 ? 1 : -1;
      nx *= s;
      ny *= s;
      nz *= s;
      const u = (a + 1) % 3,
        v = (a + 2) % 3,
        un = o + 3 + u * 3,
        vn = o + 3 + v * 3,
        uh = d[o + 12 + u],
        vh = d[o + 12 + v];
      const cx = X + nx * half,
        cy = Y + ny * half,
        cz = Z + nz * half;
      const ux = d[un] * uh,
        uy = d[un + 1] * uh,
        uz = d[un + 2] * uh,
        vx = d[vn] * vh,
        vy = d[vn + 1] * vh,
        vz = d[vn + 2] * vh;
      this.to(cx - ux - vx, cy - uy - vy, cz - uz - vz, 0);
      this.to(cx + ux - vx, cy + uy - vy, cz + uz - vz, 2);
      this.to(cx + ux + vx, cy + uy + vy, cz + uz + vz, 4);
      this.to(cx - ux + vx, cy - uy + vy, cz - uz + vz, 6);
      const p = this.px,
        f = light(nx, ny, nz);
      const area = Math.abs((p[4] - p[0]) * (p[7] - p[3]) - (p[6] - p[2]) * (p[5] - p[1])) / 2;
      if (area < 0.4) continue;
      if (a < 2) {
        // A side gets darker towards its base, like a block that stands close to others.
        if (area > 90) {
          // The local z axis runs along the second edge for a = 0 and along the first edge for a = 1.
          const m = a === 1 ? 6 : 2,
            back = [(p[0] + p[m]) / 2, (p[1] + p[m + 1]) / 2],
            q = a === 1 ? 2 : 6,
            front = [(p[4] + p[q]) / 2, (p[5] + p[q + 1]) / 2];
          const g = c.createLinearGradient(back[0], back[1], front[0], front[1]);
          g.addColorStop(0, ink(col, f * this.deep));
          g.addColorStop(1, ink(col, f * 0.96));
          c.fillStyle = g;
        } else c.fillStyle = ink(col, (f * (this.deep + 1)) / 2);
        this.path(0.6);
        c.fill();
      } else {
        c.fillStyle = ink(col, f);
        this.path(0.2);
        c.fill();
        if (area > 420) {
          c.strokeStyle = ink(col, f * 1.16 + 0.03);
          c.lineWidth = Math.min(1.6, Math.sqrt(area) * 0.014);
          this.path(-c.lineWidth * 0.5);
          c.stroke();
        }
      }
    }
  }
  /** A flat shape with thickness, for the mark. Points run around the shape; place() moves a point into the scene. */
  prism(
    pts: P[],
    depth: number,
    col: Color,
    place: (x: number, y: number, z: number) => [number, number, number],
  ) {
    const c = this.ctx,
      at = (x: number, y: number, z: number): P => {
        const [X, Y, Z] = place(x, y, z),
          k = this.dist / Math.max(1, this.dist - Z);
        return [this.w / 2 + X * k, this.h / 2 - Y * k];
      };
    const front = pts.map(([x, y]) => at(x, y, depth)),
      back = pts.map(([x, y]) => at(x, y, 0));
    const turn = (q: P[]) =>
      q.reduce((s, [x, y], i) => {
        const [u, v] = q[(i + 1) % q.length];
        return s + x * v - u * y;
      }, 0);
    const o = place(0, 0, 0),
      way = Math.sign(
        pts.reduce((s, [x, y], i) => {
          const [u, v] = pts[(i + 1) % pts.length];
          return s + x * v - u * y;
        }, 0),
      );
    const draw = (q: P[], fill: string | CanvasGradient) => {
      c.beginPath();
      q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      c.strokeStyle = fill;
      c.lineWidth = 0.8;
      c.stroke();
    };
    pts.forEach(([x, y], i) => {
      const j = (i + 1) % pts.length,
        q = [front[i], front[j], back[j], back[i]];
      if (turn(q) * way < 0) return;
      const [x2, y2] = pts[j],
        l = Math.hypot(x2 - x, y2 - y),
        n = place(((y2 - y) / l) * way, (-(x2 - x) / l) * way, 0),
        nl = Math.hypot(n[0] - o[0], n[1] - o[1], n[2] - o[2]) || 1;
      const f = light((n[0] - o[0]) / nl, (n[1] - o[1]) / nl, (n[2] - o[2]) / nl);
      const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        from = mid(back[i], back[j]),
        to = mid(front[i], front[j]);
      const g = c.createLinearGradient(from[0], from[1], to[0], to[1]);
      g.addColorStop(0, ink(col, f * 0.5));
      g.addColorStop(1, ink(col, f * 0.94));
      draw(q, g);
    });
    const nz = place(0, 0, 1),
      nl = Math.hypot(nz[0] - o[0], nz[1] - o[1], nz[2] - o[2]) || 1;
    draw(front, ink(col, light((nz[0] - o[0]) / nl, (nz[1] - o[1]) / nl, (nz[2] - o[2]) / nl)));
  }
  /** Several shapes in one tone. Where they overlap they do not get darker. */
  sheets(list: [number, number, number][][], fill: string) {
    const c = this.ctx;
    c.beginPath();
    for (const pts of list) {
      pts.forEach(([x, y, z], i) => {
        const k = this.dist / Math.max(1, this.dist - z),
          X = this.w / 2 + x * k,
          Y = this.h / 2 - y * k;
        if (i) c.lineTo(X, Y);
        else c.moveTo(X, Y);
      });
      c.closePath();
    }
    c.fillStyle = fill;
    c.fill();
  }
  clip(pts: [number, number, number][] | null) {
    const c = this.ctx;
    if (!pts) {
      c.restore();
      return;
    }
    c.save();
    c.beginPath();
    pts.forEach(([x, y, z], i) => {
      const k = this.dist / Math.max(1, this.dist - z),
        X = this.w / 2 + x * k,
        Y = this.h / 2 - y * k;
      if (i) c.lineTo(X, Y);
      else c.moveTo(X, Y);
    });
    c.closePath();
    c.clip();
  }
}
