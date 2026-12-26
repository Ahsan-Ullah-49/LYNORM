import { clamp, damp, isLight, mix, onTheme, pointer, rnd, smooth, type Make } from "./play";

/** What people write, what the core reads out of it, and what gets done. All of it is made up. */
const JOBS = [
  {
    text: "Table for six on Friday?",
    read: ["Booking", "Friday", "Six people"],
    done: "Table booked",
    more: "Friday, six people",
  },
  {
    text: "Where is order 1048?",
    read: ["Question", "Order 1048", "Delivery"],
    done: "Answer sent",
    more: "Order 1048 is on its way",
  },
  {
    text: "It arrived broken, can I return it?",
    read: ["Refund", "Broken", "Return"],
    done: "Waiting for your yes",
    more: "Refund, item arrived broken",
  },
  {
    text: "I need a price for 40 chairs",
    read: ["New lead", "40 chairs", "Price"],
    done: "Lead saved",
    more: "40 chairs, wants a price",
  },
  {
    text: "Can you call me at 4 pm?",
    read: ["Call", "Today", "4 pm"],
    done: "Call planned",
    more: "Today, 4 pm",
  },
];
/** One message in seconds: it is read, its words fly in, the core answers, the next one comes. */
const READ = 1,
  FLY = 0.8,
  KNOW = 1.75,
  ANSWER = 2.7,
  TURN = 4;

type Word = { text: string; x: number; w: number };

/**
 * AI automation: a message comes in, the core reads it word by word, shows what it understood and sends
 * out the finished job. The core is a ball of small wedges that ripples with every word it takes in.
 */
