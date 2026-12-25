import { Color, Euler, Quaternion, Vector3 } from "three";
import { ASK } from "@/lib/shapes";
import { Flat } from "./flat";

/**
 * Small objects made of blocks. Each one has its own canvas inside its own box on the page,
 * so nothing else can move it, cut it or make it wait.
 */
export type PropKind = "team" | "ask";
/** Small helpers, the same as in world.ts. */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Two people at one desk, made of blocks. x, y, z is the middle of a block, then width, height, depth, color and what moves it.
 * The person on the left hands a finished piece over to the person on the right.
 */
type Part = [number, number, number, number, number, number, string, string?];
/** One person at the desk. `id` marks the parts that move together: "h" head, "l" and "r" arms. */
const person = (x: number, shirt: string, hair: string, id: string): Part[] => [
  [x, 2.5, -1.75, 1.8, 2.5, 0.26, "#2b0710"],
  [x, 3.55, -0.85, 1.55, 2.1, 0.95, shirt, id],
  [x, 4.72, -0.82, 0.5, 0.36, 0.5, "#c98b68", id + "h"],
  [x, 5.42, -0.8, 1.16, 1.24, 1.1, "#dba382", id + "h"],
  [x, 6.06, -0.84, 1.28, 0.34, 1.26, hair, id + "h"],
  [x, 5.66, -1.32, 1.26, 0.9, 0.3, hair, id + "h"],
  [x - 0.27, 5.46, -0.23, 0.15, 0.17, 0.05, "#2b0710", id + "h"],
  [x + 0.27, 5.46, -0.23, 0.15, 0.17, 0.05, "#2b0710", id + "h"],
  [x, 5.1, -0.23, 0.36, 0.08, 0.05, "#74182a", id + "h"],
  [x - 0.98, 3.82, -0.72, 0.42, 1.3, 0.52, shirt, id],
  [x + 0.98, 3.82, -0.72, 0.42, 1.3, 0.52, shirt, id],
  [x - 0.84, 3.36, 0.02, 0.38, 0.38, 1.3, shirt, id + "l"],
  [x + 0.84, 3.36, 0.02, 0.38, 0.38, 1.3, shirt, id + "r"],
  [x - 0.72, 3.32, 0.74, 0.34, 0.26, 0.36, "#dba382", id + "l"],
  [x + 0.72, 3.32, 0.74, 0.34, 0.26, 0.36, "#dba382", id + "r"],
  [x, 3.1, 1.0, 1.75, 0.09, 1.15, "#b9c6d6"],
  [x, 3.72, 1.6, 1.75, 1.2, 0.09, "#e6ebec"],
  [x, 3.74, 1.67, 0.34, 0.34, 0.05, "#f24424"],
];
/**
 * The whole picture: floor, desk, two people, the plan on the wall and small things on the desk.
 */
const TEAM: Part[] = [
  [0, -0.2, 0, 10.6, 0.4, 6.4, "#4b1020"],
  [0, 2.92, 0.7, 9, 0.26, 2.9, "#e6ebec"],
  [-4.1, 1.4, 0.7, 0.28, 2.8, 2.5, "#7db0d4"],
  [4.1, 1.4, 0.7, 0.28, 2.8, 2.5, "#7db0d4"],
  ...person(-2.15, "#f24424", "#2b0710", "a"),
  ...person(2.15, "#cfe3f2", "#5a2a1c", "b"),
  // the plan on the wall
  [0, 8.05, -2.7, 5.6, 2.7, 0.18, "#e6ebec"],
  [-1.75, 8.6, -2.56, 1.3, 0.9, 0.12, "#f24424"],
  [-0.15, 8.6, -2.56, 1.3, 0.9, 0.12, "#7db0d4"],
  [1.5, 8.6, -2.56, 1.5, 0.9, 0.12, "#74182a"],
  [-1.3, 7.5, -2.56, 2.2, 0.26, 0.1, "#3b0a16"],
  [1.2, 7.5, -2.56, 2, 0.26, 0.1, "#b9c6d6"],
  [-1.3, 7.1, -2.56, 1.4, 0.2, 0.1, "#b9c6d6"],
  [1.2, 7.1, -2.56, 1.2, 0.2, 0.1, "#f24424"],
  // mug, plant, lamp
  [3.75, 3.28, 1.4, 0.44, 0.5, 0.44, "#f24424"],
  [4.02, 3.28, 1.4, 0.18, 0.26, 0.14, "#f24424"],
  [-3.95, 3.24, 1.5, 0.5, 0.42, 0.5, "#74182a"],
  [-3.95, 3.7, 1.5, 0.22, 0.6, 0.22, "#7db0d4"],
  [-4.12, 3.95, 1.5, 0.3, 0.3, 0.3, "#7db0d4"],
  [-3.78, 4.08, 1.5, 0.3, 0.34, 0.3, "#cfe3f2"],
  [0, 3.3, 0.6, 0.52, 0.52, 0.52, "#f24424", "pass"],
];

