import { Color, Euler, Quaternion, Vector3 } from "three";
import { Stage } from "@/three/stage";
import { clamp, damp, isLight, onTheme, pointer, smooth, type Make } from "./play";

/** The square from our name, as a boomerang: place and size of each block, and its color. */
const PARTS: [number, number, number, number, number][] = [
  [-0.62, 0.86, 0.46, 0.5, 1],
  [-0.62, 0.02, 0.46, 1.18, 0],
  [-0.62, -0.62, 0.46, 0.1, 2],
  [-0.37, -0.9, 0.96, 0.46, 0],
  [0.16, -0.9, 0.1, 0.46, 2],
  [0.63, -0.9, 0.84, 0.46, 0],
  [1.27, -0.9, 0.44, 0.46, 1],
];
/** Seconds of one flight. */
const LONG = 2.3;

/** Refunds: a boomerang. Wherever it is thrown, it comes back, behind the title and in front of it again. */
const make: Make = ({ canvas, box, tier, still }) => {
  const stage = new Stage(canvas, 60, tier),
    layer = canvas.parentElement!,
    note = box.querySelector<HTMLElement>("[data-count]");
  let clock = 0,
    start = -9,
    flying = false,
    thrown = 0,
    wait = 1.1,
    home = { x: 0, y: 0 },
    goal = { x: 0, y: 0 },
    side = 1,
    spin = 0,
    tilt = 0,
    lx = 0,
    ly = 0;
  const trail: { p: Vector3; a: number; t: number }[] = [];
  let paints: Color[] = [];
  const colors = () => {
    paints = (
      isLight() ? ["#3b0a16", "#f24424", "#7db0d4"] : ["#cfe3f2", "#f24424", "#74182a"]
    ).map((x) => new Color(x));
  };
  colors();
  const throwIt = (x: number, y: number) => {
    if (flying) return;
    goal = { x: x - stage.w / 2, y: stage.h / 2 - y };
    // A throw to its own place goes past it.
    if (Math.hypot(goal.x - home.x, goal.y - home.y) < stage.w * 0.22)
      goal.x = home.x + (goal.x < home.x ? -1 : 1) * stage.w * 0.34;
    side = goal.x > home.x ? 1 : -1;
    flying = true;
    start = clock;
    thrown++;
  };
  const hand = pointer(box, canvas, throwIt);
  const theme = onTheme(() => {
    colors();
    if (still) draw(0);
  });
  const eu = new Euler(),
    q = new Quaternion(),
    v = new Vector3(),
    at = new Vector3(),
    c = new Color();

  function draw(dt: number) {
    const u = stage.unit,
      t = flying ? clamp((clock - start) / LONG) : 0;
    let front = true;
    if (flying) {
      // Out on one side of a long loop, far away, and back on the other side, close by.
      const go = t + Math.sin(t * Math.PI * 2) * -0.035,
        a = go * Math.PI * 2,
        mx = (home.x + goal.x) / 2,
        my = (home.y + goal.y) / 2,
        ax = (goal.x - home.x) / 2,
        ay = (goal.y - home.y) / 2,
        wide = Math.min(0.62, (stage.h * 0.3) / (Math.hypot(ax, ay) + 1));
      at.set(
        mx - ax * Math.cos(a) - ay * wide * Math.sin(a) * side,
        my - ay * Math.cos(a) + Math.abs(ax) * wide * Math.sin(a),
        -Math.sin(a) * (Math.sin(a) > 0 ? stage.h * 0.9 : stage.h * 0.24),
      );
      front = t > 0.5;
      const soft = Math.min(1, t * 9) * Math.min(1, (1 - t) * 7);
      spin -= dt * 15 * side * (0.25 + 0.75 * soft);
      tilt = damp(tilt, 0.95, 6, dt);
      if (t >= 1) {
        flying = false;
        wait = clock + 5.5;
        if (note) note.textContent = `Thrown ${thrown}, came back ${thrown}.`;
      }
    } else {
      at.set(home.x, home.y + Math.sin(clock * 1.5) * u * 0.07, 0);
      tilt = damp(tilt, 0, 5, dt);
      // Turns on until it stands upright again.
      const full = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
      spin = damp(spin, full, 6, dt);
    }
    layer.dataset.front = String(front);
    if (hand.p.on) {
      lx = damp(lx, hand.p.x / stage.w - 0.5, 5, dt);
      ly = damp(ly, hand.p.y / stage.h - 0.5, 5, dt);
    }
    stage.begin();
    // Slices of its way stay in the air for a moment.
    if (flying && (!trail[0] || trail[0].p.distanceTo(at) > u * 0.5))
      trail.unshift({ p: at.clone(), a: spin, t: clock });
    while (trail.length > 26 || (trail.length && clock - trail.at(-1)!.t > 0.62)) trail.pop();
    trail.forEach((s, i) => {
      const age = (clock - s.t) / 0.62,
        z = (1 - age) * 0.24;
      eu.set(tilt * 0.6, 0, s.a);
      stage.add(
        s.p.x / u,
        s.p.y / u,
        s.p.z / u,
        q.setFromEuler(eu),
        z,
        z,
        z,
        c.copy(paints[i % 3 ? 1 : 2]),
      );
    });
    eu.set(
      -tilt * 0.75 + ly * 0.7 * (1 - tilt) + 0.18,
      (-0.42 + lx * 1.3 + Math.sin(clock * 0.7) * 0.16) * (1 - smooth(clamp(tilt))),
      spin,
    );
    q.setFromEuler(eu);
    for (const [x, y, w, h, k] of PARTS) {
      v.set(x - 0.14, y + 0.3, 0).applyQuaternion(q);
      stage.add(at.x / u + v.x, at.y / u + v.y, at.z / u + v.z, q, w, h, 0.36, paints[k]);
    }
    stage.end();
  }
  return {
    size(w, h, dpr) {
      stage.size(w, h, dpr);
      const spot = box.querySelector<HTMLElement>("[data-home]"),
        o = canvas.getBoundingClientRect(),
        r = spot?.getBoundingClientRect();
      stage.unit = Math.min(w * 0.13, h * 0.112);
      home = r
        ? { x: r.left + r.width / 2 - o.left - w / 2, y: h / 2 - (r.top + r.height / 2 - o.top) }
        : { x: 0, y: h * 0.25 };
    },
    frame(dt) {
      clock += dt;
      // Nobody throws it, so it goes by itself. One side, then the other.
      if (!flying && !still && clock > wait) {
        const n = thrown;
        throwIt(stage.w * (n % 2 ? 0.1 : 0.9), stage.h * (n % 3 ? 0.78 : 0.6));
      }
      draw(dt);
    },
    end() {
      hand.end();
      theme();
      stage.destroy();
    },
  };
};
export default make;
