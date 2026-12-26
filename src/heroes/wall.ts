import { clamp, damp, mix, onTheme, pointer, smooth, type Make } from "./play";

type P2 = [number, number];
type Tile = {
  /** Which project, column and place in the column. */
  is: number;
  col: number;
  row: number;
  /** 0 lies in the wall, 1 has come out and faces the visitor. */
  out: number;
  z: number;
  /** Middle on the screen and size from 0 to 1, renewed on every frame. */
  x: number;
  y: number;
  grow: number;
};
const COLS = 4;
/** The way along a row and down a column, as the wall is seen from the side. */
const U: P2 = [0.93, -0.25],
  V: P2 = [0.3, 0.85];
/** Edges of the blocks: below and at the side, for every other column. */
const EDGES = [
  ["#f24424", "#a92a11"],
  ["#cfe3f2", "#7db0d4"],
];

/**
 * Work: the projects are thick blocks in a slanted wall. Its columns pass each other and waves run through
 * it. The block under the mouse, or the one a finger taps, comes out and turns to the visitor with its
 * name. The names are links in the page ([data-src]), the scene only moves them.
 */
const make: Make = ({ canvas, box, still }) => {
  const x = canvas.getContext("2d")!,
    // A phone shows fewer blocks, so it loads fewer pictures.
    tags = [...box.querySelectorAll<HTMLElement>("[data-src]")].slice(
      0,
      window.innerWidth < 900 ? 14 : undefined,
    ),
    n = tags.length,
    rows = Math.ceil(n / 2),
    pics: (HTMLCanvasElement | null)[] = tags.map(() => null),
    tiles: Tile[] = [];
  for (let col = 0; col < COLS; col++)
    for (let row = 0; row < rows; row++)
      tiles.push({
        is: (col * rows + (col >> 1) * 3 + row) % n,
        col,
        row,
        out: 0,
        z: 0,
        x: 0,
        y: 0,
        grow: 0,
      });
  const slide = Array.from({ length: COLS }, (_, c) => c * 0.37);
  let w = 1,
    h = 1,
    dpr = 1,
    cw = 100,
    ch = 62,
    midX = 0,
    midY = 0,
    big = 1.5,
    clock = 0,
    come = still ? 9 : 0,
    pace = 1,
    lastY = window.scrollY,
    picked: Tile | null = null,
    rest = 0,
    ended = false;

  const images = tags.map((t, i) => {
    const im = new Image();
    im.decoding = "async";
    im.src = t.dataset.src!;
    im.onload = () => {
      print(i);
      if (still && !ended) draw(0);
    };
    return im;
  });
  /** Keeps a picture at the size it is shown in, so drawing stays light. */
  function print(i: number) {
    const im = images[i];
    if (!im.naturalWidth || cw < 2) return;
    const c = document.createElement("canvas");
    c.width = Math.min(im.naturalWidth, Math.round(cw * big * dpr));
    c.height = Math.round(c.width * 0.625);
    const p = c.getContext("2d")!;
    p.imageSmoothingQuality = "high";
    p.drawImage(im, 0, 0, c.width, c.height);
    pics[i] = c;
  }

  /** Name tag of the block that is out. */
  const tell = (t: Tile | null) =>
    tags.forEach((a, i) => {
      if (t && t.is === i) a.dataset.on = "true";
      else delete a.dataset.on;
    });
  const pick = (t: Tile | null, stay: number) => {
    if (t !== picked) {
      picked = t;
      tell(t);
    }
    rest = stay;
  };

  /** The four corners of the face of a block, from the upper left one. */
  const face = (t: Tile) => {
    const k = smooth(t.out),
      s = mix(1, big, k) * t.grow,
      a: P2 = [mix(U[0], 1, k) * cw * s, mix(U[1], 0, k) * cw * s],
      b: P2 = [mix(V[0], 0, k) * ch * s, mix(V[1], 1, k) * ch * s],
      // A block that is out never leaves the picture or covers the words beside the wall.
      half = (cw * big) / 2,
      from = w < 900 ? 16 : w * 0.36,
      cx = mix(t.x, clamp(t.x, half + from, Math.max(w - half - 24, half + from)), k),
      cy = mix(
        t.y - t.z,
        clamp(t.y - ch * 0.2, (ch * big) / 2 + 12, h - (ch * big) / 2 - (w < 900 ? 96 : 118)),
        k,
      );
    return { a, b, o: [cx - (a[0] + b[0]) / 2, cy - (a[1] + b[1]) / 2] as P2 };
  };
  /** `more` reaches below the face, `slack` a little past every edge. Both are parts of its size. */
  const inside = (t: Tile, px: number, py: number, more = 0, slack = 0) => {
    const { a, b, o } = face(t),
      d = a[0] * b[1] - a[1] * b[0];
    if (!d) return false;
    const u = ((px - o[0]) * b[1] - (py - o[1]) * b[0]) / d,
      v = ((py - o[1]) * a[0] - (px - o[0]) * a[1]) / d;
    return u >= -slack && u <= 1 + slack && v >= -slack && v <= 1 + more + slack;
  };
  /** The block under a point. The one that is out lies above the others and keeps its own place too. */
  const under = (px: number, py: number, slack = 0) => {
    if (picked && (inside(picked, px, py, 0.34) || inside({ ...picked, out: 0 }, px, py)))
      return picked;
    let best: Tile | null = null;
    for (const t of tiles)
      if (t.grow > 0.6 && inside(t, px, py, 0, slack) && (!best || t.y > best.y)) best = t;
    return best;
  };
  const open = (t: Tile) => tags[t.is].click();

  const mouse = pointer(box, canvas, (px, py, touch) => {
    // A finger that lands in the gap between two blocks means one of them.
    const t = under(px, py) || (touch ? under(px, py, 0.12) : null);
    // A tap brings a block out and a second one opens it. A tap beside the wall puts it back.
    if (!t) pick(null, 0);
    else if (!touch || still || t === picked) open(t);
    else pick(t, 9);
  });
  const off = onTheme(() => still && draw(0));

  /** Puts every block at its place in the wall. */
  function place(dt: number) {
    const stepX = cw * 1.07,
      stepY = ch + cw * 0.07,
      long = rows * stepY,
      p = mouse.p;
    for (const t of tiles) {
      const gx = (t.col - (COLS - 1) / 2) * stepX,
        gy =
          (((((t.row + slide[t.col] * (t.col % 2 ? -1 : 1)) * stepY) % long) + long) % long) -
          long / 2;
      t.x = midX + U[0] * gx + V[0] * gy;
      t.y = midY + U[1] * gx + V[1] * gy;
      const wave =
          Math.sin(clock * 1.1 + gx * 0.011 - gy * 0.007) * 0.055 +
          Math.sin(clock * 0.7 - gx * 0.006 + gy * 0.012) * 0.045,
        far = p.on ? Math.hypot(p.x - t.x, (p.y - t.y) * 1.2) / cw : 9,
        z = (wave + 0.14 * Math.exp(-far * far * 1.1)) * cw;
      t.z = dt ? damp(t.z, z, 7, dt) : z;
      // Blocks grow out of the ground below the menu, and one after another when the page opens.
      const start = clamp((come - 0.1 - (t.col * 0.13 + (t.y / h) * 0.45)) / 0.75),
        top = clamp((t.y - t.z + ch * 0.12) / (ch * 0.62));
      t.grow = smooth(top) * (1 - (1 - start) ** 3);
    }
  }

  function draw(dt: number) {
    place(dt);
    const list = tiles
      .filter((t) => t.grow > 0.01 && t.y < h + ch * 1.4 && t.x > -cw && t.x < w + cw)
      .sort((a, b) => (a.out > 0.01 || b.out > 0.01 ? a.out - b.out : 0) || a.y - b.y);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    const quad = (o: P2, a: P2, b: P2, color: string) => {
      x.fillStyle = color;
      x.beginPath();
      x.moveTo(o[0], o[1]);
      x.lineTo(o[0] + a[0], o[1] + a[1]);
      x.lineTo(o[0] + a[0] + b[0], o[1] + a[1] + b[1]);
      x.lineTo(o[0] + b[0], o[1] + b[1]);
      x.fill();
    };
    const most = Math.max(0, ...list.map((t) => smooth(t.out)));
    let veiled = false;
    for (const t of list) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { a, b, o } = face(t),
        k = smooth(t.out),
        deep: P2 = [0, (cw * 0.1 + t.z * 0.5) * t.grow * mix(1, 0.62, k)],
        [low, side] = EDGES[t.col % 2];
      if (t.out > 0.01 && !veiled) {
        // The wall steps back while one block is out.
        veiled = true;
        x.globalCompositeOperation = "source-atop";
        x.fillStyle = `rgb(28 3 8 / ${(0.4 * most).toFixed(3)})`;
        x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = "source-over";
      }
      quad(o, b, deep, side);
      quad([o[0] + b[0], o[1] + b[1]], a, deep, low);
      const pic = pics[t.is];
      if (!pic) quad(o, a, b, "#74182a");
      else {
        x.setTransform(
          (a[0] / pic.width) * dpr,
          (a[1] / pic.width) * dpr,
          (b[0] / pic.height) * dpr,
          (b[1] / pic.height) * dpr,
          o[0] * dpr,
          o[1] * dpr,
        );
        x.drawImage(pic, 0, 0);
        // Low blocks lie in the shade.
        const dark = clamp(0.2 - (t.z / cw) * 1.3, 0, 0.4) * (1 - k);
        if (dark > 0.02) {
          x.fillStyle = `rgb(28 3 8 / ${dark.toFixed(3)})`;
          x.fillRect(0, 0, pic.width, pic.height);
        }
      }
      if (t === picked) {
        const tag = tags[t.is];
        tag.style.transform = `translate(${(o[0] + b[0] + 14).toFixed(1)}px, ${(o[1] + b[1] + deep[1] - 22).toFixed(1)}px)`;
      }
    }
  }

  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      dpr = Math.min(nd, 1.75);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const small = w < 900;
      cw = small ? clamp(w * 0.44, 140, 330) : clamp(Math.min(w * 0.2, h * 0.5), 180, 460);
      ch = cw * 0.625;
      big = small ? Math.min(1.75, (w - 48) / cw) : 1.6;
      midX = small ? w * 0.52 : Math.max(w * 0.765, w - cw * 1.7);
      midY = h * 0.52;
      images.forEach((_, i) => print(i));
    },
    frame(dt, c) {
      clock = c;
      if (dt) {
        come += dt;
        const sy = window.scrollY,
          by = Math.abs(sy - lastY) / h;
        lastY = sy;
        pace = damp(pace + by * 9, picked ? 0.1 : 1, 2.6, dt);
        for (let i = 0; i < COLS; i++) slide[i] += dt * pace * (0.16 + (i % 3) * 0.035);
        rest -= dt;
        const p = mouse.p,
          t = p.on && come > 1 ? under(p.x, p.y) : null;
        if (t) box.dataset.hit = "true";
        else delete box.dataset.hit;
        // A block comes out when the mouse rests on it, not when it only passes by.
        if (p.mouse && t && t !== picked && performance.now() / 1000 - p.at > 0.07) pick(t, 0.14);
        else if (p.mouse && t && t === picked) rest = Math.max(rest, 0.14);
        if (picked && rest < 0) pick(null, 0);
        for (const q of tiles) {
          q.out = damp(q.out, q === picked ? 1 : 0, q === picked ? 7 : 7.5, dt);
          if (q.out < 0.004 && q !== picked) q.out = 0;
        }
      }
      draw(dt);
    },
    end() {
      ended = true;
      mouse.end();
      off();
      tell(null);
      delete box.dataset.hit;
    },
  };
};
export default make;
