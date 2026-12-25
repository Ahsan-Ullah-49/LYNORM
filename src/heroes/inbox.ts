import { clamp, damp, isLight, mix, onTheme, pointer, rnd, smooth, type Make } from "./play";

/** Four kinds of messages, the plate each one gets and what people write. All of it is made up. */
const KINDS = [
  { name: "Bookings", face: "#f24424", ink: "#2e0610" },
  { name: "Questions", face: "#7db0d4", ink: "#2e0610" },
  { name: "Refunds", face: "#cfe3f2", ink: "#3b0a16" },
  { name: "Leads", face: "#8b2438", ink: "#f0f6fa" },
];
const SAID: [number, string][] = [
  [0, "Can I book for Friday?"],
  [1, "Do you ship to Oslo?"],
  [3, "Need a price for 40"],
  [2, "It arrived broken"],
  [1, "What are your hours?"],
  [0, "Move me to 4 pm"],
  [3, "Who do I talk to?"],
  [1, "Is it in stock?"],
  [2, "Wrong size, please help"],
  [0, "Table for six?"],
  [3, "We open a new shop"],
  [1, "Does it fit a van?"],
  [2, "I was charged twice"],
  [0, "Any time tomorrow?"],
  [3, "Send me an offer"],
  [1, "How long does it take?"],
];
type Card = {
  said: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  /** -1 in the mess. From 0 to 1 on the way. 2 in its stack. */
  t: number;
  from: [number, number, number];
  slot: number;
  gone: number;
};

