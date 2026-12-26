import { clamp, damp, isLight, mix, onTheme, pointer, smooth, type Make } from "./play";

/** The places people come from. Each one is a band of folded paper: the lit side and the side in shade. */
const BANDS = [
  { name: "Google Search", dark: ["#f24424", "#cb3517"], light: ["#f24424", "#d03a1b"] },
  { name: "Google Ads", dark: ["#cfe3f2", "#a6c4d9"], light: ["#7db0d4", "#6399c0"] },
  { name: "Instagram", dark: ["#8b2438", "#6d192c"], light: ["#8b2438", "#701a2d"] },
  { name: "Facebook", dark: ["#7db0d4", "#5f95bc"], light: ["#3b0a16", "#25050c"] },
];
/** Folds in one band, and points along each fold. */
const FOLDS = 7,
  STEPS = 38;

/**
 * Digital marketing: four wide bands come down from the top of the page and run together into the button.
 * Small wedges ride on them. The pointer pushes the folds aside.
 */
const make: Make = ({ canvas, box, still }) => {
  const x = canvas.getContext("2d")!,
    font = getComputedStyle(document.body).fontFamily,
    end = box.querySelector<HTMLElement>("[data-end]")!;
  let w = 1,
    h = 1,
    dpr = 1,
    light = isLight(),
    /** The place of the button: left, right, top. */
    goal = [0, 0, 0],
    top = 0,
    shades: CanvasGradient[][] = [],
    push = 0,
    px = 0,
    py = 0,
    grow = still ? 1 : 0;
  const mouse = pointer(box, canvas);
  const paint = () => {
    shades = BANDS.map((b) =>
      (light ? b.light : b.dark).map((c, side) => {
        const g = x.createLinearGradient(0, 0, 0, goal[2]);
        g.addColorStop(0, c);
        g.addColorStop(0.55, c);
        g.addColorStop(1, side ? "#2e0610" : c);
        return g;
      }),
    );
  };
  const off = onTheme(() => {
    light = isLight();
    paint();
    if (still) draw(0);
  });

  /** The x of a fold line `u` (0 to 1 across all bands) at the height `t` (0 to 1). */
  const across = (u: number, t: number, clock: number) => {
    const s = clamp(t / 0.94),
      e = s * s * s * (s * (s * 6 - 15) + 10) * 0.62 + smooth(s) * 0.38,
      a = mix(-w * 0.012, w * 1.012, u),
      b = mix(goal[0], goal[1], u),
      calm = Math.sin(Math.PI * clamp(t));
    let v = mix(a, b, e);
    v += Math.sin(t * 5.2 - clock * 0.9 + u * 7) * w * 0.007 * calm;
    if (push > 0.01) {
      const y = t * goal[2],
        d = v - px,
        k = Math.exp(-((d * d) / 16000 + ((y - py) * (y - py)) / 26000));
      v += (d < 0 ? -1 : 1) * k * 34 * push * calm * Math.min(1, Math.abs(d) / 14);
    }
    return v;
  };

  const draw = (clock: number) => {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    const lines = BANDS.length * FOLDS * 2,
      tall = goal[2],
      reach = smooth(clamp(grow));
    // Every line once, so neighbors share their edge and no gap can show.
    const at: Float32Array[] = [];
    for (let i = 0; i <= lines; i++) {
      const row = new Float32Array(STEPS + 1);
      for (let k = 0; k <= STEPS; k++) row[k] = across(i / lines, (k / STEPS) * reach, clock);
      at.push(row);
    }
    for (let side = 0; side < 2; side++)
      BANDS.forEach((_, b) => {
        x.fillStyle = shades[b][side];
        x.beginPath();
        for (let f = 0; f < FOLDS; f++) {
          const i = (b * FOLDS + f) * 2 + side,
            l = at[i],
            r = at[i + 1];
          x.moveTo(l[0], 0);
          for (let k = 1; k <= STEPS; k++) x.lineTo(l[k], (k / STEPS) * reach * tall);
          for (let k = STEPS; k >= 0; k--) x.lineTo(r[k] + 0.4, (k / STEPS) * reach * tall);
          x.closePath();
        }
        x.fill();
      });
    // Wedges on their way down
    for (let i = 0; i < 16; i++) {
      const t = ((i * 0.618 + clock * (0.055 + (i % 4) * 0.008)) % 1) * 1.02;
      if (t > reach - 0.03) continue;
      const u = (Math.floor((i * 7) % lines) + 0.5) / lines,
        cx = across(u, t, clock),
        s = mix(w < 760 ? 13 : 20, 5, smooth(clamp(t / 0.8))),
        band = Math.floor(u * BANDS.length);
      x.globalAlpha = clamp(t * 9) * clamp((1 - t) * 8);
      x.fillStyle = band === 0 ? "#3b0a16" : band === 1 && !light ? "#f24424" : "#f0f6fa";
      x.beginPath();
      x.moveTo(cx + s / 2, t * tall - s / 2);
      x.lineTo(cx + s / 2, t * tall + s / 2);
      x.lineTo(cx - s / 2, t * tall + s / 2);
      x.fill();
    }
    // The names stand on their bands
    const size = w < 760 ? 13 : 19;
    x.font = `700 ${size}px ${font}`;
    x.textBaseline = "alphabetic";
    x.globalAlpha = clamp(grow * 3 - 1);
    BANDS.forEach((b, i) => {
      const ink = i === 0 || (i === 1 && !light) || (i === 3 && !light) || (i === 1 && light),
        left = Math.max(12, across((i + 0.07) / BANDS.length, top / tall, 0)),
        words = w < 760 ? b.name.split(" ") : [b.name];
      const wide = Math.max(...words.map((t) => x.measureText(t).width));
      x.fillStyle = (light ? b.light : b.dark)[0];
      x.fillRect(left - 8, top - size - 5, wide + 16, words.length * size * 1.15 + 11);
      x.fillStyle = ink ? "#2e0610" : "#f0f6fa";
      words.forEach((t, k) => x.fillText(t, left, top + k * size * 1.15 - 1));
    });
    x.globalAlpha = 1;
  };

  return {
    size(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const c = canvas.getBoundingClientRect(),
        r = end.getBoundingClientRect();
      goal = [r.left - c.left, r.right - c.left, r.top - c.top + 1];
      top = parseFloat(getComputedStyle(canvas.parentElement!).getPropertyValue("--names")) || 40;
      paint();
    },
    frame(dt, clock) {
      grow = still ? 1 : Math.min(1, grow + dt / 1.5);
      push = damp(push, mouse.p.on ? 1 : 0, 5, dt);
      px = damp(px, mouse.p.x, 9, dt);
      py = damp(py, mouse.p.y, 9, dt);
      draw(clock);
    },
    end() {
      off();
      mouse.end();
    },
  };
};
export default make;
