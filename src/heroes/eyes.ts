import { clamp, damp, isLight, onTheme, pointer, rnd, smooth, type Make } from "./play";

type Eye = {
  x: number;
  y: number;
  /** Where it looks, -1 to 1 */
  lx: number;
  ly: number;
  /** 0 wide open, 1 shut */
  shut: number;
  /** Until when it stays shut */
  until: number;
  /** Next blink */
  blink: number;
  n: number;
  tint: number;
};

/** Privacy: a wall of eyes that watches the pointer. Come close and they look away, press and all of them close. */
const make: Make = ({ canvas, box, tier, still }) => {
  const c = canvas.getContext("2d", { willReadFrequently: tier === "soft" })!,
    words = box.querySelector<HTMLElement>("[data-words]");
  let w = 1,
    h = 1,
    dpr = 1,
    cell = 100,
    clock = 0,
    eyes: Eye[] = [],
    gaze = { x: 0, y: 0, at: 0 };
  let look = { plate: "", line: "", lid: "", edge: "", tints: [""], side: "" };
  const colors = () => {
    look = isLight()
      ? {
          plate: "#cfe3f2",
          side: "#a9c9e0",
          line: "#e6ebec",
          lid: "#b4d0e5",
          edge: "#7db0d4",
          tints: ["#74182a", "#f24424", "#3b6f96"],
        }
      : {
          plate: "#5a1222",
          side: "#24050c",
          line: "#3b0a16",
          lid: "#7a1d30",
          edge: "#9c3148",
          tints: ["#7db0d4", "#f24424", "#a3213f"],
        };
  };
  colors();
  const press = (x: number, y: number) => {
    for (const e of eyes)
      e.until = clock + Math.hypot(e.x - x, e.y - y) / 1100 + 2.3 + rnd(e.n + 3) * 1.4;
    wave = { x, y, t: clock };
  };
  let wave = { x: 0, y: 0, t: -9 };
  const hand = pointer(box, canvas, press);
  const theme = onTheme(() => {
    colors();
    if (still) draw();
  });

  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const s = cell * 0.94,
      cut = cell * 0.16,
      r = cell * 0.36;
    for (const e of eyes) {
      const x = e.x - s / 2,
        y = e.y - s / 2,
        d = cell * 0.05;
      // The plate, with one corner cut at 45 degrees
      const plate = (o: number, fill: string) => {
        c.beginPath();
        c.moveTo(x + o, y + o);
        c.lineTo(x + s - cut + o, y + o);
        c.lineTo(x + s + o, y + cut + o);
        c.lineTo(x + s + o, y + s + o);
        c.lineTo(x + o, y + s + o);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      };
      plate(d, look.side);
      plate(0, look.plate);
      c.save();
      c.beginPath();
      c.arc(e.x, e.y, r, 0, Math.PI * 2);
      c.clip();
      const open = 1 - e.shut;
      if (open > 0.02) {
        c.fillStyle = "#e6ebec";
        c.fillRect(x, y, s, s);
        // The ball is round, so the iris gets narrow at its sides.
        const l = Math.min(1, Math.hypot(e.lx, e.ly)),
          a = Math.atan2(e.ly, e.lx),
          px = e.x + Math.cos(a) * l * r * 0.62,
          py = e.y + Math.sin(a) * l * r * 0.62,
          ring = (k: number, fill: string, dx = 0) => {
            c.beginPath();
            c.ellipse(
              px + Math.cos(a) * l * dx,
              py + Math.sin(a) * l * dx,
              r * k * (1 - l * 0.26),
              r * k,
              a,
              0,
              Math.PI * 2,
            );
            c.fillStyle = fill;
            c.fill();
          };
        ring(0.6, "#1b0408");
        ring(0.53, look.tints[e.tint]);
        ring(0.3, "#1b0408", r * 0.05);
        c.fillStyle = "#fff";
        c.fillRect(px - r * 0.27, py - r * 0.3, r * 0.15, r * 0.15);
        // The lid throws a shadow on the ball.
        c.fillStyle = "rgb(27 4 8 / 0.22)";
        c.fillRect(x, y, s, s / 2 - r + r * 0.34 + e.shut * r);
      }
      const lid = (up: boolean) => {
        const far = r * (up ? 1.02 : 0.98) * e.shut + (up ? r * 0.12 : 0),
          yy = up ? e.y - r + far : e.y + r - far,
          bow = r * 0.3 * open * (up ? -1 : 1);
        c.beginPath();
        c.moveTo(x, up ? y : y + s);
        c.lineTo(x, yy - bow * 0.2);
        c.quadraticCurveTo(e.x, yy + bow, x + s, yy - bow * 0.2);
        c.lineTo(x + s, up ? y : y + s);
        c.closePath();
        c.fillStyle = look.lid;
        c.fill();
        c.lineWidth = cell * 0.022;
        c.strokeStyle = up ? look.edge : look.side;
        c.stroke();
      };
      lid(true);
      lid(false);
      c.restore();
      c.beginPath();
      c.arc(e.x, e.y, r, 0, Math.PI * 2);
      c.lineWidth = cell * 0.03;
      c.strokeStyle = look.side;
      c.stroke();
    }
  }
  return {
    size(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
      canvas.width = Math.round(cw * d);
      canvas.height = Math.round(ch * d);
      const want = cw < 700 ? cw / 4 : clamp(cw / 11, 96, 168),
        cols = Math.round(cw / want);
      cell = cw / cols;
      const rows = Math.ceil(ch / cell),
        o = canvas.getBoundingClientRect(),
        t = words?.getBoundingClientRect();
      eyes = [];
      for (let i = 0; i < rows; i++)
        for (let k = 0; k < cols; k++) {
          const x = (k + 0.5) * cell,
            y = ch - (rows - i - 0.5) * cell;
          // The menu stays readable, so the wall starts below it.
          if (y - cell * 0.5 < (cw < 1080 ? 58 : 70)) continue;
          // The words have their own quiet place in the wall.
          if (
            t &&
            x + cell * 0.5 > t.left - o.left - 14 &&
            x - cell * 0.5 < t.right - o.left + 14 &&
            y + cell * 0.5 > t.top - o.top - 10 &&
            y - cell * 0.5 < t.bottom - o.top + 10
          )
            continue;
          const n = i * 31 + k;
          eyes.push({
            x,
            y,
            lx: 0,
            ly: 0.2,
            shut: still ? 0 : 1,
            until: 0.3 + (k / cols) * 0.6 + rnd(n) * 0.7,
            blink: 2 + rnd(n + 9) * 6,
            n,
            tint: Math.floor(rnd(n + 4) * 2.99),
          });
        }
      if (still) eyes.forEach((e) => (e.ly = 0.35));
      clock = Math.max(clock, 0);
      eyes.forEach((e) => {
        e.until += clock;
        e.blink += clock;
      });
    },
    frame(dt) {
      clock += dt;
      const live = hand.p.on && performance.now() / 1000 - hand.p.at < 3.5;
      if (!live && clock > gaze.at)
        gaze = {
          x: w * (0.15 + rnd(clock) * 0.7),
          y: h * (0.2 + rnd(clock + 5) * 0.6),
          at: clock + 1 + rnd(clock + 2) * 1.8,
        };
      const tx = live ? hand.p.x : gaze.x,
        ty = live ? hand.p.y : gaze.y;
      for (const e of eyes) {
        const dx = tx - e.x,
          dy = ty - e.y,
          d = Math.hypot(dx, dy) || 1;
        // Close to the pointer they turn away, then they shut.
        const near = live ? smooth(clamp(1 - (d - cell * 0.7) / (cell * 1.5))) : 0,
          far = Math.min(1, d / (cell * 1.6)),
          away = near > 0.35 ? -1 : 1;
        const stray = live ? 0 : (rnd(e.n + Math.floor(gaze.at * 3)) - 0.5) * 0.7;
        e.lx = damp(e.lx, clamp((dx / d) * far * away + stray, -1, 1), 9, dt);
        e.ly = damp(e.ly, clamp((dy / d) * far * away, -1, 1), 9, dt);
        const hit =
          clock > wave.t + Math.hypot(e.x - wave.x, e.y - wave.y) / 1100 && clock < e.until;
        if (clock > e.blink + 0.13) e.blink = clock + 1.8 + rnd(clock + e.n) * 6;
        const want = hit || clock < Math.min(e.until, 1.9) || clock > e.blink ? 1 : near;
        e.shut = damp(e.shut, want, want > e.shut ? 22 : 9, dt);
      }
      draw();
    },
    end() {
      hand.end();
      theme();
    },
  };
};
export default make;
