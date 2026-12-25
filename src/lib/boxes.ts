/**
 * Falling, sliding and stacking rectangles, just enough for a pile of pictures. y grows downwards, units
 * are pixels and seconds. Boxes with `fixed` never move: the floor, the walls and the words of the title.
 */
export type Box = {
  x: number;
  y: number;
  /** Turn in radians */
  a: number;
  vx: number;
  vy: number;
  va: number;
  /** Half width and half height */
  w: number;
  h: number;
  fixed?: boolean;
};
type Point = { x: number; y: number };
type Touch = {
  a: Box;
  b: Box;
  p: Point;
  nx: number;
  ny: number;
  deep: number;
  /** Pushes so far in this step: apart, and sideways */
  jn: number;
  jt: number;
};
const im = (b: Box) => (b.fixed ? 0 : 1 / (b.w * b.h * 4));
const ii = (b: Box) => (b.fixed ? 0 : 3 / (b.w * b.h * 4 * (b.w * b.w + b.h * b.h)));

/** Where two boxes touch. The direction points from a to b. */
export function touches(a: Box, b: Box): Touch[] {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  if (dx * dx + dy * dy > (Math.hypot(a.w, a.h) + Math.hypot(b.w, b.h)) ** 2) return [];
  let best = -Infinity,
    ref = a,
    other = b,
    nx = 0,
    ny = 0,
    flat = 0;
  for (const [r, o, sx, sy] of [
    [a, b, dx, dy],
    [b, a, -dx, -dy],
  ] as [Box, Box, number, number][]) {
    const c = Math.cos(r.a),
      s = Math.sin(r.a),
      oc = Math.cos(o.a),
      os = Math.sin(o.a);
    for (const [ux, uy, half, k] of [
      [c, s, r.w, 0],
      [-s, c, r.h, 1],
    ]) {
      const d = sx * ux + sy * uy,
        reach = Math.abs(ux * oc + uy * os) * o.w + Math.abs(-ux * os + uy * oc) * o.h,
        gap = Math.abs(d) - half - reach;
      if (gap > 0) return [];
      // A small advantage for the first box, so the choice does not flicker.
      if (gap > best + (r === b ? 0.4 : 0)) {
        best = gap;
        ref = r;
        other = o;
        nx = d < 0 ? -ux : ux;
        ny = d < 0 ? -uy : uy;
        flat = k;
      }
    }
  }
  // The edge of the other box that looks at the chosen side
  const oc = Math.cos(other.a),
    os = Math.sin(other.a),
    lx = -(nx * oc + ny * os),
    ly = -(-nx * os + ny * oc),
    onX = Math.abs(lx) > Math.abs(ly),
    ends: [number, number][] = onX
      ? [
          [Math.sign(lx) * other.w, -other.h],
          [Math.sign(lx) * other.w, other.h],
        ]
      : [
          [-other.w, Math.sign(ly) * other.h],
          [other.w, Math.sign(ly) * other.h],
        ];
  let pts: Point[] = ends.map(([x, y]) => ({
    x: other.x + x * oc - y * os,
    y: other.y + x * os + y * oc,
  }));
  // Cut it off at both sides of the chosen side
  const tx = -ny,
    ty = nx,
    half = flat ? ref.w : ref.h;
  for (const s of [1, -1]) {
    const far = (p: Point) => ((p.x - ref.x) * tx + (p.y - ref.y) * ty) * s - half,
      [p, q] = pts,
      fp = far(p),
      fq = far(q);
    if (fp > 0 && fq > 0) return [];
    if (fp > 0 || fq > 0) {
      const k = fp / (fp - fq),
        m = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
      pts = fp > 0 ? [m, q] : [p, m];
    }
  }
  const depth = flat ? ref.h : ref.w,
    turn = ref === a ? 1 : -1;
  return pts.flatMap((p) => {
    const deep = depth - ((p.x - ref.x) * nx + (p.y - ref.y) * ny);
    return deep > 0 ? [{ a, b, p, nx: nx * turn, ny: ny * turn, deep, jn: 0, jt: 0 }] : [];
  });
}

/** Pushes a box at a point of the page. */
export function hit(b: Box, p: Point, ix: number, iy: number) {
  b.vx += ix * im(b);
  b.vy += iy * im(b);
  b.va += ((p.x - b.x) * iy - (p.y - b.y) * ix) * ii(b);
}
const speed = (b: Box, p: Point) => ({
  x: b.vx - b.va * (p.y - b.y),
  y: b.vy + b.va * (p.x - b.x),
});

/** One step. `pull` is the gravity. Keep `dt` at 1/60 or less. */
export function stepBoxes(list: Box[], dt: number, pull: number) {
  for (const b of list) if (!b.fixed) b.vy += pull * dt;
  const all: Touch[] = [];
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++)
      if (!list[i].fixed || !list[j].fixed) all.push(...touches(list[i], list[j]));
  for (let k = 0; k < 10; k++)
    for (const t of all) {
      const { a, b, p, nx, ny } = t,
        mass = (ux: number, uy: number) =>
          im(a) +
          im(b) +
          ((p.x - a.x) * uy - (p.y - a.y) * ux) ** 2 * ii(a) +
          ((p.x - b.x) * uy - (p.y - b.y) * ux) ** 2 * ii(b),
        va = speed(a, p),
        vb = speed(b, p),
        vn = (vb.x - va.x) * nx + (vb.y - va.y) * ny,
        fix = Math.min(260, (Math.max(0, t.deep - 0.6) * 0.18) / dt),
        jn = Math.max(0, t.jn + (fix - vn) / mass(nx, ny)),
        dn = jn - t.jn;
      t.jn = jn;
      hit(a, p, -nx * dn, -ny * dn);
      hit(b, p, nx * dn, ny * dn);
      const wa = speed(a, p),
        wb = speed(b, p),
        tx = -ny,
        ty = nx,
        vt = (wb.x - wa.x) * tx + (wb.y - wa.y) * ty,
        most = 0.55 * t.jn,
        jt = Math.max(-most, Math.min(most, t.jt - vt / mass(tx, ty))),
        d2 = jt - t.jt;
      t.jt = jt;
      hit(a, p, -tx * d2, -ty * d2);
      hit(b, p, tx * d2, ty * d2);
    }
  const calm = Math.exp(-0.5 * dt),
    slow = Math.exp(-1.6 * dt);
  for (const b of list) {
    if (b.fixed) continue;
    b.x += (b.vx *= calm) * dt;
    b.y += b.vy * dt;
    b.a += (b.va *= slow) * dt;
  }
}
