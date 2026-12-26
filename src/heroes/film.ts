import { clamp, damp, mix, onTheme, pointer, type Make } from "./play";

/** One frame of the film: a moving picture (clip and the part of it that shows) or a card with a word. */
type Cell =
  { clip: 0 | 1; x: number; y: number; zoom: number } | { word: string; face: string; ink: string };
const CELLS: Cell[] = [
  { clip: 0, x: 0.5, y: 0.5, zoom: 1 },
  { word: "Cut", face: "#f24424", ink: "#2e0610" },
  { clip: 1, x: 0.48, y: 0.5, zoom: 1.05 },
  { word: "Color", face: "#cfe3f2", ink: "#3b0a16" },
  { clip: 0, x: 0.63, y: 0.42, zoom: 2.3 },
  { word: "Sound", face: "#74182a", ink: "#e2eef7" },
  { clip: 1, x: 0.46, y: 0.46, zoom: 1.75 },
  { word: "Captions", face: "#e6ebec", ink: "#3b0a16" },
  { clip: 0, x: 0.63, y: 0.85, zoom: 1.8 },
];
const CLIPS = ["tide", "cup"];
/** Every frame of the film is painted flat first, 336 by 240 units each. */
const CW = 336,
  CH = 240,
  RIM = 30,
  LONG = CELLS.length * CW;
type P2 = [number, number];
type P3 = [number, number, number];

/** The way of the film: it runs from the second point to the last but one. Half the height of the page is 1, `a` is half its width, a high z is close by. */
const wide = (a: number): P3[] => [
  [-a - 2, 0.96, -0.9],
  [-a - 0.7, 0.94, -0.75],
  [-a * 0.5, 0.88, -0.4],
  [0.12, 0.75, 0.12],
  [a * 0.6, 0.58, 0.38],
  [a * 0.9, 0.34, -0.25],
  [a * 0.62, 0.14, -0.95],
  [a * 0.26, -0.02, -0.7],
  [a * 0.17, -0.16, 0],
  [a * 0.45, -0.27, 0.42],
  [a * 0.85, -0.42, 0.2],
  [a + 0.7, -0.66, -0.3],
  [a + 1.8, -0.9, -0.6],
];
const tall = (a: number): P3[] => [
  [-a - 2, 0.78, 0],
  [-a - 0.6, 0.72, 0.1],
  [-a * 0.4, 0.67, 0.36],
  [a * 0.5, 0.5, 0.38],
  [a * 0.92, 0.28, -0.3],
  [a * 0.1, 0.1, -0.95],
  [-a * 0.8, -0.08, -0.4],
  [-a * 0.7, -0.26, 0.22],
  [a * 0.1, -0.4, 0.42],
  [a * 0.8, -0.56, 0.1],
  [a + 0.6, -0.74, -0.3],
  [a + 1.6, -0.94, -0.6],
];
const curve = (p: P3[], t: number): P3 => {
  const n = p.length - 3,
    i = Math.min(n - 1, Math.floor(t * n)),
    k = t * n - i,
    q = p.slice(i, i + 4);
  return [0, 1, 2].map((z) => {
    const [a, b, c, d] = q.map((v) => v[z]);
    return (
      0.5 *
      (2 * b +
        (c - a) * k +
        (2 * a - 5 * b + 4 * c - d) * k * k +
        (3 * b - a - 3 * c + d) * k * k * k)
    );
  }) as P3;
};

/**
 * Video editing: one long film runs through the page in a loop. Its frames play real clips, and between
 * them stand the steps of the work. Scrolling speeds it up, and it can be pulled by hand.
 */
