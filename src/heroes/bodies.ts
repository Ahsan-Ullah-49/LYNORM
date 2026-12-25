/**
 * Small physics for the connectors on the About page. Each body is six short arms made of balls.
 * Everything is pulled to the middle, bodies push each other away and the pointer pushes all of them.
 * One unit is the length of an arm.
 */
export type Body = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Turn as a quaternion x, y, z, w */
  q: [number, number, number, number];
  wx: number;
  wy: number;
  wz: number;
  /** Where the 13 balls are now, x y z one after another, seen from the middle of the body */
  balls: Float32Array;
};
const ARMS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
/** Distance from the middle and size of each ball. */
const BALLS = [
  { p: [0, 0, 0], r: 0.38 },
  ...ARMS.flatMap((a) => [0.4, 0.72].map((d) => ({ p: a.map((v) => v * d), r: 0.325 }))),
];
const INERTIA = 0.34,
  DT = 1 / 90;

export function makeBody(i: number, n: number, rnd: (n: number) => number): Body {
  const a = i * 2.4,
    far = 2.2 + 3.4 * Math.sqrt((i + 0.5) / n),
    q = [rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.5, rnd(i + 4) - 0.5],
    l = Math.hypot(...q) || 1;
  return {
    x: Math.cos(a) * far * 1.4,
    y: Math.sin(a) * far,
    z: (rnd(i + 5) - 0.5) * 3,
    vx: 0,
    vy: 0,
    vz: 0,
    q: q.map((v) => v / l) as Body["q"],
    wx: (rnd(i + 6) - 0.5) * 3,
    wy: (rnd(i + 7) - 0.5) * 3,
    wz: (rnd(i + 8) - 0.5) * 3,
    balls: new Float32Array(BALLS.length * 3),
  };
}
/** Turns a direction with the body. */
export function turn(q: Body["q"], v: number[]): [number, number, number] {
  const [a, b, c, w] = q,
    [x, y, z] = v,
    tx = 2 * (b * z - c * y),
    ty = 2 * (c * x - a * z),
    tz = 2 * (a * y - b * x);
  return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx];
}
/** Pushes a body at a point (seen from its middle) with an impulse. */
function push(b: Body, rx: number, ry: number, rz: number, ix: number, iy: number, iz: number) {
  b.vx += ix;
  b.vy += iy;
  b.vz += iz;
  b.wx += (ry * iz - rz * iy) / INERTIA;
  b.wy += (rz * ix - rx * iz) / INERTIA;
  b.wz += (rx * iy - ry * ix) / INERTIA;
}
/** The pointer as a round post that stands on the screen. */
export type Post = { x: number; y: number; vx: number; vy: number; on: boolean; r: number };

