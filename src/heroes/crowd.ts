import { clamp, damp, isLight, onTheme, pointer, rnd, type Make } from "./play";

type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Where it looks */
  a: number;
  /** How fast it walks, 0.7 to 1.3 */
  pace: number;
  color: number;
  step: number;
  /** 0 to 1: how much it has noticed. */
  keen: number;
  /** Seconds until it hears the last shout, and its hop */
  hear: number;
  hop: number;
  goal: number;
};
const TURN = Math.PI * 2;

/**
 * Digital marketing: a street from above. People walk past, notice the button and gather round it. They
 * follow the pointer too, and a press is a shout that travels through the crowd.
 */
const make: Make = ({ canvas, box, tier, still }) => {
  const x = canvas.getContext("2d", { willReadFrequently: tier === "soft" })!;
  let w = 1,
    h = 1,
    dpr = 1,
    clock = 0,
    size = 1,
    looks: HTMLCanvasElement[] = [],
    keep: { x: number; y: number; w: number; h: number }[] = [],
    call = { x: 0, y: 0, w: 0, h: 0 },
    crowd: Body[] = [];
  const rings: { x: number; y: number; t: number }[] = [];

  /** One person from above: shoulders, arms, head and hair. */
  const paint = () => {
    const wear = isLight()
      ? ["#74182a", "#3b0a16", "#f24424", "#5b93bb", "#8b2438"]
      : ["#cfe3f2", "#7db0d4", "#f24424", "#a93a50", "#e6ebec"];
    looks = wear.map((face, i) => {
      const c = document.createElement("canvas"),
        s = 40 * size * dpr;
      c.width = c.height = Math.ceil(s);
      const g = c.getContext("2d")!;
      g.scale(s / 40, s / 40);
      g.translate(20, 20);
      g.fillStyle = face;
      g.beginPath();
      g.roundRect(-5.5, -12.5, 11, 25, 5.5);
      g.fill();
      g.fillStyle = "rgb(28 3 8 / 0.22)";
      g.beginPath();
      g.roundRect(-5.5, -12.5, 4.2, 25, 4);
      g.fill();
      g.fillStyle = ["#e2b08d", "#8d5a3c", "#c98f69", "#f0c9ab", "#6d432c"][i];
      g.beginPath();
      g.arc(1.6, 0, 6.2, 0, TURN);
      g.fill();
      g.fillStyle = ["#2a1210", "#160a0c", "#4a2313", "#7a3f1e", "#1d0d0f"][i];
      g.beginPath();
      g.arc(0, 0, 6.3, 0, TURN);
      g.fill();
      return c;
    });
  };
  const theme = onTheme(() => {
    paint();
    if (still) draw();
  });
  const measure = () => {
    const r = canvas.getBoundingClientRect(),
      rect = (e: Element, m: number) => {
        const b = e.getBoundingClientRect();
        return {
          x: b.left - r.left - m,
          y: b.top - r.top - m,
          w: b.width + m * 2,
          h: b.height + m * 2,
        };
      };
    keep = [...box.querySelectorAll("[data-keep]")].map((e) => rect(e, 14));
    const b = box.querySelector("[data-call] a");
    if (b) call = rect(b, 12);
  };
  const hand = pointer(box, canvas, (px, py) => {
    rings.push({ x: px, y: py, t: 0 });
    for (const b of crowd) b.hear = 0.001 + Math.hypot(b.x - px, b.y - py) / 900;
  });
  /** Pushes a person out of a box, over the nearest side. */
  const out = (b: Body, r: { x: number; y: number; w: number; h: number }, dt: number) => {
    const m = 11 * size,
      l = b.x - (r.x - m),
      t = b.y - (r.y - m),
      rr = r.x + r.w + m - b.x,
      bb = r.y + r.h + m - b.y;
    if (l <= 0 || t <= 0 || rr <= 0 || bb <= 0) return;
    const least = Math.min(l, t, rr, bb),
      k = 1 - Math.exp(-14 * dt);
    if (least === l) b.x -= l * k;
    else if (least === rr) b.x += rr * k;
    else if (least === t) b.y -= t * k;
    else b.y += bb * k;
  };
  function step(dt: number) {
    const p = hand.p,
      // Without a pointer the button calls. After a while everybody walks on, and it starts again.
      turn = clock % 15,
      calls = turn > 1.2 && turn < 11,
      reach = p.on
        ? Math.min(w, h) * 0.46
        : calls
          ? clamp((turn - 1.2) / 4) * Math.max(w, h) * 0.55
          : 0,
      cx = p.on ? p.x : call.x + call.w / 2,
      cy = p.on ? p.y : call.y + call.h / 2;
    for (const b of crowd) {
      const dx = cx - b.x,
        dy = cy - b.y,
        d = Math.hypot(dx, dy) + 0.01,
        near = d < reach;
      b.keen = damp(b.keen, near ? 1 : 0, near ? 5 * b.pace : 1.6, dt);
      // Walks its own way, or towards what it has noticed.
      const v = 34 * size * b.pace,
        run = 112 * size * b.pace,
        stop = clamp((d - 34 * size) / (60 * size));
      const wx = Math.cos(b.goal) * v * (1 - b.keen) + (dx / d) * run * b.keen * stop,
        wy = Math.sin(b.goal) * v * (1 - b.keen) + (dy / d) * run * b.keen * stop;
      b.vx = damp(b.vx, wx, 5, dt);
      b.vy = damp(b.vy, wy, 5, dt);
      if (b.hear > 0 && (b.hear -= dt) <= 0) {
        b.hop = 1;
        b.keen = 1;
      }
      b.hop = Math.max(0, b.hop - dt * 2.4);
    }
    const room = 23 * size;
    for (let i = 0; i < crowd.length; i++)
      for (let j = i + 1; j < crowd.length; j++) {
        const a = crowd[i],
          b = crowd[j],
          dx = b.x - a.x,
          dy = b.y - a.y;
        if (dx > room || dx < -room || dy > room || dy < -room) continue;
        const d = Math.hypot(dx, dy) || 0.1;
        if (d > room) continue;
        const push = ((room - d) / d) * 0.34;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
      }
    for (const b of crowd) {
      const ox = b.x,
        oy = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      keep.forEach((r) => out(b, r, dt));
      out(b, call, dt);
      const m = 30;
      if (b.x < -m) b.x = w + m;
      if (b.x > w + m) b.x = -m;
      if (b.y < -m) b.y = h + m;
      if (b.y > h + m) b.y = -m;
      const went = Math.min(4, Math.hypot(b.x - ox, b.y - oy));
      b.step += went * 0.2;
      const to = b.keen > 0.4 ? Math.atan2(cy - b.y, cx - b.x) : Math.atan2(b.vy, b.vx),
        diff = ((((to - b.a) % TURN) + TURN * 1.5) % TURN) - TURN / 2;
      b.a += diff * (1 - Math.exp(-8 * b.pace * dt));
    }
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 1.3) rings.splice(i, 1);
  }
  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    x.lineWidth = 2;
    for (const r of rings) {
      x.strokeStyle = `rgb(242 68 36 / ${1 - r.t / 1.3})`;
      x.beginPath();
      x.arc(r.x, r.y, r.t * 900, 0, TURN);
      x.stroke();
    }
    // One flat shadow for all of them, longer while somebody jumps
    x.fillStyle = isLight() ? "rgb(59 10 22 / 0.17)" : "rgb(20 2 6 / 0.5)";
    x.beginPath();
    for (const b of crowd) {
      const lift = Math.sin(b.hop * Math.PI) * 12 * size,
        sx = b.x + (5 + lift) * size,
        sy = b.y + (7 + lift) * size;
      x.moveTo(sx + 11 * size, sy);
      x.ellipse(sx, sy, 6.4 * size, 12 * size, b.a, 0, TURN);
    }
    x.fill();
    x.fillStyle = isLight() ? "#240409" : "#120105";
    x.beginPath();
    for (const b of crowd) {
      const go = clamp(Math.hypot(b.vx, b.vy) / 30) * 8 * size * Math.sin(b.step),
        c = Math.cos(b.a),
        s = Math.sin(b.a);
      for (const k of [-1, 1]) {
        const f = go * k,
          fx = b.x + c * f - s * 4.6 * size * k,
          fy = b.y + s * f + c * 4.6 * size * k;
        x.moveTo(fx + 4 * size, fy);
        x.ellipse(fx, fy, 5 * size, 2.7 * size, b.a, 0, TURN);
      }
    }
    x.fill();
    const s = 40 * size;
    for (const b of crowd) {
      const up = Math.sin(b.hop * Math.PI),
        k = dpr * (1 + up * 0.3),
        sway = Math.sin(b.step) * 0.09,
        c = Math.cos(b.a + sway) * k,
        d = Math.sin(b.a + sway) * k;
      x.setTransform(c, d, -d, c, b.x * dpr, (b.y - up * 6) * dpr);
      x.drawImage(looks[b.color], -s / 2, -s / 2, s, s);
    }
  }
  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      size = clamp(Math.sqrt(w * h) / 860, 0.86, 1.3);
      measure();
      paint();
      const n = Math.round(clamp((w * h) / 4300 / size ** 2, 70, tier === "soft" ? 190 : 260));
      crowd = Array.from({ length: n }, (_, i) => ({
        x: rnd(i * 2 + 1) * w,
        y: rnd(i * 2 + 2) * h,
        vx: 0,
        vy: 0,
        a: rnd(i) * TURN,
        pace: 0.7 + rnd(i * 5) * 0.6,
        color: Math.floor(rnd(i * 9) * 5),
        step: rnd(i * 4) * 6,
        keen: 0,
        hear: 0,
        hop: 0,
        // They mostly walk along the street, half of them each way.
        goal: (i % 2 ? 0 : Math.PI) + (rnd(i * 7) - 0.5) * 0.9,
      }));
      // They start on the street and never on the words. When nothing may move they already stand round the button.
      for (let k = 0; k < (still ? 260 : 24); k++) {
        if (still) clock = 9;
        step(1 / 30);
      }
      clock = 0;
    },
    frame(dt) {
      clock += dt;
      if (Math.floor(clock * 2) !== Math.floor((clock - dt) * 2)) measure();
      if (dt) step(dt);
      draw();
    },
    end() {
      hand.end();
      theme();
    },
  };
};
export default make;