const make: Make = ({ canvas, box, still, tier }) => {
  // Without a graphics card the processor draws, and this asks for its quickest way.
  const slow = tier === "soft",
    quick: CanvasRenderingContext2DSettings = { willReadFrequently: slow },
    x = canvas.getContext("2d", quick)!,
    font = getComputedStyle(document.body).fontFamily,
    sheet = () =>
      document.createElement("canvas").getContext("2d", quick) as CanvasRenderingContext2D,
    fronts = CELLS.map(sheet),
    /** The back in ten steps from light to dark, so its shade costs nothing while it moves. */
    backs = Array.from({ length: 10 }, sheet),
    /** The newest picture of each clip. */
    shots = CLIPS.map(sheet);
  let w = 1,
    h = 1,
    dpr = 1,
    /** How many points of the painted film make one of its units. More of them keep the frames sharp. */
    fine = 2,
    tick = 0,
    run = 0,
    speed = 0.3,
    seen = still ? 1 : 0,
    clock = 0,
    lastY = window.scrollY,
    tx = 0,
    ty = 0,
    half = 0.2,
    grip: number | null = null;
  /** Points on the way with equal steps between them, and the length of one step. */
  let way: P3[] = [],
    step = 0.01;
  const mouse = pointer(box, canvas);
  const off = onTheme(() => still && draw());

  const posters = CLIPS.map((c) => {
    const i = new Image();
    i.src = `/video/${c}.webp`;
    i.onload = () => {
      strip();
      if (still) draw();
    };
    return i;
  });
  const videos = still
    ? []
    : CLIPS.map((c) => {
        const v = document.createElement("video");
        v.muted = v.loop = v.playsInline = true;
        v.src = `/video/${c}.mp4`;
        v.play().catch(() => {});
        return v;
      });

  const holes = (c: CanvasRenderingContext2D, color: string) => {
    c.fillStyle = color;
    for (let i = 0; i < CW / 28; i++) {
      c.fillRect(i * 28 + 8, 9, 13, 13);
      c.fillRect(i * 28 + 8, CH - 22, 13, 13);
    }
  };
  /** The back of the film: plain color with the wedge of the mark on it. */
  function reverse() {
    backs.forEach((back, k) => {
      back.fillStyle = "#f24424";
      back.fillRect(0, 0, CW, CH);
      back.fillStyle = "#d13416";
      for (let i = 0; i < CW / 168; i++) {
        back.beginPath();
        back.moveTo(i * 168 + 134, 66);
        back.lineTo(i * 168 + 134, 174);
        back.lineTo(i * 168 + 26, 174);
        back.fill();
      }
      holes(back, "#2e0610");
      back.fillStyle = `rgb(28 3 8 / ${0.14 + k * 0.05})`;
      back.fillRect(0, 0, CW, CH);
    });
  }
  /** Takes the picture a clip shows now. Copying a video is slow, so it happens once for all its frames. */
  function shoot(k: number) {
    const v = videos[k];
    if (!v || v.readyState < 2) return;
    const c = shots[k].canvas;
    if (c.width !== v.videoWidth) {
      c.width = v.videoWidth;
      c.height = v.videoHeight;
    }
    shots[k].drawImage(v, 0, 0);
    shots[k].canvas.dataset.on = "true";
  }

  /** Paints one frame of the film. */
  function cell(i: number) {
    const c = CELLS[i],
      f = fronts[i],
      left = 6,
      top = RIM + 2,
      cw = CW - 12,
      ch = CH - top * 2;
    if ("clip" in c) {
      const shot = shots[c.clip].canvas,
        ready = Boolean(shot.dataset.on),
        src = ready ? shot : posters[c.clip],
        sw = ready ? shot.width : posters[c.clip].naturalWidth,
        sh = ready ? shot.height : posters[c.clip].naturalHeight;
      if (!sw) return;
      const pw = Math.min(sw, (sh * cw) / ch) / c.zoom,
        ph = (pw * ch) / cw;
      f.drawImage(
        src,
        clamp(c.x * sw - pw / 2, 0, sw - pw),
        clamp(c.y * sh - ph / 2, 0, sh - ph),
        pw,
        ph,
        left,
        top,
        cw,
        ch,
      );
      return;
    }
    f.fillStyle = c.face;
    f.fillRect(left, top, cw, ch);
    f.fillStyle = c.ink;
    f.textBaseline = "alphabetic";
    f.font = `860 ${c.word.length > 6 ? 58 : 82}px ${font}`;
    f.fillText(c.word, left + 20, top + ch - 26, cw - 40);
    if (c.word === "Sound")
      for (let k = 0; k < 24; k++) {
        const tallness =
          10 + 46 * Math.abs(Math.sin(k * 0.9 + clock * 5) * Math.cos(k * 0.37 - clock * 3));
        f.fillRect(left + 22 + k * 11.8, top + 48 - tallness / 2, 6, tallness);
      }
    else if (c.word === "Cut") {
      // Two halves of a clip move apart and close again.
      const gap = 8 + 12 * (0.5 + 0.5 * Math.sin(clock * 3));
      f.fillRect(left + 22, top + 26, 110 - gap, 34);
      f.fillRect(left + 150 + gap, top + 26, 110, 34);
    } else if (c.word === "Color")
      ["#3b0a16", "#74182a", "#f24424", "#7db0d4"].forEach((s, k) => {
        f.fillStyle = s;
        f.fillRect(left + 22 + k * 62, top + 24, 56, 38 + 8 * Math.sin(clock * 2.4 + k));
      });
    else {
      const on = Math.floor(clock * 2.4) % 4;
      [70, 48, 92, 60].reduce((at, long, k) => {
        f.fillStyle = k === on ? "#f24424" : "rgb(59 10 22 / 0.26)";
        f.fillRect(at, top + 34, long, 22);
        return at + long + 9;
      }, left + 22);
    }
  }
  /** Paints the whole film, after a change of size or when a first picture arrives. */
  function strip() {
    fronts.forEach((f, i) => {
      f.fillStyle = "#160205";
      f.fillRect(0, 0, CW, CH);
      holes(f, "#cfe3f2");
      cell(i);
    });
  }
  /** The frames take turns, a few on every picture of the page. */
  function refresh() {
    tick = (tick + 1) % 8;
    const clip = tick % 4 === 0 ? 0 : tick % 4 === 2 ? 1 : -1;
    if (clip >= 0) shoot(clip);
    CELLS.forEach((c, i) => {
      if ("clip" in c ? c.clip === clip : c.word === "Sound" ? tick % 2 : tick === i % 8) cell(i);
    });
  }

  const eye = 3.4;
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    const per = CH / (half * 2),
      ca = Math.cos(tx),
      sa = Math.sin(tx),
      px = h / 2;
    const show = ([a, c, z]: P3): P2 => {
      // The whole loop turns a little with the mouse, around its own middle.
      const m = w < 900 ? 0 : (w / h) * 0.5,
        rx = (a - m) * ca + z * sa + m,
        rz = -(a - m) * sa + z * ca,
        s = eye / (eye - rz);
      return [(w / 2 + rx * s * px) * dpr, (h / 2 + (c + ty * rz) * s * px) * dpr];
    };
    // Upper and lower edge of the film on the screen at every point of the way.
    const n = Math.floor((way.length - 1) * seen),
      top: P2[] = [],
      low: P2[] = [],
      turn: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = way[i],
        q = way[Math.min(way.length - 1, i + 1)],
        o = way[Math.max(0, i - 1)],
        t = [q[0] - o[0], q[1] - o[1], q[2] - o[2]],
        l = Math.hypot(...t) || 1,
        [t0, t1, t2] = t.map((v) => v / l),
        // Across the film: upright, but square to its direction, and leaning back a little.
        c0 = -t1 * t0,
        c1 = 1 - t1 * t1,
        c2 = -t1 * t2,
        cl = Math.hypot(c0, c1, c2),
        n0 = (t1 * c2 - t2 * c1) / cl,
        n2 = (t0 * c1 - t1 * c0) / cl,
        lean = 0.26,
        v0 = (c0 / cl) * half + n0 * lean * half,
        v1 = (c1 / cl) * half,
        v2 = (c2 / cl) * half + n2 * lean * half;
      top.push(show([p[0] - v0, p[1] - v1, p[2] - v2]));
      low.push(show([p[0] + v0, p[1] + v1, p[2] + v2]));
      turn.push(n2);
    }
    // Pieces as long as the bend allows: a few on the straight parts, many in the loop.
    const parts: { i: number; j: number; z: number }[] = [],
      most = Math.floor((CW * 0.8) / (step * per)),
      off = (e: P2[], i: number, j: number) => {
        const m = (i + j) >> 1,
          k = (m - i) / (j - i);
        return Math.hypot(
          e[i][0] + (e[j][0] - e[i][0]) * k - e[m][0],
          e[i][1] + (e[j][1] - e[i][1]) * k - e[m][1],
        );
      },
      fits = (i: number, j: number) =>
        off(top, i, j) < 0.9 * dpr &&
        off(low, i, j) < 0.9 * dpr &&
        Math.hypot(
          top[j][0] - top[i][0] - low[j][0] + low[i][0],
          top[j][1] - top[i][1] - low[j][1] + low[i][1],
        ) <
          5 * dpr &&
        Math.abs(turn[j] - turn[i]) < 0.12;
    for (let i = 0; i < n;) {
      let j = i + 1;
      while (j < n && j - i < most && fits(i, j + 1)) j++;
      parts.push({ i, j, z: (way[i][2] + way[j][2]) / 2 });
      i = j;
    }
    parts.sort((a, c) => a.z - c.z);
    for (const { i, j } of parts) {
      // A piece is a parallelogram and its place is not quite one, so its corners share the difference.
      const [ex, ey] = [0, 1].map((k) => (top[i][k] - top[j][k] - low[i][k] + low[j][k]) / 4),
        tl = [top[i][0] - ex, top[i][1] - ey],
        tr = [top[j][0] + ex, top[j][1] + ey],
        bl = [low[i][0] + ex, low[i][1] + ey],
        wideness = (j - i) * step * per,
        front = (tr[0] - tl[0]) * (bl[1] - tl[1]) - (tr[1] - tl[1]) * (bl[0] - tl[0]) > 0,
        from = ((((i * step - run) * per) % LONG) + LONG) % LONG,
        // One point of the screen, measured along the film.
        dot = Math.min(
          wideness,
          wideness / Math.max(0.01, Math.hypot(tr[0] - tl[0], tr[1] - tl[1])),
        );
      x.setTransform(
        (tr[0] - tl[0]) / wideness,
        (tr[1] - tl[1]) / wideness,
        (bl[0] - tl[0]) / CH,
        (bl[1] - tl[1]) / CH,
        tl[0],
        tl[1],
      );
      // Every piece reaches a little under its neighbors, or fine lines would show between them.
      const at = Math.min(CELLS.length - 1, Math.floor(from / CW)),
        left = from - at * CW,
        under = Math.min(left, dot * 1.5),
        over = wideness + dot * 2 + under,
        shade = Math.abs(turn[i] + turn[j]) / 2,
        back = backs[clamp(Math.round((1 - shade) * 10), 0, 9)],
        put = (n: number, start: number, long: number, to: number) =>
          x.drawImage(
            (front ? fronts[n % CELLS.length] : back).canvas,
            start * fine,
            0,
            long * fine,
            CH * fine,
            to,
            0,
            long,
            CH,
          ),
        first = Math.min(over, CW - left + under);
      put(at, left - under, first, -under);
      // The next frame starts a hair early, so no line shows between the two.
      if (over - first > 0.01) put(at + 1, 0, over - first + dot, first - under - dot);
      // Light from the front. Where the film turns away it gets darker.
      const dark = front ? 0.66 * (1 - shade) - 0.06 : 0;
      if (dark < 0.03) continue;
      x.fillStyle = `rgb(28 3 8 / ${dark.toFixed(3)})`;
      x.fillRect(-under, 0, over, CH);
    }
  }

  const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      grip = e.clientX;
      box.dataset.held = "true";
    },
    drag = (e: PointerEvent) => {
      if (grip === null) return;
      const by = (e.clientX - grip) / (h / 2);
      grip = e.clientX;
      run += by;
      speed = clamp(speed * 0.6 + by * 22, -5, 5);
    },
    up = () => {
      grip = null;
      delete box.dataset.held;
    };
  if (!still) {
    box.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", drag, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  const watch = new IntersectionObserver((l) => {
    const on = l[l.length - 1].isIntersecting;
    videos.forEach((v) => (on ? v.play().catch(() => {}) : v.pause()));
  });
  watch.observe(box);

  return {
    size(nw, nh, nd) {
      w = nw;
      h = nh;
      // More points than the screen has, or the slanted frames and words would look soft.
      // Without a graphics card its own points have to do, so the film still runs smoothly.
      dpr = slow ? Math.min(nd, 1.5) : clamp(nd * 1.5, 1.5, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      half = w < 900 ? 0.215 : 0.2;
      // First many points, then the same way again with equal steps.
      const base = (w < 900 ? tall : wide)(w / h),
        steps = Array.from({ length: 900 }, (_, i) => curve(base, i / 900)),
        sum = [0];
      for (let i = 1; i < steps.length; i++)
        sum[i] = sum[i - 1] + Math.hypot(...steps[i].map((v, k) => v - steps[i - 1][k]));
      const total = sum[sum.length - 1],
        count = Math.round(clamp(total * 34, 120, 320));
      step = total / count;
      way = [];
      for (let i = 0, k = 0; i <= count; i++) {
        while (k < steps.length - 2 && sum[k + 1] < i * step) k++;
        const t = clamp((i * step - sum[k]) / (sum[k + 1] - sum[k] || 1)),
          next = steps[k + 1];
        way.push(steps[k].map((v, z) => mix(v, next[z], t)) as P3);
      }
      fine = clamp((half * h * dpr * 1.3) / CH, 1.5, 2.5);
      for (const f of [...fronts, ...backs]) {
        f.canvas.width = Math.round(CW * fine);
        f.canvas.height = Math.round(CH * fine);
        f.scale(fine, fine);
      }
      reverse();
      strip();
    },
    frame(dt) {
      clock += dt;
      if (dt) {
        seen = Math.min(1, seen + dt / 1.5);
        const y = window.scrollY,
          by = (y - lastY) / h;
        lastY = y;
        if (grip === null) {
          speed += Math.abs(by) * 3.4;
          speed = damp(speed, 0.3, 2.2, dt);
          run += speed * dt;
        }
        refresh();
      }
      const p = mouse.p;
      tx = damp(tx, p.on ? (p.x / w - 0.5) * 0.3 : 0, 3, dt);
      ty = damp(ty, p.on ? (p.y / h - 0.5) * 0.3 : 0.06, 3, dt || 9);
      draw();
    },
    end() {
      mouse.end();
      off();
      watch.disconnect();
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      delete box.dataset.held;
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
    },
  };
};
export default make;
