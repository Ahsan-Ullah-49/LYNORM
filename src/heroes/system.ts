import { clamp, damp, isLight, onTheme, pointer, smooth, type Make } from "./play";

type Name = "shop" | "core" | "pay" | "phone" | "stock" | "bill" | "report";
/** A part stands on the board at x, y with the size w by d. Its face is painted 100 points to one unit. */
type Part = {
  name: Name;
  title: string;
  x: number;
  y: number;
  w: number;
  d: number;
  face: string;
  ink: string;
  sides: [string, string];
};

const INK = "#3b0a16",
  SIGNAL = "#f24424",
  CHALK = "#cfe3f2",
  LINE = "#7db0d4";
/** Far parts first, so the near ones are drawn over them. */
const PARTS: Part[] = [
  {
    name: "shop",
    title: "Website",
    x: -1.9,
    y: -4.2,
    w: 2.6,
    d: 2.5,
    face: CHALK,
    ink: INK,
    sides: ["#8fb0c8", "#6d92ae"],
  },
  {
    name: "phone",
    title: "Packing",
    x: -4.4,
    y: -0.85,
    w: 2.6,
    d: 1.7,
    face: "#e6ebec",
    ink: INK,
    sides: ["#adb9bf", "#8a989f"],
  },
  {
    name: "pay",
    title: "Payment",
    x: 1.4,
    y: -3.9,
    w: 2.1,
    d: 1.7,
    face: SIGNAL,
    ink: "#2e0610",
    sides: ["#b32f15", "#8d220d"],
  },
  {
    name: "core",
    title: "Your system",
    x: -1,
    y: -1,
    w: 2,
    d: 2,
    face: SIGNAL,
    ink: "#2e0610",
    sides: ["#b32f15", "#8d220d"],
  },
  {
    name: "bill",
    title: "Invoice",
    x: -0.95,
    y: 2.1,
    w: 1.9,
    d: 2.5,
    face: "#f7f9f9",
    ink: INK,
    sides: ["#b9c4c9", "#93a0a6"],
  },
  {
    name: "stock",
    title: "Stock",
    x: 2.1,
    y: -1.15,
    w: 2.6,
    d: 2.3,
    face: "#8b2438",
    ink: "#e2eef7",
    sides: ["#5f1426", "#4a0d1c"],
  },
  {
    name: "report",
    title: "Report",
    x: 2.2,
    y: 2.2,
    w: 2.7,
    d: 2.4,
    face: LINE,
    ink: INK,
    sides: ["#4f82a8", "#3d6a8c"],
  },
];
/** The wires on the board, and when an order runs through each one, in seconds. */
const WIRES: { at: number; path: [number, number][] }[] = [
  {
    at: 0.5,
    path: [
      [0.7, -3.1],
      [1.4, -3.1],
    ],
  },
  {
    at: 0.7,
    path: [
      [0, -1.7],
      [0, -1],
    ],
  },
  {
    at: 1.7,
    path: [
      [-1, 0],
      [-1.8, 0],
    ],
  },
  {
    at: 1.8,
    path: [
      [1, 0],
      [2.1, 0],
    ],
  },
  {
    at: 1.9,
    path: [
      [0, 1],
      [0, 2.1],
    ],
  },
  {
    at: 3.2,
    path: [
      [3.4, 1.15],
      [3.4, 2.2],
    ],
  },
  {
    at: 3.4,
    path: [
      [0.95, 3.4],
      [2.2, 3.4],
    ],
  },
  {
    at: 0.9,
    path: [
      [3.5, -3.1],
      [5.1, -3.1],
      [5.5, -2.7],
      [5.5, 2.8],
      [5, 3.4],
      [4.9, 3.4],
    ],
  },
  {
    at: 2.9,
    path: [
      [-3.1, 0.85],
      [-3.1, 2.4],
      [-2.1, 3.4],
      [-0.95, 3.4],
    ],
  },
];
/** The moment an order reaches each part. */
const REACH: Record<Name, number> = {
  shop: 0,
  pay: 1.2,
  core: 1.3,
  phone: 2.4,
  stock: 2.5,
  bill: 2.6,
  report: 4.1,
};
const TURN = 6.2;
/** Example orders for the drawing. No real customer. */
const ORDERS = [
  { no: 1048, what: "Oak board", n: 6, sum: "312.00" },
  { no: 1049, what: "Wood glue", n: 4, sum: "58.00" },
  { no: 1050, what: "Linen, natural", n: 9, sum: "207.00" },
  { no: 1051, what: "Matt varnish", n: 5, sum: "94.50" },
];
const CX = 0.866,
  CY = 0.5;

