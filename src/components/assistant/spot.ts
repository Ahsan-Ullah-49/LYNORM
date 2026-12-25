/** Finds a place on the left edge of the screen where Norm covers the least. */
export type Spot = { top: number; scale: number; wave: boolean; say: boolean; shift: number };

/** Something on the page that Norm should not cover. Hard ones can be clicked and count more. */
type Box = { l: number; t: number; r: number; b: number; hard: boolean };
/** Elements whose words must stay readable. */
const TEXT = "h1,h2,h3,p,li,dt,dd,a,button,label,summary,figcaption,blockquote,span,b,.split-line";
/** Elements people click or use. */
const HARD = "a,button,input,textarea,select,summary,[role=slider],video";

/** Everything on screen that starts within `limit` pixels of the left edge. */
function boxes(limit: number): Box[] {
  const out: Box[] = [],
    H = innerHeight,
    range = document.createRange();
  for (const el of document.querySelectorAll<HTMLElement>(
    `main :is(${HARD}), .foot :is(${HARD}), .cookies`,
  )) {
    const r = el.getBoundingClientRect();
    if (
      r.left < limit &&
      r.right > 0 &&
      r.bottom > 0 &&
      r.top < H &&
      r.width &&
      r.width < innerWidth * 0.9 &&
      r.height < H * 0.5
    )
      out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, hard: true });
  }
  for (const el of document.querySelectorAll<HTMLElement>(
    `main :is(${TEXT}), .foot :is(${TEXT})`,
  )) {
    const r = el.getBoundingClientRect();
    if (r.left >= limit || r.right <= 0 || r.bottom <= 0 || r.top >= H || !r.width) continue;
    if (el.closest(".rev-ring")) continue;
    // The real lines of text, because a paragraph's own box is as wide as its column
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.nodeValue?.trim()) continue;
      range.selectNodeContents(n);
      for (const q of range.getClientRects())
        if (q.left < limit && q.right > 0 && q.width > 1)
          out.push({ l: q.left, t: q.top, r: q.right, b: q.bottom, hard: false });
    }
  }
  // The row of reviews moves while he looks, so the place of its front card counts and not the words
  const ring = document.querySelector<HTMLElement>(".rev-ring");
  if (ring) {
    const r = ring.parentElement!.getBoundingClientRect(),
      t = r.top + ring.offsetTop,
      b = t + ring.offsetHeight;
    if (b > 0 && t < H && ring.offsetLeft < limit)
      out.push({ l: ring.offsetLeft, t, r: limit, b, hard: false });
  }
  // The logos run past, so their whole row counts
  const trail = document.querySelector(".trail")?.getBoundingClientRect();
  if (trail && trail.bottom > 0 && trail.top < H)
    out.push({ l: trail.left, t: trail.top, r: limit, b: trail.bottom, hard: true });
  // The browser window on the Web Development page grows and shrinks, so all the room it can take counts
  const room = document.querySelector(".bw-area")?.getBoundingClientRect();
  if (room && room.bottom > 0 && room.top < H)
    out.push({ l: room.left, t: room.top, r: limit, b: room.bottom, hard: false });
  const bar = document.querySelector(".head-bar");
  if (bar) {
    const r = bar.getBoundingClientRect();
    if (r.bottom > 0) out.push({ l: 0, t: 0, r: limit, b: r.bottom, hard: true });
  }
  return out;
}

/** w and h are his full size. His parts are given as shares of that box. */
export function findSpot(w: number, h: number): Spot {
  const H = innerHeight,
    all = boxes(w * 1.7);
  const cost = (x0: number, x1: number, y0: number, y1: number) =>
    all.reduce((s, b) => {
      const a = Math.min(x1, b.r) - Math.max(x0, b.l),
        c = Math.min(y1, b.b) - Math.max(y0, b.t);
      return a > 0 && c > 0 ? s + a * c * (b.hard ? 5 : 1) : s;
    }, 0);
  const home = H * 0.62;
  /** How far he steps back behind the wall, so the first letters stay readable. Never more than his face allows. */
  const step = (sw: number, top: number, sh: number) => {
    const y0 = top + sh * 0.14,
      y1 = top + sh * 0.9,
      near = Math.min(...all.filter((b) => b.t < y1 && b.b > y0).map((b) => b.l), Infinity);
    return Math.round(Math.min(sw * 0.15, Math.max(0, sw * 0.42 + 4 - near)));
  };
  let best = { top: home, scale: 1, sum: Infinity, shift: 0 };
  for (const scale of [1, 0.86, 0.74]) {
    const sw = w * scale,
      sh = h * scale;
    for (let top = 56 - sh * 0.1; top <= H - sh * 0.9; top += 14) {
      const shift = step(sw, top, sh),
        over = cost(0, sw * 0.42 - shift, top + sh * 0.14, top + sh * 0.9);
      const sum =
        over * 4 + shift * 16 + Math.abs(top + sh / 2 - home) * 0.12 * scale + (1 - scale) * 900;
      if (sum < best.sum) best = { top, scale, sum, shift };
    }
  }
  const { top, scale, shift } = best,
    sw = w * scale,
    sh = h * scale;
  return {
    top,
    scale,
    shift: shift / scale,
    wave: cost(sw * 0.42, sw * 0.62, top + sh * 0.35, top + sh * 0.75) < sw * sh * 0.03,
    say:
      cost(sw * 0.4, sw * 0.44 + 190, top - 20, top + sh * 0.34) < 60 &&
      innerWidth > sw * 0.44 + 210,
  };
}
