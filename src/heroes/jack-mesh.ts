import { BufferAttribute, BufferGeometry } from "three";

/** Radius of an arm, of the hole in its end and of the rounded edge. An arm is one unit long. */
const R = 0.325,
  HOLE = 0.105,
  EDGE = 0.02,
  /** How soft two arms flow into each other */
  BLEND = 0.045;

/** Distance to three endless tubes that melt into each other. */
function away(x: number, y: number, z: number) {
  const e = (a: number, b: number) => Math.exp(-(Math.hypot(a, b) - R) / BLEND);
  return -BLEND * Math.log(e(y, z) + e(x, z) + e(x, y));
}
function slope(p: number[]) {
  const h = 1e-4,
    [x, y, z] = p,
    g = [
      away(x + h, y, z) - away(x - h, y, z),
      away(x, y + h, z) - away(x, y - h, z),
      away(x, y, z + h) - away(x, y, z - h),
    ],
    l = Math.hypot(...g) || 1;
  return g.map((v) => v / l);
}

/**
 * One connector: six arms that flow into each other, with rounded ends and a small hole in each.
 * `shade` tells how much light reaches a point past the connector's own arms.
 */
export function jackMesh(around: number, along: number, edge = 3) {
  type Ring = { p: number[]; n: number[]; s: number }[];
  const rings: Ring[] = [];
  const each = (f: (c: number, s: number, a: number) => { p: number[]; n: number[]; s: number }) =>
    rings.push(
      Array.from({ length: around + 1 }, (_, i) => {
        // Steps are laid so that one always falls on the corner between two arms.
        const a = (i / around) * Math.PI * 2;
        return f(Math.cos(a), Math.sin(a), a);
      }),
    );
  for (let k = 0; k <= along; k++) {
    const t = (k / along) ** 1.5;
    each((c, s) => {
      const from = R * Math.max(Math.abs(c), Math.abs(s)),
        to = 1 - EDGE;
      let p = [R * c, R * s, from + (to - from) * t],
        n = [c, s, 0];
      for (let i = 0; i < 8; i++) {
        n = slope(p);
        const d = away(p[0], p[1], p[2]);
        p = p.map((v, j) => v - n[j] * d);
      }
      return { p, n, s: 0.42 + 0.58 * Math.min(1, Math.max(0, (p[2] - R * 0.9) / 0.42)) };
    });
  }
  for (let k = 0; k <= edge; k++) {
    const a = (k / edge) * (Math.PI / 2),
      r = R - EDGE + Math.cos(a) * EDGE,
      z = 1 - EDGE + Math.sin(a) * EDGE;
    each((c, s) => ({
      p: [c * r, s * r, z],
      n: [c * Math.cos(a), s * Math.cos(a), Math.sin(a)],
      s: 1,
    }));
  }
  const flat = (r: number, z: number, n: number, out: number, s: number) =>
    each((c, sn) => ({ p: [c * r, sn * r, z], n: [c * out, sn * out, n], s }));
  if (edge > 1) {
    flat(HOLE + 0.03, 1, 1, 0, 1);
    flat(HOLE, 0.985, 0.7, -0.7, 0.8);
    flat(HOLE, 0.97, 0, -1, 0.5);
    flat(HOLE, 0.68, 0, -1, 0.04);
    flat(0, 0.68, 1, 0, 0.03);
  } else {
    flat(HOLE, 1, 1, 0, 1);
    flat(HOLE, 0.998, 0, -1, 0.5);
    flat(HOLE * 0.96, 0.72, 0, -1, 0.02);
    flat(0, 0.72, 1, 0, 0.02);
  }

  const P: number[] = [],
    N: number[] = [],
    S: number[] = [],
    I: number[] = [];
  // Every arm is the same one, turned so that its left and right stay as they are.
  const turns: ((v: number[]) => number[])[] = [
    ([x, y, z]) => [x, y, z],
    ([x, y, z]) => [-x, y, -z],
    ([x, y, z]) => [z, y, -x],
    ([x, y, z]) => [-z, y, x],
    ([x, y, z]) => [x, z, -y],
    ([x, y, z]) => [x, -z, y],
  ];
  for (const turn of turns) {
    const base = P.length / 3;
    for (const ring of rings)
      for (const v of ring) {
        P.push(...turn(v.p));
        N.push(...turn(v.n));
        S.push(v.s);
      }
    for (let r = 0; r < rings.length - 1; r++)
      for (let i = 0; i < around; i++) {
        const a = base + r * (around + 1) + i,
          b = a + around + 1;
        I.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3));
  g.setAttribute("shade", new BufferAttribute(new Float32Array(S), 1));
  g.setIndex(I);
  return g;
}