/**
 * Software: a whole system on one board. An order starts on the website and runs through the wires,
 * and every part it reaches rises and does its share. A press sends the next order.
 */
const make: Make = ({ canvas, box, still }) => {
  const x = canvas.getContext("2d")!,
    font = getComputedStyle(document.body).fontFamily;
  let w = 1,
    h = 1,
    dpr = 1,
    u = 60,
    ox = 0,
    oy = 0,
    light = isLight(),
    /** Seconds in the current order, and how many orders came before it. */
    t = still ? 5 : -1.1,
    count = 0,
    born = still ? 9 : 0,
    sx = 0,
    sy = 0;
  const lift: Record<string, number> = {},
    stock = [0.82, 0.55, 0.9, 0.7],
    bars = [0.34, 0.5, 0.42, 0.66, 0.58, 0.8];
  const off = onTheme(() => {
    light = isLight();
    if (still) draw();
  });
  const send = () => {
    if (t > 1.2) next();
  };
  const next = () => {
    count++;
    t = 0;
  };
  const mouse = pointer(box, canvas, send);
  /** A point of the board on the screen. */
  const at = (a: number, b: number, z = 0): [number, number] => [
    ox + (a - b) * CX * u,
    oy + (a + b) * CY * u - z * u,
  ];
  const poly = (color: string, pts: [number, number][]) => {
    x.fillStyle = color;
    x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.fill();
  };
  const brick = (
    a: number,
    b: number,
    z: number,
    bw: number,
    bd: number,
    bh: number,
    top: string,
    left: string,
    right: string,
  ) => {
    const z1 = z + bh;
    poly(left, [
      at(a, b + bd, z1),
      at(a + bw, b + bd, z1),
      at(a + bw, b + bd, z),
      at(a, b + bd, z),
    ]);
    poly(right, [
      at(a + bw, b, z1),
      at(a + bw, b + bd, z1),
      at(a + bw, b + bd, z),
      at(a + bw, b, z),
    ]);
    poly(top, [at(a, b, z1), at(a + bw, b, z1), at(a + bw, b + bd, z1), at(a, b + bd, z1)]);
  };
  /** Lays the drawing on the board at a, b, z. After it, 100 points are one unit. */
  const lay = (a: number, b: number, z: number) => {
    const [px, py] = at(a, b, z),
      k = (u / 100) * dpr;
    x.setTransform(CX * k, CY * k, -CX * k, CY * k, px * dpr, py * dpr);
  };
  const flat = () => x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const say = (text: string, a: number, b: number, size: number, weight = 700) => {
    x.font = `${weight} ${size}px ${font}`;
    x.fillText(text, a, b);
  };
  const right = (text: string, a: number, b: number, size: number, weight = 700) => {
    x.textAlign = "right";
    say(text, a, b, size, weight);
    x.textAlign = "left";
  };
  /** 0 before the order reaches the part, 1 a moment later. */
  const done = (n: Name, after = 0) => smooth(clamp((t - REACH[n] - after) / 0.6));

  const faces: Record<Name, (p: Part) => void> = {
    shop(p) {
      const o = ORDERS[count % ORDERS.length];
      x.fillStyle = INK;
      x.fillRect(0, 0, 260, 34);
      x.fillStyle = CHALK;
      say(p.title, 14, 24, 19);
      x.fillStyle = "#74182a";
      x.fillRect(14, 48, 104, 104);
      x.fillStyle = SIGNAL;
      x.beginPath();
      x.moveTo(118, 48);
      x.lineTo(118, 152);
      x.lineTo(14, 152);
      x.fill();
      x.fillStyle = INK;
      say(o.what.split(",")[0], 132, 72, 21, 800);
      x.fillStyle = "rgb(59 10 22 / 0.3)";
      x.fillRect(132, 88, 106, 7);
      x.fillRect(132, 103, 80, 7);
      x.fillStyle = t < 0.5 ? SIGNAL : INK;
      x.fillRect(14, 172, 232, 54);
      x.fillStyle = t < 0.5 ? "#2e0610" : CHALK;
      say(t < 0.5 ? "Order now" : "Ordered", 32, 207, 25, 800);
    },
    pay(p) {
      x.fillStyle = "#2e0610";
      x.fillRect(0, 26, 210, 30);
      say(p.title, 16, 92, 23, 800);
      const o = ORDERS[count % ORDERS.length];
      say(done("pay") > 0.5 ? o.sum : "Waiting", 16, 142, 32, 850);
    },
    core() {
      // The mark of LYNORM: a square with a true corner.
      x.fillStyle = "#2e0610";
      x.fillRect(34, 34, 28, 132);
      x.fillRect(34, 138, 132, 28);
      x.beginPath();
      x.moveTo(166, 34);
      x.lineTo(166, 122);
      x.lineTo(78, 122);
      x.fill();
    },
    phone(p) {
      const o = ORDERS[count % ORDERS.length],
        on = done("phone") > 0.5;
      x.fillStyle = INK;
      say(p.title, 18, 36, 21);
      say(`${o.no}`, 16, 92, 52, 850);
      say(`${o.n} x ${o.what.split(",")[0]}`, 18, 124, 18, 600);
      x.fillStyle = on ? "#3b0a16" : SIGNAL;
      x.fillRect(166, 24, 76, 122);
      x.fillStyle = on ? CHALK : "#2e0610";
      say(on ? "Done" : "Pack", 178, 92, 23, 800);
    },
    stock(p) {
      x.fillStyle = p.ink;
      say(p.title, 24, 212, 25, 800);
    },
    bill(p) {
      const o = ORDERS[count % ORDERS.length],
        k = done("bill");
      x.fillStyle = p.ink;
      say(p.title, 18, 40, 25, 850);
      say(`${o.no}`, 18, 66, 19, 600);
      x.fillStyle = "rgb(59 10 22 / 0.32)";
      [150, 118, 136, 92].forEach((l, i) => {
        x.fillRect(18, 90 + i * 22, l * clamp(k * 4 - i), 8);
      });
      x.fillStyle = INK;
      x.fillRect(18, 186, 154 * k, 3);
      if (k > 0.8) right(o.sum, 172, 220, 26, 850);
    },
    report(p) {
      x.fillStyle = p.ink;
      say(p.title, 22, 214, 27, 800);
    },
  };

  function part(p: Part, i: number) {
    const arrive = 1 - (1 - clamp((born - 0.12 - i * 0.09) / 0.9)) ** 4;
    if (arrive <= 0) return;
    const drop = (1 - arrive) * 3.4,
      up = lift[p.name] || 0,
      tall = p.name === "core" ? 0.62 : 0.26,
      z = drop + 0.16 + up * 0.5;
    x.globalAlpha = Math.min(1, arrive * 1.6);
    // The shade on the board, the foot, then the part itself.
    const s = 0.1 + up * 0.22;
    poly(light ? "rgb(59 10 22 / 0.16)" : "rgb(20 2 6 / 0.5)", [
      at(p.x - s, p.y + s),
      at(p.x + p.w - s, p.y + s),
      at(p.x + p.w - s, p.y + p.d + s),
      at(p.x - s, p.y + p.d + s),
    ]);
    brick(p.x, p.y, drop, p.w, p.d, 0.1, "#240409", "#1c0308", "#140206");
    brick(p.x, p.y, z, p.w, p.d, tall, p.face, ...p.sides);
    lay(p.x, p.y, z + tall);
    faces[p.name](p);
    flat();
    const top = z + tall;
    if (p.name === "stock")
      stock.forEach((v, k) => {
        const a = p.x + 0.24 + k * 0.56,
          b = p.y + 0.24,
          hot = k === count % ORDERS.length && t > REACH.stock && t < REACH.stock + 1.6;
        brick(a, b, top, 0.42, 1.42, 0.04, "#5f1426", "#4a0d1c", "#3b0a16");
        brick(
          a,
          b,
          top + 0.04,
          0.42,
          1.42,
          v * 0.9 * arrive,
          hot ? SIGNAL : CHALK,
          hot ? "#b32f15" : "#8fb0c8",
          hot ? "#8d220d" : "#6d92ae",
        );
      });
    if (p.name === "report")
      bars.forEach((v, k) => {
        const last = k === bars.length - 1;
        brick(
          p.x + 0.2 + k * 0.4,
          p.y + 0.5,
          top,
          0.28,
          0.9,
          v * 1.4 * arrive,
          last ? SIGNAL : "#74182a",
          last ? "#b32f15" : "#5f1426",
          last ? "#8d220d" : "#3b0a16",
        );
      });
    x.globalAlpha = 1;
  }

  /** The place on a path after the share k of its length. */
  const along = (path: [number, number][], k: number): [number, number] => {
    const long = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let rest = clamp(k) * long.reduce((a, b) => a + b, 0);
    for (let i = 0; i < long.length; i++) {
      if (rest <= long[i]) {
        const s = long[i] ? rest / long[i] : 0;
        return [
          path[i][0] + (path[i + 1][0] - path[i][0]) * s,
          path[i][1] + (path[i + 1][1] - path[i][1]) * s,
        ];
      }
      rest -= long[i];
    }
    return path[path.length - 1];
  };
  function wires() {
    const seen = clamp((born - 0.9) / 0.8);
    x.lineJoin = "round";
    for (const { path, at: from } of WIRES) {
      for (const side of [-0.09, 0, 0.09]) {
        x.strokeStyle = light ? "rgb(59 10 22 / 0.3)" : "rgb(207 227 242 / 0.3)";
        x.lineWidth = side ? 1 : 2.5;
        x.beginPath();
        for (let i = 0; i <= 24 * seen; i++) {
          const [a, b] = along(path, i / 24),
            [px, py] = at(a + side, b + side * (path.length > 2 ? 1 : -1));
          if (i) x.lineTo(px, py);
          else x.moveTo(px, py);
        }
        x.stroke();
      }
      const k = (t - from) / (path.length > 2 ? 2.6 : 0.8);
      if (k <= 0 || k >= 1.25) continue;
      x.strokeStyle = SIGNAL;
      x.lineWidth = Math.max(4, u * 0.1);
      x.beginPath();
      for (let i = 0; i <= 8; i++) {
        const [px, py] = at(...along(path, smooth(clamp(k)) - (0.3 * i) / 8));
        if (i) x.lineTo(px, py);
        else x.moveTo(px, py);
      }
      x.stroke();
    }
  }
  function draw() {
    flat();
    x.clearRect(0, 0, w, h);
    x.textBaseline = "alphabetic";
    x.textAlign = "left";
    wires();
    PARTS.forEach(part);
  }
  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const small = w < 900;
      u = small ? Math.min(w / 10.2, h / 6.9) : Math.min(w * 0.05, h * 0.106);
      ox = w * (small ? 0.47 : w > 1700 ? 0.71 : 0.695);
      oy = small ? h * 0.47 : h * 0.555;
    },
    frame(dt) {
      if (dt) {
        born += dt;
        t += dt;
        if (t > TURN) next();
      }
      const p = mouse.p;
      sx = damp(sx, p.on ? (p.x / w - 0.5) * 2 : 0, 3, dt);
      sy = damp(sy, p.on ? (p.y / h - 0.5) * 2 : 0, 3, dt);
      // The board follows the mouse a little.
      const small = w < 900,
        bx = w * (small ? 0.47 : w > 1700 ? 0.71 : 0.695) - sx * 14,
        by = (small ? h * 0.47 : h * 0.555) - sy * 9;
      ox = bx;
      oy = by;
      // The part under the pointer
      const a = (p.x - ox) / (CX * u),
        b = (p.y - oy) / (CY * u),
        ma = (a + b) / 2,
        mb = (b - a) / 2;
      for (const q of PARTS) {
        const busy = t > REACH[q.name] && t < REACH[q.name] + 1.25,
          over = p.on && ma > q.x && ma < q.x + q.w && mb > q.y && mb < q.y + q.d;
        lift[q.name] = damp(lift[q.name] || 0, busy ? 1 : over ? 0.55 : 0, busy ? 7 : 4, dt || 9);
      }
      const now = count % ORDERS.length;
      stock.forEach((v, i) => {
        const full = [0.82, 0.55, 0.9, 0.7][i];
        stock[i] = damp(v, i === now && t > REACH.stock ? full * 0.45 : full, 4, dt);
      });
      const grown = 0.5 + (count % 4) * 0.12 + done("report") * 0.12;
      bars[bars.length - 1] = damp(bars[bars.length - 1], grown, 5, dt || 9);
      draw();
    },
    end() {
      mouse.end();
      off();
    },
  };
};
export default make;
