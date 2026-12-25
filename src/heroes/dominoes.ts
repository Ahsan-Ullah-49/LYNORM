import { Color, Euler, Quaternion, Vector3 } from "three";
import { Stage } from "@/three/stage";
import { clamp, damp, isLight, onTheme, pointer, smooth, type Make } from "./play";

/** Size of one stone. */
const WIDE = 1.16,
  TALL = 2.1,
  THICK = 0.28,
  GAP = 0.98;
/** The angle at which a stone meets the next one, and the angle at which it comes to rest on it. */
const MEET = Math.asin((GAP - THICK) / TALL),
  REST = 1.16;

type Stone = {
  x: number;
  z: number;
  /** Direction of the row at this place */
  yaw: number;
  /** How far it has fallen, and how fast it falls. Negative means backwards. */
  a: number;
  v: number;
  /** 0 stands, 1 falls forward, -1 falls back, 2 is standing up again */
  way: 0 | 1 | -1 | 2;
  up: number;
  from: number;
  lean: number;
  c: Color;
};

/** Terms: a row of stones. Push one and each step leads to the next, then they stand up again. */
const make: Make = ({ canvas, box, tier, still }) => {
  const phone = innerWidth < 760 || innerHeight > innerWidth,
    N = phone ? 38 : 58,
    stage = new Stage(canvas, N, tier);
  let stones: Stone[] = [],
    clock = 0,
    quiet = 0,
    down = 0;
  /** The way of the row over the floor. */
  const path = (t: number): [number, number] =>
    phone
      ? [Math.sin(t * Math.PI * 3.1 + 0.4) * 3.5, (t - 0.5) * 17]
      : [(t - 0.5) * 34, Math.sin(t * Math.PI * 3.6 + 0.5) * 3.3 * (0.55 + t * 0.5)];
  const build = () => {
    // Walk along the curve in small steps and set a stone each time the gap is reached.
    const spots: [number, number, number][] = [];
    let [px, pz] = path(0),
      run = GAP;
    for (let i = 1; i <= 6000 && spots.length < N; i++) {
      const [x, z] = path(i / 6000);
      run += Math.hypot(x - px, z - pz);
      if (run >= GAP) {
        const [fx, fz] = path(i / 6000 + 0.004);
        spots.push([x, z, Math.atan2(fx - x, fz - z)]);
        run = 0;
      }
      px = x;
      pz = z;
    }
    stones = spots.map(([x, z, yaw]) => ({
      x,
      z,
      yaw,
      a: 0,
      v: 0,
      way: 0,
      up: 0,
      from: 0,
      lean: 0,
      c: new Color(),
    }));
    colors();
  };
  const colors = () => {
    const [a, b, z] = (
      isLight() ? ["#74182a", "#7db0d4", "#f24424"] : ["#cfe3f2", "#7db0d4", "#f24424"]
    ).map((x) => new Color(x));
    stones.forEach((s, i) => {
      const t = i / (stones.length - 1);
      // The last steps carry the loud color.
      if (t < 0.74) s.c.copy(a).lerp(b, smooth(t / 0.74));
      else s.c.copy(z);
    });
  };
  build();
  const push = (i: number, both: boolean) => {
    const s = stones[i];
    if (!s || s.way) return;
    s.way = 1;
    s.v = 1.5;
    if (both && stones[i - 1] && !stones[i - 1].way) {
      stones[i - 1].way = -1;
      stones[i - 1].v = -1.5;
    }
    quiet = 0;
  };
  /** The stone under the pointer, or the closest one. */
  const closest = (px: number, py: number) => {
    let best = -1,
      d = Infinity;
    stones.forEach((s, i) => {
      const p = stage.spot(s.x, TALL * 0.5, s.z),
        l = Math.hypot(p.x - px, (p.y - py) * 0.7);
      if (l < d) {
        d = l;
        best = i;
      }
    });
    return { i: best, d: d / stage.unit };
  };
  const hand = pointer(box, canvas, (x, y) => push(closest(x, y).i, true));
  const theme = onTheme(() => {
    colors();
    if (still) draw();
  });
  const eu = new Euler(),
    q = new Quaternion(),
    t = new Quaternion(),
    v = new Vector3(),
    side = new Vector3(1, 0, 0),
    upright = new Vector3(0, 1, 0);

  function draw() {
    stage.begin();
    for (const s of stones) {
      const a = s.a + s.lean;
      t.setFromAxisAngle(upright, s.yaw);
      q.copy(t).multiply(new Quaternion().setFromAxisAngle(side, a));
      // It turns over its lower edge, the front one or the back one.
      const edge = (Math.sign(a) * THICK) / 2;
      v.set(0, TALL / 2, -edge).applyAxisAngle(side, a);
      v.z += edge;
      v.applyQuaternion(t);
      stage.add(s.x + v.x, v.y, s.z + v.z, q, WIDE, TALL, THICK, s.c);
    }
    stage.end();
  }
  return {
    size(w, h, dpr) {
      stage.size(w, h, dpr);
      stage.floor = 0;
      stage.unit = phone ? Math.min(w / 11.4, h / 13) : Math.min(w / 32, h / 10);
      stage.oy = phone ? -stage.unit * 1.1 : -h * 0.13;
      stage.ox = 0;
      if (still) stones.forEach((s, i) => (s.a = i < N * 0.4 ? REST : 0));
    },
    frame(dt) {
      clock += dt;
      const mx = hand.p.on ? hand.p.x / stage.w - 0.5 : 0,
        my = hand.p.on ? hand.p.y / stage.h - 0.5 : 0;
      eu.set((phone ? 0.86 : 0.58) + my * 0.08, (phone ? -0.1 : -0.12) + mx * 0.12, 0);
      if (dt) stage.seat.slerp(q.setFromEuler(eu), 1 - Math.exp(-4 * dt));
      else stage.seat.setFromEuler(eu);
      const over = hand.p.on ? closest(hand.p.x, hand.p.y) : { i: -9, d: 9 };
      // Small steps, so a slow computer shows the same fall.
      const parts = Math.max(1, Math.ceil(dt / 0.012));
      for (let k = 0; k < parts; k++) {
        const d = dt / parts;
        stones.forEach((s, i) => {
          if (s.way !== 1 && s.way !== -1) return;
          const w = s.way,
            next = stones[i + w];
          s.v += (Math.sin(Math.abs(s.a)) * 26 + 1.2) * w * d;
          s.a += s.v * d;
          let most = 1.52;
          if (next) {
            if (Math.abs(s.a) >= MEET && !next.way) {
              next.way = w;
              next.v = s.v * 0.62;
            }
            most = next.way === w ? MEET + (REST - MEET) * clamp(Math.abs(next.a) / REST) : MEET;
          }
          if (Math.abs(s.a) > most) {
            s.a = most * w;
            s.v = next ? next.v * 0.6 : -s.v * 0.18;
          }
        });
      }
      stones.forEach((s, i) => {
        // Near the pointer they lean away a little, ready to fall.
        const near = s.way ? 0 : clamp(1 - Math.abs(i - over.i) / 4) * clamp(2.4 - over.d);
        s.lean = damp(s.lean, near * 0.13, 10, dt);
        if (s.way === 2) {
          const e = clamp((clock - s.up) / 0.55);
          s.a = s.from * (1 - smooth(e)) - Math.sin(e * Math.PI) * 0.05 * Math.sign(s.from);
          if (e === 1) {
            s.way = 0;
            s.a = 0;
          }
        }
      });
      const all = stones.every((s) => s.way === 1 || s.way === -1);
      down = all ? down + dt : 0;
      // All of them lie: they stand up again, the last one first.
      if (down > 1.5) {
        stones.forEach((s, i) => {
          s.way = 2;
          s.from = s.a;
          s.v = 0;
          s.up = clock + (stones.length - i) * 0.026;
        });
        down = 0;
        quiet = 0;
      }
      quiet += dt;
      const part = stones.some((s) => s.way === 1 || s.way === -1);
      if (clock > 1.3 && quiet > (clock < 4 ? 1.2 : 7) && !part) push(0, false);
      // A row that was pushed in the middle of standing up ends with some stones left. They follow.
      if (part && quiet > 6) {
        const i = stones.findIndex((s) => s.way === 0);
        if (i >= 0) push(i, true);
      }
      draw();
    },
    end() {
      hand.end();
      theme();
      stage.destroy();
    },
  };
};
export default make;