const make: Make = ({ canvas, box, still, tier }) => {
  const x = canvas.getContext("2d")!,
    font = getComputedStyle(document.body).fontFamily;
  let w = 1,
    h = 1,
    dpr = 1,
    tall = false,
    light = isLight(),
    cx = 0,
    cy = 0,
    r = 100,
    cardW = 300,
    cardH = 58,
    inX = 0,
    outX = 0,
    clock = 0,
    t = still ? 3.4 : -0.6,
    job = still ? 1 : 0,
    spin = 0,
    tilt = 0.32,
    turn = 0,
    fed = 0,
    words: Word[] = [];
  /** Places on the ball where a word went in, and when. */
  let hits: { x: number; y: number; z: number; at: number }[] = [];
  let ball: Float32Array = new Float32Array(0);
  const mouse = pointer(box, canvas, () => {
    if (t > READ + FLY) next();
  });
  const off = onTheme(() => {
    light = isLight();
    if (still) draw();
  });
  const next = () => {
    job++;
    t = 0;
    fed = 0;
    split();
  };
  const now = () => JOBS[job % JOBS.length];
  const size = () => (tall ? 15 : 17);
  /** Where each word of the message stands on its card. */
  const split = () => {
    x.font = `650 ${size()}px ${font}`;
    let at = 0;
    const gap = x.measureText(" ").width;
    words = now()
      .text.split(" ")
      .map((text) => {
        const width = x.measureText(text).width,
          word = { text, x: at, w: width };
        at += width + gap;
        return word;
      });
  };
  const round = (a: number, b: number, c: number, d: number, cut: number) => {
    // A plate with one corner cut at 45 degrees, like the mark.
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(a + c - cut, b);
    x.lineTo(a + c, b + cut);
    x.lineTo(a + c, b + d);
    x.lineTo(a, b + d);
    x.fill();
  };
  const wedge = (a: number, b: number, s: number) => {
    x.moveTo(a + s, b - s);
    x.lineTo(a + s, b + s);
    x.lineTo(a - s, b + s);
  };

  /** The two streams: from the message into the core, and from the core to the finished jobs. */
  const stream = (side: number, lane: number, k: number): [number, number] => {
    const spread = (lane - 2) * (tall ? 34 : 26),
      e = smooth(k);
    if (tall)
      return side
        ? [cx + mix(spread * 0.5, spread, e), mix(cy + r * 0.8, h - cardH - 20, k)]
        : [cx + mix(spread, spread * 0.5, e), mix(cardH + 16, cy - r * 0.8, k)];
    return side
      ? [mix(cx + r * 0.8, outX, k), mix(cy + spread * 0.7, cy + spread * 2.2, e)]
      : [mix(inX + cardW, cx - r * 0.8, k), mix(cy + spread * 2.2, cy + spread * 0.7, e)];
  };
  function streams() {
    const faint = light ? "rgb(59 10 22 / 0.2)" : "rgb(207 227 242 / 0.2)";
    x.strokeStyle = faint;
    x.lineWidth = 1.25;
    x.beginPath();
    for (const side of [0, 1])
      for (let l = 0; l < 5; l++)
        for (let i = 0; i <= 20; i++) {
          const [a, b] = stream(side, l, i / 20);
          if (i) x.lineTo(a, b);
          else x.moveTo(a, b);
        }
    x.stroke();
    // Small wedges run along them. They run faster while the core works.
    for (const side of [0, 1]) {
      x.fillStyle = side ? "#f24424" : light ? "#3b0a16" : "#7db0d4";
      x.beginPath();
      for (let l = 0; l < 5; l++)
        for (let i = 0; i < 4; i++) {
          const k = (rnd(l * 9 + i * 31 + side * 77) + clock * (0.16 + rnd(l + i) * 0.1)) % 1,
            [a, b] = stream(side, l, k);
          wedge(a, b, 2.6 * Math.sin(k * Math.PI) + 0.6);
        }
      x.fill();
    }
  }

  function core() {
    const cosY = Math.cos(spin),
      sinY = Math.sin(spin),
      cosX = Math.cos(tilt),
      sinX = Math.sin(tilt),
      count = ball.length / 3,
      grow = still ? 1 : 1 - (1 - clamp(clock / 1.3)) ** 4,
      live = hits.filter((i) => clock - i.at < 1.5),
      p = mouse.p;
    // Five shades: two behind, two in front and the hot ones. Each shade is one path.
    const shades = light
        ? ["rgb(59 10 22 / 0.26)", "rgb(116 24 42 / 0.6)", "#74182a", "#3b0a16", "#f24424"]
        : ["rgb(139 36 56 / 0.62)", "#8b2438", "#7db0d4", "#cfe3f2", "#f24424"],
      paths = shades.map(() => new Path2D());
    const base = r / (tall ? 25 : 32);
    for (let i = 0; i < count; i++) {
      const a = ball[i * 3],
        b = ball[i * 3 + 1],
        c = ball[i * 3 + 2];
      let out =
          Math.sin(a * 3.1 + clock * 1.1) * Math.sin(b * 2.7 - clock * 0.8) * 0.05 +
          Math.sin(c * 4.3 + clock * 1.7 + a * 2) * 0.025,
        heat = 0;
      for (const hit of live) {
        const age = clock - hit.at,
          near = Math.acos(clamp(a * hit.x + b * hit.y + c * hit.z, -1, 1)),
          ring = Math.exp(-(((near - age * 2.3) * 4.2) ** 2)) * (1 - age / 1.5);
        out += ring * 0.2;
        heat = Math.max(heat, ring);
      }
      const s = (1 + out) * r * grow,
        x1 = a * cosY + c * sinY,
        z1 = -a * sinY + c * cosY,
        y1 = b * cosX - z1 * sinX,
        z2 = b * sinX + z1 * cosX,
        deep = 3.4 / (3.4 - z2);
      let sx = cx + x1 * s * deep,
        sy = cy + y1 * s * deep;
      if (p.on) {
        const dx = sx - p.x,
          dy = sy - p.y,
          d = Math.hypot(dx, dy);
        if (d < 80 && d > 0.1) {
          sx += (dx / d) * (80 - d) * 0.34;
          sy += (dy / d) * (80 - d) * 0.34;
        }
      }
      const q = base * (0.5 + (z2 + 1) * 0.42) * (1 + heat * 0.7),
        shade = heat > 0.42 ? 4 : z2 < -0.45 ? 0 : z2 < 0.1 ? 1 : z2 < 0.62 ? 2 : 3,
        path = paths[shade];
      path.moveTo(sx + q, sy - q);
      path.lineTo(sx + q, sy + q);
      path.lineTo(sx - q, sy + q);
      path.closePath();
    }
    paths.forEach((path, i) => {
      x.fillStyle = shades[i];
      x.fill(path);
    });
  }

  const cardAt = (slot: number): [number, number] =>
    tall ? [cx - cardW / 2, 6 - slot * 9] : [inX, cy - cardH / 2 - slot * (cardH + 16)];

  function messages() {
    const face = light ? "#3b0a16" : "#e6ebec",
      ink = light ? "#e2eef7" : "#3b0a16",
      gone = clamp((t - READ - FLY * 0.7) / 0.4),
      move = smooth(clamp((t - TURN + 0.7) / 0.7));
    x.textBaseline = "middle";
    // The ones that wait, farthest first
    if (!tall)
      for (let s = 2; s >= 1; s--) {
        const [a, b] = cardAt(s - move);
        if (b < -cardH) continue;
        x.globalAlpha = s - move > 1.5 ? 0.34 : 1 - 0.36 * clamp(s - move);
        x.fillStyle = face;
        round(a, b, cardW, cardH, 14);
        x.fillStyle = ink;
        x.font = `650 ${size()}px ${font}`;
        x.fillText(JOBS[(job + s) % JOBS.length].text, a + 18, b + cardH / 2 + 1, cardW - 36);
      }
    // The one being read
    const come = tall ? smooth(clamp((t + 0.6) / 0.6)) : 1,
      [a, b] = cardAt(tall ? (1 - come) * 8 : 0),
      wide = Math.min(1, (cardW - 36) / (words.at(-1)!.x + words.at(-1)!.w));
    x.globalAlpha = (1 - gone) * come;
    x.fillStyle = face;
    round(a, b, cardW, cardH, 14);
    x.globalAlpha = come;
    x.font = `650 ${size()}px ${font}`;
    words.forEach((word, i) => {
      const seen = t > (i / words.length) * READ,
        fly = clamp((t - READ - (i / words.length) * FLY * 0.6) / FLY),
        from: [number, number] = [a + 18 + word.x * wide, b + cardH / 2],
        k = fly * fly * (3 - 2 * fly);
      if (fly >= 1) return;
      const to: [number, number] = tall ? [cx, cy - r * 0.7] : [cx - r * 0.7, cy],
        px = mix(from[0], to[0] - (word.w * wide) / 2, k),
        py = mix(from[1], to[1], k) + Math.sin(k * Math.PI) * (i % 2 ? 26 : -26) * (tall ? 0.3 : 1),
        s = mix(wide, 0.35, k * k);
      x.setTransform(dpr * s, 0, 0, dpr * s, px * dpr, py * dpr);
      if (seen) {
        x.fillStyle = "#f24424";
        x.fillRect(-4, -size() * 0.8, word.w + 8, size() * 1.6);
      }
      x.fillStyle = seen ? "#2e0610" : ink;
      x.fillText(word.text, 0, 1);
    });
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalAlpha = 1;
  }

  /** What the core understood, on lines that come out of it. */
  function knows() {
    const ink = light ? "#3b0a16" : "#e6ebec",
      end = 1 - smooth(clamp((t - TURN + 0.5) / 0.4));
    if (t < KNOW - 0.2) return;
    x.font = `700 ${tall ? 14 : 16}px ${font}`;
    now().read.forEach((text, i) => {
      const k = smooth(clamp((t - KNOW - i * 0.16) / 0.45));
      if (!k) return;
      const width = x.measureText(text).width + 20,
        high = tall ? 28 : 32;
      let ax: number, ay: number, bx: number, by: number;
      if (tall) {
        const col = (w - 40) / 3;
        bx = 20 + col * i + (col - width) / 2;
        by = cy + r * 1.28;
        ax = cx + (i - 1) * r * 0.5;
        ay = cy + r * (i === 1 ? 0.95 : 0.8);
      } else {
        const angle = [-0.95, -0.62, 0.72][i];
        ax = cx + Math.cos(angle) * r * 0.98;
        ay = cy + Math.sin(angle) * r * 0.98;
        bx = cx + r * [0.86, 1.3, 1.12][i];
        by = cy + r * [-1.2, -0.82, 0.92][i] - high / 2;
      }
      x.globalAlpha = end;
      x.strokeStyle = "#f24424";
      x.lineWidth = 2;
      const tx = tall ? bx + width / 2 : bx,
        ty = tall ? by : by + high / 2;
      x.beginPath();
      x.moveTo(ax, ay);
      x.lineTo(mix(ax, tx, k), mix(ay, ty, k));
      x.stroke();
      if (k < 0.7) return;
      x.globalAlpha = end * clamp((k - 0.7) / 0.3);
      x.fillStyle = ink;
      x.fillRect(bx, by, width, high);
      x.fillStyle = light ? "#e2eef7" : "#3b0a16";
      x.fillText(text, bx + 10, by + high / 2 + 1);
    });
    x.globalAlpha = 1;
  }

  function results() {
    const k = clamp((t - ANSWER) / 0.75),
      e = 1 - (1 - k) ** 3,
      rows = tall ? 1 : 3,
      high = tall ? 62 : 72;
    for (let s = rows; s >= 0; s--) {
      const i = job - s;
      if (i < (still ? -9 : 0)) continue;
      const slot = s + (tall ? 0 : e) - 1 + (tall ? e : 0);
      if (s === 0 && !k) continue;
      const j = JOBS[((i % JOBS.length) + JOBS.length) % JOBS.length],
        fresh = s === 0;
      let a = tall ? cx - cardW / 2 : outX,
        b = tall ? h - high - 6 : cy - high / 2 + (slot - 0) * (high + 14) - (high + 14) * 0;
      let alpha = 1;
      if (tall) alpha = fresh ? clamp(k * 3) : 1 - clamp(k * 3);
      else {
        // The newest one comes out of the core, the older ones make room below it.
        b = cy - high * 0.5 - (high + 14) + (fresh ? 0 : (s - 1 + e) * (high + 14));
        if (s === rows) alpha = 1 - e;
      }
      if (fresh) {
        if (tall) b = mix(cy + r, b, e);
        else {
          a = mix(cx + r * 0.7, a, e);
          b = mix(cy - high / 2, b, e);
        }
        alpha = clamp(k * 4);
      }
      x.globalAlpha = alpha;
      x.fillStyle = fresh ? "#f24424" : light ? "#cfe3f2" : "#4f1122";
      round(a, b, cardW, high, 16);
      x.fillStyle = fresh ? "#2e0610" : light ? "#3b0a16" : "#e2eef7";
      x.beginPath();
      wedge(a + 26, b + high / 2, 8);
      x.fill();
      x.font = `800 ${tall ? 17 : 19}px ${font}`;
      x.fillText(j.done, a + 48, b + high * 0.36, cardW - 64);
      x.font = `550 ${tall ? 14 : 15}px ${font}`;
      x.fillText(j.more, a + 48, b + high * 0.68, cardW - 64);
    }
    x.globalAlpha = 1;
  }

  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    x.textBaseline = "middle";
    streams();
    core();
    messages();
    knows();
    results();
  }
  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      tall = w < 900;
      cx = w / 2;
      if (tall) {
        cy = h * 0.45;
        r = Math.min(w * 0.29, h * 0.225);
        cardW = Math.min(w - 40, 420);
        cardH = 52;
      } else {
        const edge = Math.max(56, (w - 1600) / 2);
        r = Math.min(h * 0.37, w * 0.155);
        cx = w * 0.485;
        cy = h * 0.5;
        cardW = Math.min(330, w * 0.235);
        cardH = 58;
        inX = edge + 44;
        outX = w - edge - cardW;
      }
      const n = tall ? 640 : tier === "soft" ? 900 : 1200;
      ball = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const b = 1 - (2 * (i + 0.5)) / n,
          ring = Math.sqrt(1 - b * b),
          a = i * 2.39996;
        ball.set([Math.cos(a) * ring, b, Math.sin(a) * ring], i * 3);
      }
      split();
    },
    frame(dt) {
      clock += dt;
      if (dt) {
        t += dt;
        if (t > TURN) next();
      }
      const p = mouse.p,
        busy = t > READ && t < ANSWER;
      turn = damp(turn, busy ? 1.5 : 0.28, 3, dt);
      spin += turn * dt;
      tilt = damp(tilt, 0.32 + (p.on ? (p.y / h - 0.5) * 0.7 : 0), 3, dt);
      // Every word that arrives sends a ring over the ball.
      words.forEach((_, i) => {
        if (i < fed || t < READ + (i / words.length) * FLY * 0.6 + FLY * 0.92) return;
        fed = i + 1;
        const cosY = Math.cos(spin),
          sinY = Math.sin(spin),
          [a, b, c] = tall ? [0.2, -0.9, 0.38] : [-0.86, (rnd(clock) - 0.5) * 0.5, 0.42];
        hits = hits.filter((q) => clock - q.at < 1.5);
        hits.push({ x: a * cosY - c * sinY, y: b, z: a * sinY + c * cosY, at: clock });
      });
      draw();
    },
    end() {
      mouse.end();
      off();
    },
  };
};
export default make;
