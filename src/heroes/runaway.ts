import { Color, Euler, Quaternion } from "three";
import { Stage } from "@/three/stage";
import { clamp, damp, isLight, onTheme, pointer, rnd, smooth, type Make } from "./play";

/** How often the block gets away before it is too tired to run. */
const NERVE = 4;

/** 404: a floor in perfect order with one empty place, and the block that ran away from it. */
const make: Make = ({ canvas, box, tier, still }) => {
  const phone = innerWidth < 760 || innerHeight > innerWidth,
    COLS = phone ? 9 : 15,
    ROWS = phone ? 11 : 8,
    stage = new Stage(canvas, COLS * ROWS + 1, tier),
    note = box.querySelector<HTMLElement>("[data-count]"),
    hole = { x: phone ? 5 : 10, z: phone ? 4 : 3 };
  const place = (x: number, z: number) => ({ x: x - (COLS - 1) / 2, z: z - (ROWS - 1) / 2 });
  let at = phone ? { x: 3, z: 6 } : { x: 8, z: 5 },
    from = { ...at, y: 1 },
    to = { ...at, y: 1 },
    since = -9,
    clock = 0,
    drawn = 0,
    tired = 0,
    idle = 2.4,
    caught = -1,
    turnX = 0,
    turnZ = 0,
    ring = { x: 0, z: 0, t: -9 };
  let a = new Color(),
    b = new Color();
  const hot = new Color("#f24424"),
    glow = new Color(),
    c = new Color(),
    eu = new Euler(),
    q = new Quaternion();
  const colors = () => {
    a = new Color(isLight() ? "#cfe3f2" : "#74182a");
    b = new Color(isLight() ? "#bcd6e9" : "#651324");
    glow.set(isLight() ? "#74182a" : "#cfe3f2");
  };
  colors();
  const say = (t: string) => {
    if (note) note.textContent = t;
  };
  const jump = (x: number, z: number, y: number) => {
    from = { ...to };
    turnX = Math.sign(z - at.z);
    turnZ = -Math.sign(x - at.x);
    at = { x, z };
    to = { ...at, y };
    since = clock;
  };
  /** The free place that is best for running away from a point. */
  const flee = (px: number, pz: number) => {
    let best = at,
      score = -Infinity;
    for (let i = 0; i < 26; i++) {
      const x = clamp(Math.round(at.x + (rnd(clock * 9 + i) - 0.5) * 9), phone ? 2 : 4, COLS - 3),
        z = clamp(Math.round(at.z + (rnd(clock * 7 + i + 50) - 0.5) * 6), 1, ROWS - 3);
      if ((x === hole.x && z === hole.z) || (x === at.x && z === at.z)) continue;
      const p = place(x, z),
        s = Math.hypot(p.x - px, p.z - pz) + rnd(i + clock) * 2;
      if (s > score) {
        score = s;
        best = { x, z };
      }
    }
    jump(best.x, best.z, 1);
  };
  const near = (px: number, py: number) => {
    const p = place(to.x, to.z),
      s = stage.spot(p.x, to.y, p.z);
    return Math.hypot(s.x - px, s.y - py) / (stage.unit * s.k);
  };
  const run = (px: number, py: number) => {
    const p = stage.pick(px, py, 0.5);
    flee(p?.x ?? 0, p?.z ?? 0);
    tired++;
    idle = clock + 2.6;
    if (tired === NERVE) say("It is out of breath. Now.");
  };
  const press = (x: number, y: number, touch: boolean) => {
    if (caught >= 0 || clock - since < 0.3) return;
    const d = near(x, y);
    // The first press on a phone only scares it, because a finger cannot come close first.
    if (d < 1.5 && (!touch || tired >= NERVE - 1)) {
      jump(hole.x, hole.z, 0);
      caught = clock;
      say("Back in line. Thank you.");
    } else {
      const p = stage.pick(x, y, 0.5);
      if (p) ring = { ...p, t: clock };
      if (d < 5) run(x, y);
    }
  };
  const hand = pointer(box, canvas, press);
  const theme = onTheme(() => {
    colors();
    if (still) draw();
  });

  function draw() {
    stage.begin();
    const w = place(hole.x, hole.z),
      done = caught >= 0 ? clock - caught - 0.42 : -1,
      p = hand.p.on ? stage.pick(hand.p.x, hand.p.y, 0.5) : null;
    for (let z = 0; z < ROWS; z++)
      for (let x = 0; x < COLS; x++) {
        if (x === hole.x && z === hole.z) continue;
        const o = place(x, z),
          far = Math.hypot(o.x - w.x, o.z - w.z),
          wave = done >= 0 ? clamp(1 - Math.abs(far - done * 13) / 1.7) : 0,
          r = ring.t > 0 ? Math.hypot(o.x - ring.x, o.z - ring.z) - (clock - ring.t) * 12 : 9,
          soft = clamp(1 - Math.abs(r) / 1.4) * clamp(1 - (clock - ring.t)),
          hand = p ? clamp(1 - Math.hypot(o.x - p.x, o.z - p.z) / 2.4) : 0;
        const up = wave * 0.75 + soft * 0.4 - smooth(hand) * 0.22;
        c.copy(rnd(x * 13 + z * 7) > 0.5 ? a : b).lerp(glow, wave * 0.9 + soft * 0.3);
        stage.add(o.x, up, o.z, null, 0.96, 1, 0.96, c);
      }
    // The runaway: it hops, turns over and lands flat.
    const t = clamp((clock - since) / 0.42),
      e = smooth(t),
      f = place(from.x, from.z),
      g = place(to.x, to.z),
      hop = Math.sin(t * Math.PI) * 2.1,
      pant = t === 1 && caught < 0 ? Math.sin(clock * (tired >= NERVE ? 13 : 4)) * 0.035 : 0;
    eu.set(turnX * (e - 1) * Math.PI * 0.5, 0, turnZ * (e - 1) * Math.PI * 0.5);
    stage.add(
      f.x + (g.x - f.x) * e,
      from.y + (to.y - from.y) * e + hop + pant / 2,
      f.z + (g.z - f.z) * e,
      q.setFromEuler(eu),
      0.96 - pant,
      0.96 + pant,
      0.96 - pant,
      hot,
    );
    stage.end();
  }
  return {
    size(w, h, dpr) {
      stage.size(w, h, dpr);
      stage.unit = phone ? w / 6.8 : Math.min(w / 12.6, h / 5.4);
      stage.oy = phone ? -h * 0.2 : -h * 0.27;
    },
    frame(dt) {
      clock += dt;
      const mx = hand.p.on ? hand.p.x / stage.w - 0.5 : 0;
      eu.set(phone ? 0.86 : 0.6, (phone ? 0.42 : 0.3) + mx * 0.1, 0);
      if (dt) stage.seat.slerp(q.setFromEuler(eu), 1 - Math.exp(-4 * dt));
      else stage.seat.setFromEuler(eu);
      if (!still && caught < 0 && clock - since > 0.42) {
        if (hand.p.on && tired < NERVE && near(hand.p.x, hand.p.y) < 1.7) run(hand.p.x, hand.p.y);
        else if (clock > idle && tired < NERVE) {
          // Nobody is after it. It goes for a walk.
          flee(damp(0, 1, 1, 1), (rnd(clock) - 0.5) * 6);
          idle = clock + 1.7 + rnd(clock + 3) * 1.8;
        } else if (clock > idle + 6) tired = 0;
      }
      if (caught >= 0 && clock - caught > 5) {
        caught = -1;
        tired = 0;
        flee(0, 0);
        idle = clock + 3;
        say("It ran off again.");
      }
      // While it only catches its breath, a few pictures a second are enough.
      const quiet = !hand.p.on && clock - since > 0.6 && clock - ring.t > 1.2 && caught < 0;
      if (dt && quiet && clock < drawn + 0.09) return;
      drawn = clock;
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
