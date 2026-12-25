import { clamp, damp, rnd, type Make } from "./play";

/** A point of a letter: where it is and its two handles. */
type Dot = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: [number, number];
  b: [number, number];
  round: boolean;
};
type Loop = Dot[];
const TALL = 1000;

const corner = (x: number, y: number): Dot => ({
  hx: x,
  hy: y,
  x,
  y,
  vx: 0,
  vy: 0,
  a: [0, 0],
  b: [0, 0],
  round: false,
});
/** A heavy oval, as wide letters have it. */
const oval = (cx: number, cy: number, rx: number, ry: number, k = 0.64): Loop =>
  (
    [
      [0, -1, 1, 0],
      [1, 0, 0, 1],
      [0, 1, -1, 0],
      [-1, 0, 0, -1],
    ] as const
  ).map(([x, y, tx, ty]) => ({
    ...corner(cx + x * rx, cy + y * ry),
    a: [-tx * rx * k, -ty * ry * k],
    b: [tx * rx * k, ty * ry * k],
    round: true,
  }));
const o = (left: number): Loop[] => [
  oval(left + 420, 632, 420, 382),
  oval(left + 420, 632, 186, 222)
    .reverse()
    .map((d) => ({ ...d, a: d.b, b: d.a })),
];
/** The word "look" in heavy, wide letters, as loops of points. */
const word = (): Loop[] => [
  [corner(0, 0), corner(228, 0), corner(228, TALL), corner(0, TALL)],
  ...o(280),
  ...o(1160),
  [
    corner(2050, 0),
    corner(2278, 0),
    corner(2278, 500),
    corner(2520, 264),
    corner(2812, 264),
    corner(2480, 572),
    corner(2846, TALL),
    corner(2560, TALL),
    corner(2322, 716),
    corner(2278, 756),
    corner(2278, TALL),
    corner(2050, TALL),
  ],
];
const LONG = 2846;

/**
 * Graphic design: a word on a print sheet. Its points can be pulled and spring back, and the three inks
 * slide out of place with the pointer until they are in register again.
 */