/** AI automation: messages arrive in a mess, pass the gate one by one and lie sorted behind it. */
const make: Make = ({ canvas, box, tier, still }) => {
  const x = canvas.getContext("2d", { willReadFrequently: tier === "soft" })!,
    font = getComputedStyle(document.body).fontFamily;
  let w = 1,
    h = 1,
    dpr = 1,
    tall = false,
    gate = 0,
    cw = 180,
    ch = 52,
    sw = 160,
    sh = 40,
    clock = 0,
    next = 0.6,
    kick = 0,
    count = 0,
    raw: HTMLCanvasElement[] = [],
    done: HTMLCanvasElement[] = [];
  const cards: Card[] = [];
  const born = (c: Card, first: boolean) => {
    c.said = count++ % SAID.length;
    c.t = -1;
    c.gone = 0;
    c.vx = c.vy = c.vr = 0;
    c.r = (rnd(count * 3) - 0.5) * 1.5;
    if (tall) {
      c.x = rnd(count * 7) * w;
      c.y = first ? rnd(count * 5) * (gate - 50) : -ch;
    } else {
      c.x = first ? rnd(count * 7) * (gate - 90) : -cw * 0.6;
      c.y = h * (0.08 + rnd(count * 5) * 0.84);
    }
  };
  const plate = (
    pw: number,
    ph: number,
    face: string,
    draw: (c: CanvasRenderingContext2D) => void,
  ) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil((pw + 6) * dpr);
    c.height = Math.ceil((ph + 6) * dpr);
    const g = c.getContext("2d")!;
    g.scale(dpr, dpr);
    // The side of the plate, then its face
    g.fillStyle = "rgb(20 2 6 / 0.55)";
    g.beginPath();
    g.moveTo(5, ph);
    g.lineTo(pw, ph);
    g.lineTo(pw, 5);
    g.lineTo(pw + 5, 5 + 5);
    g.lineTo(pw + 5, ph + 5);
    g.lineTo(10, ph + 5);
    g.fill();
    g.fillStyle = face;
    g.fillRect(0, 0, pw, ph);
    draw(g);
    return c;
  };
  const paint = () => {
    const [face, ink] = isLight() ? ["#3b0a16", "#e2eef7"] : ["#e6ebec", "#3b0a16"];
    raw = SAID.map(([, text]) =>
      plate(cw, ch, face, (g) => {
        g.fillStyle = "#f24424";
        g.beginPath();
        g.moveTo(cw, 0);
        g.lineTo(cw, 12);
        g.lineTo(cw - 12, 0);
        g.fill();
        g.fillStyle = ink;
        g.font = `620 ${tall ? 14 : 15}px ${font}`;
        g.textBaseline = "middle";
        g.fillText(text, 14, ch / 2 + 1, cw - 28);
      }),
    );
    done = SAID.map(([k, text]) =>
      plate(sw, sh, KINDS[k].face, (g) => {
        g.fillStyle = KINDS[k].ink;
        if (sw < 110) {
          g.fillRect(10, sh / 2 - 6, sw * 0.62, 4);
          g.fillRect(10, sh / 2 + 3, sw * 0.38, 4);
        } else {
          g.font = `600 14px ${font}`;
          g.textBaseline = "middle";
          g.fillText(text, 12, sh / 2 + 1, sw - 24);
        }
      }),
    );
  };
  const theme = onTheme(() => {
    paint();
    if (still) draw();
  });
  const rows = () => (tall ? 5 : Math.max(3, Math.floor((h - 90) / (sh + 11))));
  /** Upper left corner of a place in a stack */
  const place = (kind: number, slot: number): [number, number] => {
    const gap = tall ? 8 : 18,
      left = tall ? 20 : gate + 62;
    return [left + kind * (sw + gap) + sw / 2, h - 58 - slot * (sh + 11) - sh / 2];
  };
  const put = (c: Card) => {
    const kind = SAID[c.said][0];
    for (const o of cards)
      if (o !== c && (o.t === 2 || o.t >= 0) && SAID[o.said][0] === kind) o.slot++;
    c.slot = 0;
  };
  const hand = pointer(box, canvas, (px, py) => {
    // A press throws the mess apart and hurries the gate.
    next = Math.min(next, 0.05);
    burst = 7;
    for (const c of cards) {
      if (c.t !== -1) continue;
      const dx = c.x - px,
        dy = c.y - py,
        d = Math.hypot(dx, dy) + 30;
      c.vx += (dx / d) * 620;
      c.vy += (dy / d) * 620;
      c.vr += (rnd(c.said + clock) - 0.5) * 14;
    }
  });
  let burst = 0;

  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    const fg = isLight() ? "#3b0a16" : "#cfe3f2",
      line = isLight() ? "rgb(59 10 22 / 0.24)" : "rgb(207 227 242 / 0.24)";
    x.font = `680 ${tall ? 12.5 : 16}px ${font}`;
    x.textBaseline = "alphabetic";
    KINDS.forEach((k, i) => {
      const [cx] = place(i, 0),
        left = cx - sw / 2;
      x.fillStyle = line;
      x.fillRect(left, h - 46, sw, 1.5);
      x.fillStyle = fg;
      x.fillText(k.name, left, h - 22);
    });
    const one = (c: Card) => {
      const passed = c.t >= 0.5,
        img = (passed ? done : raw)[c.said],
        iw = passed ? sw : cw,
        ih = passed ? sh : ch;
      // It turns over while it goes through.
      const turn =
        c.t >= 0 && c.t < 1 ? Math.abs(Math.cos(clamp((c.t - 0.36) / 0.28) * Math.PI)) : 1;
      const cos = Math.cos(c.r) * dpr,
        sin = Math.sin(c.r) * dpr;
      x.setTransform(
        tall ? cos : cos * turn,
        tall ? sin : sin * turn,
        tall ? -sin * turn : -sin,
        tall ? cos * turn : cos,
        c.x * dpr,
        c.y * dpr,
      );
      x.globalAlpha = 1 - c.gone;
      x.drawImage(img, -iw / 2, -ih / 2, iw + 6, ih + 6);
    };
    cards.forEach((c) => (c.t === -1 || c.t === 2) && one(c));
    // The gate
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalAlpha = 1;
    const parts = 9,
      long = tall ? w : h - 58;
    for (let i = 0; i < parts; i++) {
      const push = Math.sin(clamp(1 - Math.abs(i - (parts - 1) / 2) / 3.4) * 1.57) * kick * 12,
        a = (i / parts) * long,
        b = long / parts - 3;
      x.fillStyle = "#7c1a0a";
      if (tall) x.fillRect(a + 4, gate + 4 + push, b, 12);
      else x.fillRect(gate + 5 + push, a + 5, 14, b);
      x.fillStyle = "#f24424";
      if (tall) x.fillRect(a, gate + push, b, 12);
      else x.fillRect(gate + push, a, 14, b);
    }
    cards.forEach((c) => c.t >= 0 && c.t < 2 && one(c));
    x.globalAlpha = 1;
  }
  return {
    size(nw, nh, nd) {
      const first = w === 1;
      w = nw;
      h = nh;
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      tall = w < 760;
      gate = tall ? h * 0.44 : w * 0.42;
      cw = tall ? 172 : 196;
      ch = tall ? 44 : 50;
      sw = tall ? (w - 40 - 24) / 4 : Math.min(210, (w - gate - 62 - 56 - 54) / 4);
      sh = tall ? 30 : 40;
      paint();
      if (!first) return;
      const n = tall ? 26 : w < 1200 ? 34 : 42;
      for (let i = 0; i < n; i++) {
        const c: Card = {
          said: 0,
          x: 0,
          y: 0,
          r: 0,
          vx: 0,
          vy: 0,
          vr: 0,
          t: -1,
          from: [0, 0, 0],
          slot: 0,
          gone: 0,
        };
        born(c, true);
        cards.push(c);
        // A few lie sorted from the start, all of them when nothing may move.
        if (i < (still ? n * 0.5 : n * 0.3)) {
          put(c);
          c.t = 2;
          c.r = 0;
        }
      }
      cards.forEach((c) => {
        if (c.t === 2) [c.x, c.y] = place(SAID[c.said][0], c.slot);
      });
    },
    frame(dt) {
      clock += dt;
      kick = damp(kick, 0, 7, dt);
      const p = hand.p,
        mess = cards.filter((c) => c.t === -1);
      if (dt && (next -= dt) <= 0 && mess.length > 3) {
        const c = mess.reduce((a, b) => ((tall ? b.y > a.y : b.x > a.x) ? b : a));
        c.t = 0;
        c.from = [c.x, c.y, c.r];
        put(c);
        next = burst > 0 ? 0.13 : 0.62;
        burst--;
      }
      for (const c of cards) {
        if (c.t === -1) {
          // Two slow winds carry the mess about and towards the gate.
          const s = c.said * 1.7,
            a = Math.sin(c.y * 0.009 + clock * 0.5 + s) + Math.cos(c.x * 0.007 - clock * 0.37 + s);
          c.vx += (Math.cos(a * 2.2) * 46 + (tall ? 0 : 14) - c.vx * 0.9) * dt * 1.6;
          c.vy += (Math.sin(a * 2.2) * 46 + (tall ? 14 : 0) - c.vy * 0.9) * dt * 1.6;
          c.vr += (Math.sin(clock * 0.6 + s * 3) * 0.5 - c.vr) * dt * 1.4;
          if (p.on) {
            const dx = c.x - p.x,
              dy = c.y - p.y,
              d = Math.hypot(dx, dy);
            if (d < 130) {
              c.vx += (dx / (d + 1)) * (130 - d) * 14 * dt;
              c.vy += (dy / (d + 1)) * (130 - d) * 14 * dt;
              c.vr += (dx > 0 ? 1 : -1) * dt * 5;
            }
          }
          const right = tall ? w - 30 : gate - 74,
            low = tall ? gate - 34 : h - 34;
          if (c.x < 40) c.vx += (40 - c.x) * 9 * dt;
          if (c.x > right) c.vx -= (c.x - right) * 12 * dt;
          if (c.y < 26) c.vy += (26 - c.y) * 9 * dt;
          if (c.y > low) c.vy -= (c.y - low) * 12 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.r += c.vr * dt;
        } else if (c.t < 1) {
          const was = c.t;
          c.t = Math.min(1, c.t + dt / 1.15);
          if (was < 0.5 && c.t >= 0.5) kick = 1;
          const mid: [number, number] = tall ? [w / 2, gate + 6] : [gate + 7, (h - 58) / 2],
            [tx, ty] = place(SAID[c.said][0], c.slot);
          if (c.t < 0.5) {
            const k = smooth(c.t * 2);
            c.x = mix(c.from[0], mid[0], tall ? k : k * k);
            c.y = mix(c.from[1], mid[1], tall ? k * k : k);
            c.r = mix(c.from[2] % Math.PI, 0, k);
          } else {
            const k = 1 - (1 - (c.t - 0.5) * 2) ** 3;
            c.x = mix(mid[0], tx, k);
            c.y = mix(mid[1], ty, k) - Math.sin(k * Math.PI) * (tall ? 0 : 34);
            c.r = 0;
          }
          if (c.t === 1) c.t = 2;
        } else {
          const [tx, ty] = place(SAID[c.said][0], c.slot);
          c.x = damp(c.x, tx, 11, dt);
          c.y = damp(c.y, ty, 11, dt);
          if (c.slot >= rows()) c.gone = Math.min(1, c.gone + dt * 2.6);
          if (c.gone === 1) born(c, false);
        }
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