type V = [number, number, number];
/** Room each part needs, the travelling piece with its whole way. */
const boxOf = (p: Part): [V, V] => {
  if (p[7] === "pass")
    return [
      [-1.25, 3.04, 0.34],
      [1.25, 4.4, 0.86],
    ];
  return [
    [p[0] - p[3] / 2, p[1] - p[4] / 2, p[2] - p[5] / 2],
    [p[0] + p[3] / 2, p[1] + p[4] / 2, p[2] + p[5] / 2],
  ];
};
/** Back to front for a reader who looks from the right, from above and from the front. */
const ORDER = (() => {
  const box = TEAM.map(boxOf),
    n = TEAM.length;
  const behind = (a: number, b: number) => {
    let front = false,
      back = false,
      least = 1e9,
      axis = 0;
    for (let k = 0; k < 3; k++) {
      const [a0, a1, b0, b1] = [box[a][0][k], box[a][1][k], box[b][0][k], box[b][1][k]];
      if (a1 <= b0 + 0.02) back = true;
      else if (b1 <= a0 + 0.02) front = true;
      const deep = Math.min(a1, b1) - Math.max(a0, b0);
      if (deep < least) {
        least = deep;
        axis = k;
      }
    }
    if (back || front) return back && !front;
    return box[a][0][axis] + box[a][1][axis] < box[b][0][axis] + box[b][1][axis];
  };
  const left = new Set(TEAM.map((_, i) => i)),
    out: number[] = [];
  while (left.size) {
    const list = [...left];
    const pick =
      list.find((b) => list.every((a) => a === b || !behind(a, b))) ??
      list.sort((a, b) => box[a][1][2] - box[b][1][2])[0];
    left.delete(pick);
    out.push(pick);
  }
  return n ? out : [];
})();
/** Outline around a set of points on a plane. */
const hull = (pts: [number, number][]) => {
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

/**
 * Draws one prop and keeps it moving while it is near the screen. Returns a function that removes
 * it.
 */
export function createProp(
  canvas: HTMLCanvasElement,
  box: HTMLElement,
  kind: PropKind,
  still: boolean,
) {
  const flat = new Flat(canvas, 80);
  flat.deep = kind === "team" ? 0.84 : 0.5;
  const eu = new Euler(),
    seat = new Quaternion(),
    turn = new Quaternion(),
    q = new Quaternion(),
    v = new Vector3();
  const paints = TEAM.map((p) => new Color(p[6]));
  const cells = ASK.flatMap((l, y) => [...l].flatMap((c, x) => (c === "x" ? [[x, y]] : [])));
  const rim = [new Color("#8b2438"), new Color("#74182a")],
    hot = new Color("#f24424");
  let w = 0,
    h = 0,
    raf = 0,
    on = false,
    dead = false,
    clock = 2.6,
    last = 0,
    rest = 0,
    mx = 0,
    my = 0,
    tx = 0,
    ty = 0;

  function size() {
    const cw = canvas.clientWidth,
      chh = canvas.clientHeight;
    if (!cw || !chh || (cw === w && chh === h)) return;
    w = cw;
    h = chh;
    flat.resize(w, h, Math.max(w, h) * 3.6, Math.min(2, Math.max(1, window.devicePixelRatio || 1)));
  }
  const at = (x: number, y: number, z: number, u: number): V => {
    v.set(x * u, y * u, z * u).applyQuaternion(seat);
    return [v.x, v.y, v.z];
  };

  /** The two people at the desk. */
  function team() {
    eu.set(0.34 + my * 0.12, -0.42 + Math.sin(clock * 0.35) * 0.05 + mx * 0.2, 0);
    seat.setFromEuler(eu);
    const u = Math.min(box.clientWidth / 12.6, box.clientHeight / 12),
      c = (clock % 5) / 5,
      go = smooth(clamp((c - 0.2) / 0.3)),
      nod = Math.sin(clamp((c - 0.55) / 0.25) * Math.PI);
    const parts = TEAM.map((p, i) => {
      let [x, y, z] = p;
      const m = p[7] || "",
        who = m[0] === "b" ? 1 : 0;
      q.copy(seat);
      // A piece of work goes over the desk every five seconds. Both look at it and the other one nods.
      if (m === "pass") {
        x = mix(-0.95, 0.95, go);
        y += Math.sin(go * Math.PI) * 0.75;
        eu.set(0, 0, -go * Math.PI * 0.5);
        q.multiply(turn.setFromEuler(eu));
      } else if (m[1] === "h") {
        const px = who ? 2.15 : -2.15,
          look = (who ? -1 : 1) * 0.34 * Math.sin(clamp((c - 0.08) / 0.6) * Math.PI),
          tip = who ? nod * 0.16 : 0;
        eu.set(tip, look, 0);
        turn.setFromEuler(eu);
        v.set(x - px, y - 4.7, z + 0.8).applyQuaternion(turn);
        x = px + v.x;
        y = 4.7 + v.y;
        z = v.z - 0.8;
        q.multiply(turn);
      } else if (m[1] === "l" || m[1] === "r")
        y += Math.max(0, Math.sin(clock * 9 + (m[1] === "l" ? 0 : 2.4) + who)) * 0.07;
      else if (m) y += Math.sin(clock * 1.6 + who * 1.4) * 0.03;
      return { x, y, z, q: q.clone(), p, c: paints[i] };
    });
    // Shadows lie on the floor and on the desk and stay inside their edges.
    const shadow = (level: number, plate: Part) => {
      const [x0, x1, z0, z1] = [
        plate[0] - plate[3] / 2,
        plate[0] + plate[3] / 2,
        plate[2] - plate[5] / 2,
        plate[2] + plate[5] / 2,
      ];
      flat.clip(
        [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ].map(([x, z]) => at(x, level - 4.5, z, u)),
      );
      const shapes = parts
        .filter((o) => o.p !== plate && o.p[2] > -2.5 && o.y - o.p[4] / 2 >= level - 0.06)
        .map((o) => {
          const pts: [number, number][] = [];
          for (const sx of [-1, 1])
            for (const sy of [-1, 1])
              for (const sz of [-1, 1]) {
                const up = o.y + (sy * o.p[4]) / 2 - level;
                pts.push([o.x + (sx * o.p[3]) / 2 + up * 0.3, o.z + (sz * o.p[5]) / 2 - up * 0.36]);
              }
          return hull(pts).map(([x, z]) => at(x, level - 4.5, z, u));
        });
      flat.sheets(shapes, level ? "rgb(59 10 22 / 0.3)" : "rgb(20 3 8 / 0.42)");
      flat.clip(null);
    };
    for (const i of ORDER) {
      const o = parts[i],
        [x, y, z] = at(o.x, o.y - 4.5, o.z, u);
      flat.now(x, y, z, o.q, o.p[3] * u, o.p[4] * u, o.p[5] * u, o.c);
      if (i === 0) shadow(0, o.p);
      else if (i === 1) shadow(3.05, o.p);
    }
  }
  /** The question mark. */
  function ask() {
    eu.set(0.16 + my * 0.3, -0.5 + Math.sin(clock * 0.5) * 0.16 + mx * 0.5, 0);
    seat.setFromEuler(eu);
    const u = Math.min(box.clientWidth / 8.4, box.clientHeight / 10.8);
    cells.forEach(([cx, cy], i) => {
      const dot = cy > 6,
        [x, y, z] = at(cx - 3, 4.5 - cy + (dot ? Math.abs(Math.sin(clock * 1.3)) * 0.35 : 0), 0, u);
      flat.add(
        x,
        y,
        z,
        seat,
        u * 0.97,
        u * 0.97,
        u * 1.9,
        dot ? hot : rim[rnd(i + 5) > 0.5 ? 0 : 1],
      );
    });
  }
  function draw() {
    size();
    if (!w) return;
    flat.begin();
    if (kind === "team") team();
    else {
      ask();
      flat.end();
    }
  }
  function loop(now: number) {
    if (dead || !on) return;
    raf = requestAnimationFrame(loop);
    if (now < rest) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    clock += dt;
    mx += (tx - mx) * Math.min(1, dt * 4);
    my += (ty - my) * Math.min(1, dt * 4);
    const t0 = performance.now();
    draw();
    // A slow computer gets fewer pictures a second, never softer ones.
    rest = now + Math.min(60, (performance.now() - t0) * 1.6);
  }
  const move = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    tx = clamp((e.clientX - r.left - r.width / 2) / window.innerWidth, -0.5, 0.5);
    ty = clamp((e.clientY - r.top - r.height / 2) / window.innerHeight, -0.5, 0.5);
  };
  const watch = new ResizeObserver(() => draw());
  watch.observe(canvas);
  const io = new IntersectionObserver(
    (seen) => {
      const e = seen[seen.length - 1];
      on = e.isIntersecting && !still;
      cancelAnimationFrame(raf);
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    },
    { rootMargin: "120px" },
  );
  io.observe(box);
  if (!still) window.addEventListener("pointermove", move, { passive: true });
  draw();
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    watch.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", move);
  };
}