const make: Make = ({ canvas, tier, still }) => {
  const x = canvas.getContext("2d", { willReadFrequently: tier === "soft" })!,
    loops = word(),
    dots = loops.flat(),
    inks = ["#7db0d4", "#f24424", "#74182a"];
  let w = 1,
    h = 1,
    dpr = 1,
    k = 1,
    ox = 0,
    oy = 0,
    clock = 0,
    held: Dot | null = null,
    near: Dot | null = null,
    mx = 0,
    my = 0,
    over = false,
    rx = 0,
    ry = 0,
    tug = 1.6,
    pulled = 0;
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left - ox) / k;
    my = (e.clientY - r.top - oy) / k;
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
  };
  const closest = () => {
    let best: Dot | null = null,
      d = (tier === "phone" || w < 760 ? 34 : 26) / k;
    for (const p of dots) {
      const q = Math.hypot(p.x - mx, p.y - my);
      if (q < d) {
        d = q;
        best = p;
      }
    }
    return best;
  };
  const down = (e: PointerEvent) => {
      at(e);
      held = closest();
      if (held) canvas.setPointerCapture?.(e.pointerId);
      else
        for (const p of dots) {
          // A press on the paper sends a wave through the word.
          const dx = p.x - mx,
            dy = p.y - my,
            d = Math.hypot(dx, dy) + 60,
            f = 620000 / (d + 260);
          p.vx += (dx / d) * f * 2.6;
          p.vy += (dy / d) * f * 2.6;
        }
    },
    move = (e: PointerEvent) => {
      over = at(e);
      near = held ?? (over ? closest() : null);
      canvas.style.cursor = held ? "grabbing" : near ? "grab" : "";
    },
    up = () => {
      held = null;
      if (w < 760) over = false;
    };
  if (!still) {
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  const trace = (dx: number, dy: number) => {
    x.setTransform(k * dpr, 0, 0, k * dpr, (ox + dx) * dpr, (oy + dy) * dpr);
    x.beginPath();
    for (const l of loops) {
      const s = l[0];
      x.moveTo(s.x, s.y);
      l.forEach((p, i) => {
        const q = l[(i + 1) % l.length];
        if (p.round)
          x.bezierCurveTo(p.x + p.b[0], p.y + p.b[1], q.x + q.a[0], q.y + q.a[1], q.x, q.y);
        else x.lineTo(q.x, q.y);
      });
      x.closePath();
    }
  };
  /** Crop marks and the ring that printers line their inks up with */
  const marks = () => {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.strokeStyle = "#3b0a16";
    x.lineWidth = 1;
    x.beginPath();
    const m = w < 760 ? 12 : 22,
      l = w < 760 ? 14 : 26;
    for (const [px, py, sx, sy] of [
      [m, m, 1, 1],
      [w - m, m, -1, 1],
      [m, h - m, 1, -1],
      [w - m, h - m, -1, -1],
    ]) {
      x.moveTo(px + sx * l, py);
      x.lineTo(px, py);
      x.lineTo(px, py + sy * l);
    }
    x.stroke();
    x.globalCompositeOperation = "multiply";
    inks.forEach((c, i) => {
      const cx = w / 2 + rx * (i - 1),
        cy = h - m - 6 + ry * (i - 1);
      x.strokeStyle = c;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(cx, cy, 6, 0, 7);
      x.moveTo(cx - 11, cy);
      x.lineTo(cx + 11, cy);
      x.moveTo(cx, cy - 11);
      x.lineTo(cx, cy + 11);
      x.stroke();
      x.fillStyle = c;
      x.fillRect(w - m - l - 22 * (3 - i) - 6, h - m - 12, 18, 12);
    });
  };
  const draw = () => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, canvas.width, canvas.height);
    marks();
    inks.forEach((c, i) => {
      trace(rx * (i - 1), ry * (i - 1));
      x.fillStyle = c;
      x.fill("evenodd");
    });
    x.globalCompositeOperation = "source-over";
    x.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr);
    const u = 1 / k;
    x.lineWidth = u;
    x.strokeStyle = "#cfe3f2";
    x.beginPath();
    for (const p of dots) {
      if (!p.round) continue;
      x.moveTo(p.x + p.a[0], p.y + p.a[1]);
      x.lineTo(p.x + p.b[0], p.y + p.b[1]);
    }
    x.stroke();
    x.fillStyle = "#cfe3f2";
    for (const p of dots)
      if (p.round)
        for (const q of [p.a, p.b]) {
          x.beginPath();
          x.arc(p.x + q[0], p.y + q[1], 3.2 * u, 0, 7);
          x.fill();
        }
    for (const p of dots) {
      const s = (p === near ? 7.5 : 4.5) * u;
      x.fillStyle = p === near ? "#f24424" : "#e6ebec";
      x.fillRect(p.x - s, p.y - s, s * 2, s * 2);
      x.strokeStyle = "#3b0a16";
      x.strokeRect(p.x - s, p.y - s, s * 2, s * 2);
    }
  };
  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      k = Math.min((w * 0.84) / LONG, (h * 0.66) / TALL);
      ox = (w - LONG * k) / 2;
      oy = (h - TALL * k) / 2 - h * 0.02;
    },
    frame(dt) {
      clock += dt;
      // Left alone, it pulls a point itself now and then.
      if (dt && !held && !over && (tug -= dt) <= 0) {
        const p = dots[Math.floor(rnd(clock) * dots.length)],
          a = rnd(clock + 1) * 6.3;
        p.vx += Math.cos(a) * 5200;
        p.vy += Math.sin(a) * 5200;
        tug = 1.1 + rnd(clock + 2) * 1.2;
      }
      pulled = damp(pulled, held ? 1 : 0, 6, dt);
      const steps = Math.max(1, Math.round(dt / 0.008));
      for (let s = 0; s < steps && dt; s++) {
        const d = dt / steps;
        for (const l of loops)
          l.forEach((p, i) => {
            if (p === held) {
              p.vx = (mx - p.x) * 26;
              p.vy = (my - p.y) * 26;
            } else {
              const a = l[(i + l.length - 1) % l.length],
                b = l[(i + 1) % l.length],
                // Neighbours pull along, so a letter bends as a whole.
                px = (a.x - a.hx + b.x - b.hx) / 2,
                py = (a.y - a.hy + b.y - b.hy) / 2;
              p.vx += (-(p.x - p.hx) * 230 + px * 110 - p.vx * 7.5) * d;
              p.vy += (-(p.y - p.hy) * 230 + py * 110 - p.vy * 7.5) * d;
            }
          });
        for (const p of dots) {
          p.x += p.vx * d;
          p.y += p.vy * d;
        }
      }
      const far = w < 760 ? 7 : 15,
        slow = Math.max(0, Math.sin(clock * 0.7)) ** 2,
        tx = still
          ? 3
          : over
            ? clamp((mx * k + ox - w / 2) / (w / 2), -1, 1) * far
            : slow * far * 0.8,
        ty = still
          ? 2
          : over
            ? clamp((my * k + oy - h / 2) / (h / 2), -1, 1) * far * 0.7
            : slow * far * 0.4;
      rx = damp(rx, tx, 4, dt || 1);
      ry = damp(ry, ty, 4, dt || 1);
      draw();
    },
    end() {
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    },
  };
};
export default make;