/** One step of 1/90 second. `cx`, `cy` is the place everything is pulled to, `wide` flattens the heap. */
export function step(list: Body[], post: Post, cx: number, cy: number, wide: number) {
  const slow = Math.exp(-2.4 * DT),
    calm = Math.exp(-1.7 * DT);
  for (const b of list) {
    b.vx = (b.vx - ((b.x - cx) * 9 * DT) / wide) * slow;
    b.vy = (b.vy - (b.y - cy) * 7.5 * DT) * slow;
    b.vz = (b.vz - b.z * 13 * DT) * slow;
    b.wx *= calm;
    b.wy *= calm;
    b.wz *= calm;
    BALLS.forEach((s, i) => b.balls.set(turn(b.q, s.p), i * 3));
  }
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i],
        b = list[j],
        dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z;
      if (dx * dx + dy * dy + dz * dz > 4.6) continue;
      for (let m = 0; m < BALLS.length; m++) {
        const ax = a.balls[m * 3],
          ay = a.balls[m * 3 + 1],
          az = a.balls[m * 3 + 2];
        // The other body is too far from this ball to touch it.
        if ((dx - ax) ** 2 + (dy - ay) ** 2 + (dz - az) ** 2 > 2.1) continue;
        for (let n = 0; n < BALLS.length; n++) {
          const bx = b.balls[n * 3],
            by = b.balls[n * 3 + 1],
            bz = b.balls[n * 3 + 2],
            nx = dx + bx - ax,
            ny = dy + by - ay,
            nz = dz + bz - az,
            reach = BALLS[m].r + BALLS[n].r,
            d2 = nx * nx + ny * ny + nz * nz;
          if (d2 >= reach * reach || d2 < 1e-6) continue;
          const d = Math.sqrt(d2);
          touch(a, b, ax, ay, az, bx, by, bz, nx / d, ny / d, nz / d, reach - d, BALLS[m].r);
        }
      }
    }
  if (post.on)
    for (const b of list)
      for (let m = 0; m < BALLS.length; m++) {
        const rx = b.balls[m * 3],
          ry = b.balls[m * 3 + 1],
          rz = b.balls[m * 3 + 2],
          nx = b.x + rx - post.x,
          ny = b.y + ry - post.y,
          d = Math.hypot(nx, ny),
          deep = post.r + BALLS[m].r - d;
        if (deep <= 0 || d < 1e-3) continue;
        const ux = nx / d,
          uy = ny / d,
          speed =
            (b.vx + b.wy * rz - b.wz * ry - post.vx) * ux +
            (b.vy + b.wz * rx - b.wx * rz - post.vy) * uy,
          k = 1 + (rz * rz + (rx * uy - ry * ux) ** 2) / INERTIA,
          j = Math.min(3, Math.max(0, (Math.min(5, deep * 14) - speed) / k));
        push(b, rx, ry, rz, ux * j, uy * j, 0);
      }
  for (const b of list) {
    // Nothing may leave the picture for good, however hard it is hit.
    const v = Math.hypot(b.vx, b.vy, b.vz),
      w = Math.hypot(b.wx, b.wy, b.wz),
      kv = v > 14 ? 14 / v : 1,
      kw = w > 9 ? 9 / w : 1;
    b.x += (b.vx *= kv) * DT;
    b.y += (b.vy *= kv) * DT;
    b.z += (b.vz *= kv) * DT;
    const hx = ((b.wx *= kw) * DT) / 2,
      hy = ((b.wy *= kw) * DT) / 2,
      hz = ((b.wz *= kw) * DT) / 2,
      [x, y, z, s] = b.q;
    const q: Body["q"] = [
      x + hx * s + hy * z - hz * y,
      y + hy * s + hz * x - hx * z,
      z + hz * s + hx * y - hy * x,
      s - hx * x - hy * y - hz * z,
    ];
    const l = Math.hypot(...q);
    b.q = [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  }
}
/** Two balls of two bodies touch. n points from a to b. */
function touch(
  a: Body,
  b: Body,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  nx: number,
  ny: number,
  nz: number,
  deep: number,
  size: number,
) {
  // The point of touch, seen from both middles
  ax += nx * size;
  ay += ny * size;
  az += nz * size;
  bx -= nx * size;
  by -= ny * size;
  bz -= nz * size;
  const vx = b.vx + b.wy * bz - b.wz * by - a.vx - a.wy * az + a.wz * ay,
    vy = b.vy + b.wz * bx - b.wx * bz - a.vy - a.wz * ax + a.wx * az,
    vz = b.vz + b.wx * by - b.wy * bx - a.vz - a.wx * ay + a.wy * ax,
    vn = vx * nx + vy * ny + vz * nz,
    lever = (x: number, y: number, z: number) =>
      ((y * nz - z * ny) ** 2 + (z * nx - x * nz) ** 2 + (x * ny - y * nx) ** 2) / INERTIA,
    k = 2 + lever(ax, ay, az) + lever(bx, by, bz),
    j = Math.max(0, (Math.min(2.4, Math.max(0, deep - 0.02) * 12) - vn * 1.1) / k);
  if (!j) return;
  // A little rubbing, so they grip and turn each other
  const rub = Math.min(
      0.24,
      (0.3 * j) / (Math.hypot(vx - vn * nx, vy - vn * ny, vz - vn * nz) + 1e-3),
    ),
    ix = nx * j - (vx - vn * nx) * rub,
    iy = ny * j - (vy - vn * ny) * rub,
    iz = nz * j - (vz - vn * nz) * rub;
  push(a, ax, ay, az, -ix, -iy, -iz);
  push(b, bx, by, bz, ix, iy, iz);
}
