import {
  AmbientLight,
  BufferAttribute,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  Euler,
  DynamicDrawUsage,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Flat } from "./flat";
import { SIGNS } from "./signs";

/**
 * The True Field. One set of blocks for the whole site.
 * Units are CSS pixels and the camera faces the page, so a formation can sit exactly
 * on a page element. An element joins the scene with
 * data-world="field | seven | sign | film | wall | close". Blocks leave one place and grow in the next.
 * Tier "soft" has no graphics card: the same scene is drawn by flat.ts with sharp edges and no WebGL.
 */
export type Tier = "full" | "phone" | "soft";
/** Where one block is, how it is turned, its size and its color. */
type Pose = {
  x: number;
  y: number;
  z: number;
  q: Quaternion;
  sx: number;
  sy: number;
  sz: number;
  c: Color;
};
/** The formations. The value of data-world on an element. */
type Kind = "field" | "seven" | "sign" | "film" | "wall" | "close";
/**
 * Place of an element. x and y count from the middle of the screen, top and bottom from its upper
 * edge.
 */
type Rect = { x: number; y: number; w: number; h: number; top: number; bottom: number };

/** Angle of view of the camera in degrees. */
const FOV = 30;
/** Small helpers: keep a value in a range, blend two values, ease in and out. */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** the "set" curve: slow start, long travel, exact stop */
const set = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
/**
 * A steady random number from 0 to 1. The same n always gives the same result, so nothing jumps
 * between frames.
 */
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The colors a formation can use. */
type Shade = Record<
  | "block"
  | "block2"
  | "rim"
  | "rim2"
  | "chalk"
  | "line"
  | "signal"
  | "ink"
  | "paper"
  | "bg"
  | "wall"
  | "wall2",
  Color
>;
/** Colors on a dark section. */
const DARK = {
  block: "#74182a",
  block2: "#5f1323",
  rim: "#74182a",
  rim2: "#5f1323",
  chalk: "#cfe3f2",
  line: "#7db0d4",
  signal: "#f24424",
  ink: "#3b0a16",
  paper: "#e6ebec",
};
/** Colors on a light section. */
const LIGHT = {
  block: "#d3dde2",
  block2: "#c4d3dc",
  rim: "#74182a",
  rim2: "#8b2438",
  chalk: "#3b0a16",
  line: "#7db0d4",
  signal: "#f24424",
  ink: "#3b0a16",
  paper: "#f3f6f6",
};
/** Colors for one section, worked out from its own background. */
function shadeOf(el: HTMLElement, gain = 1): { c: Shade; light: boolean } {
  const bg = new Color().setStyle(
    getComputedStyle(el.closest("[data-tone]") || document.body)
      .getPropertyValue("--bg")
      .trim() || "#3b0a16",
  );
  const lum = bg.r * 0.2126 + bg.g * 0.7152 + bg.b * 0.0722,
    light = lum > 0.12;
  const c = Object.fromEntries(
    Object.entries(light ? LIGHT : DARK).map(([k, v]) => [k, new Color(v)]),
  ) as Shade;
  c.bg = bg;
  const hot = bg.r > 0.7 && bg.b < 0.2;
  // The gain makes up for the light, so a lit block ends up in the color of its ground.
  const cool = (x: Color) => {
    x.r *= gain;
    x.g *= gain * 1.04;
    x.b *= gain * 1.08;
    return x;
  };
  c.wall = light ? cool(bg.clone()) : bg.clone().lerp(new Color("#74182a"), 0.12);
  c.wall2 = light
    ? cool(bg.clone().lerp(new Color(hot ? "#ff7a45" : "#ffffff"), 0.3))
    : bg.clone().lerp(new Color("#74182a"), 0.3);
  return { c, light };
}
/**
 * Starts the scene on a canvas and returns its two controls: find() reads the page again after a
 * page
 * change, destroy() stops everything. `onTooSlow` asks World.tsx for a simpler renderer.
 */
export function createWorld(
  canvas: HTMLCanvasElement,
  tier: Tier,
  onReady: () => void,
  onTooSlow: () => void,
) {
  const N = tier === "full" ? 460 : 300;
  const soft = tier === "soft";
  const flat2d = soft ? new Flat(canvas, N) : null;
  const renderer = soft
    ? null
    : new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        stencil: false,
      });
  // Never below one picture point per screen point. A slow computer gets fewer frames, not a blurry scene.
  let dpr = Math.min(Math.max(1, window.devicePixelRatio || 1), tier === "phone" ? 1.75 : 2);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 50, 9000);
  if (renderer) {
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0, 0);
    const pm = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pm.fromScene(room, 0.05).texture;
    scene.environmentIntensity = 0.2;
    pm.dispose();
    room.dispose();
  }
  scene.add(new AmbientLight("#fff4f0", 0.5), new HemisphereLight("#f3f8ff", "#3b0a16", 0.5));
  const key = new DirectionalLight("#fff3ea", 2.0);
  key.position.set(-900, 1300, 1500);
  scene.add(key, key.target);
  if (renderer && tier === "full") {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 1.4;
  }

  // One block, slightly darker towards its base. Gives depth on phones, where shadows are off.
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.04);
  const pos = geo.attributes.position;
  const shade = new Float32Array(pos.count * 3);
  const base = tier === "full" ? 0.72 : 0.42;
  for (let i = 0; i < pos.count; i++)
    shade.fill(mix(base, 1, smooth(clamp(pos.getZ(i) + 0.5))), i * 3, i * 3 + 3);
  geo.setAttribute("color", new BufferAttribute(shade, 3));
  const paint = new MeshStandardMaterial({ roughness: 0.8, metalness: 0, vertexColors: true });
  const blocks = new InstancedMesh(geo, paint, N);
  blocks.instanceMatrix.setUsage(DynamicDrawUsage);
  blocks.frustumCulled = false;
  blocks.castShadow = blocks.receiveShadow = tier === "full";
  scene.add(blocks);

  // The mark, exact brand geometry, only in the closing scene.
  const mark = new Group();
  const STEM = [
      [0, 0],
      [26, 0],
      [26, 70.46],
      [0, 96.46],
    ],
    FOOT = [
      [29.54, 74],
      [100, 74],
      [100, 100],
      [3.54, 100],
    ],
    WEDGE = [
      [33, 67],
      [100, 67],
      [100, 0],
    ];
  const part = (pts: number[][], color: string) => {
    const s = new Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x - 50, 50 - y) : s.moveTo(x - 50, 50 - y)));
    const g = new ExtrudeGeometry(s, {
      depth: 20,
      bevelEnabled: true,
      bevelSize: 0.7,
      bevelOffset: -0.7,
      bevelThickness: 0.7,
      bevelSegments: 2,
    });
    const m = new Mesh(g, new MeshStandardMaterial({ color, roughness: 0.4 }));
    m.castShadow = m.receiveShadow = tier === "full";
    mark.add(m);
    return m;
  };
  const stem = part(STEM, "#3b0a16");
  const foot = part(FOOT, "#3b0a16");
  const wedge = part(WEDGE, "#f24424");
  mark.visible = false;
  scene.add(mark);

  /* ---------- state ----------
   * vw, vh: screen size. dist: distance of the camera. clock: seconds since the start.
   * slow, late: how often frames came too late. mx, my: pointer from the middle, -9999 when it is away.
   * sx, sy: the same pointer, smoothed. energy: how fast the page scrolls.
   * shock: the ring a press sends out. truth: how square each block stands, 1 is exact.
   * heat: how close the pointer is to each block. relief: how far a wall block stands out.
   */
  let vw = 1,
    vh = 1,
    dist = 1,
    phone = false,
    running = false,
    raf = 0,
    dead = false,
    last = 0,
    clock = 0,
    frames = 0,
    slow = 0,
    ready = false;
  let rest = 0,
    spent = 0,
    late = 0;
  let anchors: { el: HTMLElement; kind: Kind; c: Shade; light: boolean; born: number }[] = [];
  let mx = -9999,
    my = -9999,
    sx = 0,
    sy = 0,
    over = 0;
  let bright = 0,
    energy = 0,
    lastY = window.scrollY;
  const shock = { x: 0, y: 0, t: 9 };
  const truth = new Float32Array(N);
  const cur: Pose[] = Array.from({ length: N }, () => ({
    x: 0,
    y: 0,
    z: 0,
    q: new Quaternion(),
    sx: 1,
    sy: 1,
    sz: 1,
    c: new Color(),
  }));
  const next: Pose = { x: 0, y: 0, z: 0, q: new Quaternion(), sx: 1, sy: 1, sz: 1, c: new Color() };
  const heat = new Float32Array(N),
    relief = new Float32Array(N);
  const gain = soft ? 1.02 : 1.16;
  let colors: Shade = shadeOf(document.body).c;
  const m4 = new Matrix4(),
    v3 = new Vector3(),
    s3 = new Vector3(),
    qa = new Quaternion(),
    qb = new Quaternion(),
    eu = new Euler();
  const flat = new Quaternion();

  /* ---------- formations ---------- */
  let cols = 1,
    rows = 1,
    pitch = 1;
  /** Columns, rows and spacing of the field for this screen. */
  const layoutField = () => {
    pitch = phone ? Math.max(74, vw * 0.21) : clamp(vw * 0.092, 96, 176);
    const aspect = phone ? 0.62 : 1.24;
    cols = Math.max(6, Math.round(Math.sqrt(N * aspect)));
    rows = Math.floor(N / cols);
  };
  const fieldQ = new Quaternion();
  const FLOOR = [new Color("#c3dbec"), new Color("#b3cfe3")],
    WINE = new Color("#74182a");
  /** 0 plain, 1 signal color, 2 chalk. Few blocks are colored and none behind the words. */
  const accent = (i: number) => {
    const r = rnd(i * 3.7 + 1.3);
    const c = i % cols,
      row = Math.floor(i / cols);
    // Color stays away from the words: right half on wide screens, far half on phones.
    const open = phone ? row > rows * 0.3 && row < rows * 0.66 : c - row * 0.55 > cols * 0.2;
    if (!open) return 0;
    return r > 0.93 ? 1 : r > 0.875 ? 2 : 0;
  };
  /** Field: the loose blocks of the first screen. `loose` goes from 1 to 0 and brings them into line. */
  function field(i: number, r: Rect, loose: number, out: Pose, floor = false) {
    const c = i % cols,
      row = Math.floor(i / cols);
    const extra = i >= cols * rows;
    const u = (c - (cols - 1) / 2) * pitch,
      v = ((rows - 1) / 2 - row) * pitch;
    const t = truth[i];
    const off = loose * (1 - t);
    const up =
      (rnd(i + 9) - 0.42) * pitch * 0.5 * off +
      Math.sin(clock * 0.7 + i * 1.7) * pitch * 0.025 * loose;
    v3.set(u, v, up).applyQuaternion(fieldQ);
    out.x = r.x + v3.x + (phone ? 0 : r.w * 0.05);
    out.y = r.y + v3.y - (phone ? 0 : r.h * 0.02);
    out.z = v3.z - pitch * 2;
    eu.set(
      (rnd(i + 1) - 0.5) * 0.5 * off,
      (rnd(i + 2) - 0.5) * 0.5 * off,
      (rnd(i + 3) - 0.5) * 0.3 * off,
    );
    out.q.copy(fieldQ).multiply(qa.setFromEuler(eu));
    out.sx = out.sy = extra ? 0.01 : pitch * 0.94;
    out.sz = extra ? 0.01 : pitch * 0.8;
    if (floor) {
      // The closing floor: pale blocks on a pale ground. It stays below the words and only climbs at the sides.
      const far = v / (rows * pitch) + 0.5,
        side = phone ? 0 : clamp((Math.abs(out.x - r.x) / r.w - 0.36) * 9);
      const line = r.y + r.h * (side * 0.24 - 0.05),
        keep = clamp((line - out.y) / (r.h * 0.07) - rnd(i + 21) * 0.8);
      out.sx *= keep;
      out.sy *= keep;
      out.sz *= keep;
      const r2 = rnd(i * 3.7 + 1.3);
      out.c.copy(
        far < 0.4 && r2 > 0.93
          ? colors.signal
          : far < 0.4 && r2 > 0.87
            ? WINE
            : rnd(i + 5) > 0.5
              ? FLOOR[0]
              : FLOOR[1],
      );
      return;
    }
    const a = accent(i);
    out.c.copy(
      a === 1
        ? colors.signal
        : a === 2
          ? colors.chalk
          : rnd(i + 5) > 0.5
            ? colors.block
            : colors.block2,
    );
  }

  // Seven: one tower for each service. While the page scrolls they give their blocks to each other and close into one.
  // Tall ones stand at the back, so all seven are seen.
  const TALL = [10, 12, 6, 8, 10, 4, 6],
    PLACE = [
      [-0.5, 1],
      [0.5, 1],
      [-1, 0],
      [0, 0],
      [1, 0],
      [-0.5, -1],
      [0.5, -1],
    ];
  const HOUSE = TALL.flatMap((n, k) =>
    Array.from({ length: n * 4 }, (_, j) => [k, Math.floor(j / 4), j % 4]),
  );
  const DARK7 = ["#8b2438", "#7db0d4", "#cfe3f2", "#74182a", "#cfe3f2", "#8b2438", "#7db0d4"].map(
    (c) => new Color(c),
  );
  const LIGHT7 = ["#74182a", "#7db0d4", "#a9c9e0", "#3b0a16", "#a9c9e0", "#74182a", "#7db0d4"].map(
    (c) => new Color(c),
  );
  // Loose tiles on the ground around the towers, near ones first.
  const YARD = Array.from({ length: 21 * 21 }, (_, i) => [(i % 21) - 10, Math.floor(i / 21) - 10])
    .filter(([x, y]) => Math.hypot(x, y) > 5.4 && Math.hypot(x, y) < 10.4)
    .sort(
      (a, b) =>
        Math.hypot(a[0], a[1]) +
        rnd(a[0] * 31 + a[1]) * 5 -
        Math.hypot(b[0], b[1]) -
        rnd(b[0] * 31 + b[1]) * 5,
    );
  const lit = new Float32Array(7);
  function seven(i: number, a: Live, s: number, out: Pose) {
    const over = phone || (vw < 1080 && vh > vw); // the towers stand above the words, not beside them
    const b = over ? Math.min(vw * 0.056, vh * 0.028) : Math.min(vh * 0.052, vw * 0.034),
      age = clock - a.born,
      t = truth[i],
      mid = 5.2;
    const at = (k: number, gap: number) => [PLACE[k][0] * 2 * b * gap, PLACE[k][1] * 2 * b * gap];
    if (i === 0) {
      const on = Number(a.el.dataset.lit ?? -1);
      for (let k = 0; k < 7; k++) lit[k] += ((k === on ? 1 : 0) - lit[k]) * Math.min(1, step * 6);
    }
    const ox = a.r.x + (over ? 0 : a.r.w * (vw < 1080 ? 0.32 : 0.28)),
      oy = vh / 2 - a.r.top * 0.7 - vh * (phone ? 0.3 : over ? 0.29 : 0.51);
    let size = b * 0.985,
      tall = b * 0.985;
    if (i < HOUSE.length) {
      const [k, l, c] = HOUSE[i],
        K = Math.floor(i / 32),
        L = Math.floor((i % 32) / 4);
      const go = smooth(clamp(s * 1.5 - rnd(i + 40) * 0.5)),
        [x1, y1] = at(k, 1.5),
        [x2, y2] = at(K, 1);
      const seat = clamp((age - l * 0.085 - k * 0.07) / 0.55),
        drop = 1 - (1 - seat) ** 4;
      const cx = ((c % 2) - 0.5) * b,
        cy = ((c >> 1) - 0.5) * b;
      v3.set(
        mix(x1, x2, go) + cx,
        mix(y1, y2, go) + cy,
        (mix(l, L, go) -
          mid +
          Math.sin(go * Math.PI) * 1.6 +
          lit[k] * (1 - go) * 0.9 +
          (1 - drop) * 7) *
          b,
      );
      eu.set(0, 0, (rnd(i + 3) - 0.5) * 0.16 * (1 - go) * (1 - t));
      size *= clamp(seat * 3);
      tall *= clamp(seat * 3);
      out.c
        .copy((a.light ? LIGHT7 : DARK7)[k])
        .lerp(colors.signal, Math.max(lit[k] * (1 - go), go));
    } else {
      const yard = YARD[i - HOUSE.length];
      if (!yard || i > 299) return gone(out, ox, oy);
      const far = Math.hypot(yard[0], yard[1]),
        seat = smooth(clamp((age - 0.5 - (far - 5) * 0.12) / 0.5)) * (1 - smooth(clamp(s * 2.2)));
      v3.set(yard[0] * b * 1.12, yard[1] * b * 1.12, -(mid + 0.75) * b);
      eu.set(0, 0, 0);
      size *= seat;
      tall *= 0.32 * seat;
      out.c
        .copy(rnd(i + 5) > 0.5 ? colors.block : colors.block2)
        .lerp(colors.bg, clamp((far - 5) / 6) * 0.7);
    }
    out.q.copy(fieldQ).multiply(qa.setFromEuler(eu));
    v3.applyQuaternion(fieldQ);
    out.x = ox + v3.x;
    out.y = oy + v3.y;
    out.z = v3.z - b * 4;
    out.sx = out.sy = Math.max(0.01, size);
    out.sz = Math.max(0.01, tall);
  }

  // Sign: the blocks fly in and set into a picture of the service. It moves a little, and scrolling takes it apart again.
  const INK: Record<string, [Color, Color]> = Object.fromEntries(
    Object.entries({
      "#": ["#8b2438", "#74182a"],
      "-": ["#7db0d4", "#6fa6cd"],
      o: ["#cfe3f2", "#b4d0e5"],
      "=": ["#5f1323", "#3b0a16"],
      "*": ["#f24424", "#f24424"],
      e: ["#7db0d4", "#8fc1e3"],
    }).map(([k, v]) => [k, v.map((c) => new Color(c))]),
  ) as Record<string, [Color, Color]>;
  function sign(i: number, a: Live, s: number, out: Pose) {
    const slug = a.el.dataset.sign || "",
      g = SIGNS[slug] ?? SIGNS["web-development"],
      cell = g.cells[i],
      over = phone || (vw < 1080 && vh > vw);
    const ox = a.r.x + (over ? 0 : a.r.w * 0.262),
      oy = vh / 2 - a.r.top * 0.8 - vh * (over ? 0.285 : 0.48);
    if (!cell) return gone(out, ox, oy);
    const b = over
      ? Math.min((vw * 0.72) / g.w, (vh * 0.3) / g.h)
      : Math.min((vw * 0.37) / g.w, (vh * 0.6) / g.h);
    const { x, y, z, c } = cell,
      t = clock,
      age = t - a.born,
      from = (x / g.w) * 0.6 + (1 - y / g.h) * 0.4;
    const seat = clamp((age - from * 0.9 - rnd(i + 11) * 0.3) / 0.75),
      away = (1 - seat) ** 4 + s ** 1.5 * (0.4 + rnd(i + 12));
    let px = x - (g.w - 1) / 2,
      py = (g.h - 1) / 2 - y,
      pz = z,
      tall = 0.95,
      hot = 0;
    const k = 0.95;
    pz += 0.55 * Math.max(0, Math.sin(t * 0.8 - (x * 0.24 + y * 0.18))) ** 10;
    if (c === "e") tall *= t % 3.4 < 0.14 ? 0.12 : 1;
    if (slug === "video-editing" && y > g.h - 3) {
      const d = Math.abs(((t * 3.2) % (g.w + 2)) - 1 - x);
      if (d < 0.75) {
        hot = 1;
        pz += 0.8 * (1 - d / 0.75);
      }
    } else if (slug === "digital-marketing" && c === "*") py += Math.sin(t * 1.5) * 0.28 + 0.28;
    else if (slug === "social-media-management" && c === "*") {
      const beat = Math.max(0, Math.sin(t * 2.6)) ** 8;
      pz += 0.35 + beat * 1.1;
    } else if (slug === "message" && c === "*")
      pz += 0.4 + 1.3 * Math.max(0, Math.sin(t * 3.4 - x * 0.42)) ** 3;
    else if (slug === "founders" && y > 7 && y < 11 && x > 6 && x < 14)
      py += Math.sin(t * 5) * 0.3 * Math.max(0, Math.sin(t * 0.9)) ** 2;
    else if (slug === "lock" && c === "o") py += 0.9 * Math.max(0, Math.sin(t * 0.8)) ** 12;
    else if (slug === "paper" && c === "*") pz += 0.6 + 0.4 * Math.sin(t * 1.6);
    else if (slug === "lost" && c === "*") {
      const f = Math.sin(t * 0.9);
      py += f * 0.8;
      pz += 0.8 + Math.cos(t * 0.9) * 0.6;
    } else if (slug === "software-development" && c === "*")
      pz += 0.5 + Math.sin(t * 1.3 + y * 0.35) * 0.5;
    else if (slug === "graphic-design" && c !== "o") {
      const pull = 1 + 0.045 * (1 + Math.sin(t * 1.2));
      px *= pull;
      py *= pull;
    } else if (slug === "web-development" && x > 9 && x < 17 && y > 3 && y < 10)
      pz += 0.35 + 0.35 * Math.sin(t * 1.4);
    v3.set(
      (px + (rnd(i + 13) - 0.5) * 26 * away) * b,
      (py + (rnd(i + 14) - 0.45) * 20 * away) * b,
      (pz + (rnd(i + 15) - 0.7) * 22 * away) * b,
    ).applyQuaternion(fieldQ);
    eu.set((rnd(i + 16) - 0.5) * 5 * away, (rnd(i + 17) - 0.5) * 5 * away, 0);
    out.q.copy(fieldQ).multiply(qa.setFromEuler(eu));
    const size = b * clamp(seat * 2.5) * (1 - clamp(s * 1.25 - rnd(i + 18) * 0.5));
    out.x = ox + v3.x;
    out.y = oy + v3.y;
    out.z = v3.z - b * 2;
    out.sx = Math.max(0.01, size * k);
    out.sy = Math.max(0.01, size * tall);
    out.sz = Math.max(0.01, size * k);
    out.c.copy((INK[c] ?? INK.o)[a.light ? 1 : 0]).lerp(colors.signal, hot);
  }

  /** Puts a block away when a formation does not need it. */
  const gone = (out: Pose, x: number, y: number) => {
    out.q.copy(flat);
    out.x = x;
    out.y = y;
    out.z = -200;
    out.sx = out.sy = out.sz = 0.01;
    out.c.copy(colors.bg);
  };

  // Film: perforations along the top of the player and a sound wave under it, with the part already played in color.
  function film(i: number, r: Rect, el: HTMLElement, out: Pose) {
    const t = clock,
      level = Number(el.dataset.level || 0),
      wide = Math.max(vw * 1.08, r.w),
      holes = phone ? 26 : 56;
    out.q.copy(flat);
    if (i < holes) {
      const per = holes / 2,
        top = i < per,
        step = wide / per,
        k = i % per;
      const s = Math.min(phone ? 18 : 26, step * 0.6);
      out.x = -wide / 2 + ((((k * step - t * 34) % wide) + wide) % wide);
      out.y = r.y + (top ? 1 : -1) * (r.h / 2 + s * 1.15);
      out.z = -30;
      out.sx = s * 1.25;
      out.sy = s;
      out.sz = 26;
      out.c.copy(colors.chalk);
      return;
    }
    const j = i - holes,
      count = Math.floor((N - holes) / 2),
      k = j % count,
      layer = Math.floor(j / count);
    if (layer > 1) return gone(out, r.x, r.y);
    const step = wide / count,
      x = -wide / 2 + (k + 0.5) * step;
    const talk =
      Math.abs(Math.sin(k * 0.23) * Math.sin(k * 0.071 + 1.3)) * 0.8 + rnd(k + 70) * 0.32;
    const beat =
      (0.86 + level * 0.9) *
      (1 + Math.sin(t * 5.2 + k * 0.5) * 0.24 + Math.sin(t * 8.6 - k * 0.21) * 0.14);
    const h = Math.max(5, talk * (phone ? 34 : 58) * (layer ? 0.55 : 1) * beat);
    const at = (x - (r.x - r.w / 2)) / r.w,
      played = at > 0 && at < clamp(Number(el.dataset.at || 0));
    out.x = x;
    out.y = r.y - r.h / 2 - (phone ? 84 : 128) + (layer ? -h / 2 - 5 : h / 2);
    out.z = -30;
    out.sx = step * 0.66;
    out.sy = h;
    out.sz = 24;
    out.c.copy(played ? colors.signal : layer ? colors.block : colors.line);
  }

  // Wall: the ground itself, made of blocks. It scrolls with the page and each section gives it its own shape.
  let wc = 1,
    wr = 1,
    wp = 40;
  function wall(i: number, list: Live[], out: Pose) {
    const c = i % wc,
      row = Math.floor(i / wc);
    if (row >= wr) return gone(out, 0, 0);
    const span = wr * wp,
      x = (c + 0.5 - wc / 2) * wp;
    const top = ((((row * wp - window.scrollY) % span) + span) % span) - wp;
    const a = list.find((o) => o.kind === "wall" && o.r.top <= top + wp && o.r.bottom >= top);
    if (!a) return gone(out, x, vh / 2 - top - wp / 2);
    colors = a.c;
    const r = a.r,
      y = vh / 2 - top - wp / 2,
      mid = top + wp / 2;
    const seat = clamp(Math.min(mid - r.top, r.bottom - mid) / (wp * 0.5) - 0.05);
    out.q.copy(flat);
    let up =
        Math.sin(x * 0.006 + mid * 0.004 + clock * 0.5) * 0.12 +
        Math.sin(x * 0.011 - mid * 0.013) * energy * 0.6,
      hot = 0;
    const shape = a.el.dataset.shape;
    if (shape === "stairs") {
      const p = clamp((vh * 0.56 - r.top) / r.h);
      if (!phone) {
        const g = Math.floor(((x + vw / 2) / (vw * 0.36)) * 6),
          fromFloor = (vh * 0.98 - mid) / (wp * Math.min(1.05, (vh * 0.34) / wp / 7));
        if (g >= 0 && g < 6 && fromFloor > 0 && fromFloor < g + 1.2 && p * 6.4 > g + 0.2) {
          up += 0.5 + g * 0.16;
          hot = fromFloor > g + 0.2 ? 1 : 0.22;
        }
      } else if (c === 0 && mid < vh * 0.56) {
        up += 0.4;
        hot = 1;
      }
    }
    relief[i] += (up - relief[i]) * Math.min(1, step * 7);
    out.x = x;
    out.y = y;
    out.z = -wp * 0.5 + relief[i] * wp;
    out.sx = out.sy = wp * 0.985 * seat;
    out.sz = wp * seat;
    out.c.copy(rnd(i + 5) > 0.5 ? colors.wall : colors.wall2);
    if (hot)
      out.c.lerp(
        a.light && a.el.dataset.tone === "signal" ? colors.ink : colors.signal,
        hot * clamp(relief[i] * 1.6),
      );
  }

  /* ---------- frame ---------- */
  /** Place of an element in the units of the scene. */
  const rectOf = (el: HTMLElement): Rect => {
    const b = el.getBoundingClientRect();
    return {
      x: b.left + b.width / 2 - vw / 2,
      y: vh / 2 - (b.top + b.height / 2),
      w: b.width,
      h: b.height,
      top: b.top,
      bottom: b.bottom,
    };
  };
  type Live = (typeof anchors)[number] & { r: Rect };
  /** Seconds since the last frame, for the formations. */
  let step = 0.016;
  /** Turns the ground that most formations stand on. */
  const setField = (turn: number, tilt: number) => {
    eu.set(tilt, 0, 0);
    fieldQ.setFromEuler(eu);
    eu.set(0, 0, turn);
    fieldQ.multiply(qb.setFromEuler(eu));
  };

  /**
   * One frame. It finds the formation on screen and the next one, places every block between the two,
   * adds the reaction to the pointer, and draws the mark in the closing section.
   */
  function draw(dt: number) {
    clock += dt;
    step = dt;
    shock.t += dt;
    const y0 = window.scrollY;
    energy += (Math.min(1, Math.abs(y0 - lastY) / (dt * 2600)) - energy) * Math.min(1, dt * 5);
    lastY = y0;
    const inside = mx > -9000;
    sx += ((inside ? mx / vw : 0) - sx) * Math.min(1, dt * 4);
    sy += ((inside ? my / vh : 0) - sy) * Math.min(1, dt * 4);

    const list: Live[] = anchors
      .filter((a) => a.el.isConnected)
      .map((a) => ({ ...a, r: rectOf(a.el) }));
    if (!list.length) return;
    let from = 0;
    // How far each section has come in, 0 to 1. Blocks move from the last one that is complete to the next.
    const prog = list.map((a, i) => {
      if (i === 0) return 1;
      const span = Math.min(vh * 0.62, 620);
      return clamp((vh * 0.98 - a.r.top) / span);
    });
    list.forEach((_, i) => {
      if (prog[i] >= 1) from = i;
    });
    const to = from + 1 < list.length && prog[from + 1] > 0 ? from + 1 : -1;
    bright += ((list[from].light ? 1 : 0) - bright) * Math.min(1, dt * 4);
    scene.environmentIntensity = mix(0.09, 0.42, bright);

    // One wave runs over the blocks when the scene starts.
    const sweep = ready ? (clock - 0.25) / 1.5 : -1;
    /** Place of block i in formation k. The first block also turns the ground. */
    const poseFor = (k: number, i: number, out: Pose) => {
      const a = list[k];
      colors = a.c;
      if (a.kind === "field") {
        const s = smooth(clamp(-a.r.top / Math.max(1, a.r.h - vh * 0.35)));
        if (i === 0) setField(mix(0.62, 0, s) + sx * 0.22, mix(-0.98, -0.3, s) + sy * 0.2);
        field(i, { ...a.r, y: vh / 2 - a.r.top - vh * 0.5, h: vh }, 1 - s, out);
      } else if (a.kind === "seven") {
        const s = clamp(-a.r.top / (vh * 0.42));
        if (i === 0)
          setField(
            mix(0.6, 1.5, smooth(s)) + Math.sin(clock * 0.22) * 0.16 + sx * 0.5,
            mix(-1.06, -0.9, s) + sy * 0.16,
          );
        seven(i, a, s, out);
      } else if (a.kind === "sign") {
        const s = clamp(-a.r.top / (vh * 0.8));
        if (i === 0) {
          eu.set(0.16 - sy * 0.35, -0.5 + sx * 0.7 + Math.sin(clock * 0.45) * 0.09 + s * 0.8, 0);
          fieldQ.setFromEuler(eu);
        }
        sign(i, a, s, out);
      } else if (a.kind === "close") {
        // A floor of loose blocks under the mark. It comes true while the section is read.
        const p = clamp((vh - a.r.top) / Math.max(1, a.r.h));
        if (i === 0) setField(0.7854 + sx * 0.1, -1.02 + sy * 0.1);
        field(
          i,
          { ...a.r, y: a.r.y - a.r.h * (phone ? 0.34 : 0.4), h: vh },
          mix(1.2, 0.12, set(clamp((p - 0.35) / 0.65))),
          out,
          true,
        );
      } else if (a.kind === "film") film(i, a.r, a.el, out);
      else wall(i, list, out);
    };
    const move = to > 0 && !(list[to].kind === "wall" && list[from].kind === "wall");

    flat2d?.begin();
    for (let i = 0; i < N; i++) {
      const p = cur[i];
      poseFor(from, i, p);
      const diag = clamp((p.x / vw + 0.5) * 0.6 + (0.5 - p.y / vh) * 0.4);
      let playful =
        list[from].kind === "field" || list[from].kind === "sign" || list[from].kind === "close"
          ? 1
          : list[from].kind === "wall"
            ? 0.4
            : 0.3;
      const towers = list[from].kind === "seven" || list[from].kind === "sign";
      if (move) {
        const wait = rnd(i + 60) * 0.25 + (i / N) * 0.35,
          raw = clamp((prog[to] - wait) / 0.4);
        if (raw > 0) {
          poseFor(to, i, next);
          const cut = 0.45;
          // First the block shrinks where it stands, then it grows in its new place.
          if (raw < cut) {
            const u = 1 - smooth(raw / cut);
            p.sx *= u;
            p.sy *= u;
            p.sz *= u;
            p.c.lerp(colors.bg, 1 - u);
          } else {
            const u = (raw - cut) / (1 - cut);
            p.x = next.x;
            p.y = next.y;
            p.z = next.z;
            p.q.copy(next.q);
            p.sx = next.sx;
            p.sy = next.sy;
            p.sz = next.sz;
            p.c.copy(next.c);
            const e = smooth(u),
              g = mix(0.6, 1, e);
            p.sx *= g;
            p.sy *= g;
            p.sz *= g;
            p.z -= (1 - e) * 70;
            p.c.lerp(colors.bg, 1 - e);
          }
          if (list[to].kind === "close") playful = 1;
        }
      }
      // Blocks near the pointer turn true, rise and warm up. A press sends a ring outwards.
      const k = dist / Math.max(200, dist - p.z);
      const px = p.x * k,
        py = p.y * k;
      const near = clamp(
        1 - Math.hypot(px - mx, py - my) / (towers ? (phone ? 60 : 105) : phone ? 170 : 310),
      );
      const wave = sweep > 0 && sweep < 1.6 ? clamp(1 - Math.abs(sweep - diag) * 4.5) : 0;
      const ring =
        shock.t < 1.3
          ? clamp(1 - Math.abs(Math.hypot(px - shock.x, py - shock.y) / 900 - shock.t) * 7) *
            (1 - shock.t / 1.3)
          : 0;
      const want = Math.max(smooth(near), wave, ring);
      truth[i] += (want - truth[i]) * Math.min(1, dt * (want > truth[i] ? 9 : 0.55));
      const warm = Math.max(smooth(near), ring);
      heat[i] += (warm - heat[i]) * Math.min(1, dt * (warm > heat[i] ? 14 : 1.9));
      const lift = Math.max(heat[i] * 1.25 * playful, wave * 0.25) * p.sz;
      if (heat[i] > 0.01)
        p.c.lerp(
          colors.signal,
          heat[i] * heat[i] * 0.85 * (playful === 1 || towers ? 1 : playful ? 0.22 : 0),
        );
      v3.set(0, 0, lift).applyQuaternion(p.q);
      if (flat2d) flat2d.add(p.x + v3.x, p.y + v3.y, p.z + v3.z, p.q, p.sx, p.sy, p.sz, p.c);
      else {
        m4.compose(v3.set(p.x + v3.x, p.y + v3.y, p.z + v3.z), p.q, s3.set(p.sx, p.sy, p.sz));
        blocks.setMatrixAt(i, m4);
        blocks.setColorAt(i, p.c);
      }
    }
    flat2d?.end();
    blocks.instanceMatrix.needsUpdate = true;
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

    // Closing scene: stem, foot, then wedge.
    const spot = list.find((a) => a.kind === "close")?.el.querySelector<HTMLElement>("[data-mark]");
    mark.visible = false;
    if (spot) {
      const r = rectOf(spot);
      const p = clamp((vh * 0.98 - r.top) / (vh * 0.62));
      if (p > 0 && r.bottom > -200) {
        const z = r.w / 100;
        mark.visible = true;
        // It floats above the floor, so it is scaled back to the size of its place on the page.
        const near = (dist - 150) / dist;
        mark.scale.setScalar(z * near);
        mark.position.set(r.x * near, r.y * near, 150);
        // It leans towards the pointer and its three parts open. Left alone it always returns to true.
        const dx = (mx - r.x) / r.w,
          dy = (my - r.y) / r.h;
        const want = p > 0.9 && Math.abs(dx) < 0.75 && Math.abs(dy) < 0.75 ? 1 : 0;
        over += (want - over) * Math.min(1, dt * 6);
        const kick = shock.t < 1 ? Math.sin(shock.t * Math.PI) * 0.8 : 0,
          gap = over + kick;
        const sway = phone ? Math.sin(clock * 0.8) * 0.16 : 0;
        mark.rotation.set(
          0.1 * (1 - set(clamp(p))) - clamp(dy, -0.8, 0.8) * 0.75 * over - sy * 0.12,
          -0.55 * (1 - set(clamp((p - 0.1) / 0.9))) -
            0.12 +
            sway +
            clamp(dx, -0.8, 0.8) * 1.05 * over +
            sx * 0.3,
          0,
        );
        mark.position.z = 150 + over * 40;
        const a = 1 - set(clamp(p / 0.55)),
          b = 1 - set(clamp((p - 0.15) / 0.55)),
          c = 1 - set(clamp((p - 0.45) / 0.55));
        stem.position.set(-gap * 7, a * 160 + gap * 2, a * 30);
        foot.position.set(b * 190, -gap * 7, b * 20 + gap * 5);
        wedge.position.set(c * 90 + gap * 7, c * 120 + gap * 7, c * 90 + gap * 20);
        if (flat2d) {
          mark.updateMatrix();
          (
            [
              [FOOT, foot],
              [STEM, stem],
              [WEDGE, wedge],
            ] as const
          ).forEach(([pts, m]) =>
            flat2d.prism(
              pts.map(([x, y]) => [x - 50, 50 - y] as [number, number]),
              20,
              (m.material as MeshStandardMaterial).color,
              (x, y, zz) => {
                v3.set(x + m.position.x, y + m.position.y, zz + m.position.z).applyMatrix4(
                  mark.matrix,
                );
                return [v3.x, v3.y, v3.z];
              },
            ),
          );
        }
      }
    }
    renderer?.render(scene, camera);
  }

  /** True while an element of the scene is on or near the screen. Otherwise nothing is drawn. */
  const visible = () =>
    anchors.some((a) => {
      const b = a.el.getBoundingClientRect();
      return b.bottom > -vh * 0.5 && b.top < vh * 1.05;
    });

  /** Runs every frame, measures how long it takes and lowers the quality step by step when it is too slow. */
  function loop(now: number) {
    if (dead || !running) return;
    raf = requestAnimationFrame(loop);
    const gap = now - last;
    if (soft && now < rest) return;
    last = now;
    const show = visible();
    if (canvas.style.visibility !== (show ? "visible" : "hidden"))
      canvas.style.visibility = show ? "visible" : "hidden";
    if (!show) return;
    const t0 = performance.now();
    draw(Math.min(gap / 1000, soft ? 0.1 : 0.05));
    if (soft) {
      // The processor draws everything here, so it gets a break between two pictures.
      const cost = performance.now() - t0;
      rest = performance.now() + Math.min(70, cost * 0.7);
      if (ready) {
        frames++;
        spent += cost;
      }
      if (frames === 10) {
        const mean = spent / 10;
        frames = spent = 0;
        (window as unknown as { __cost?: number }).__cost = mean;
        if (mean > 120) {
          if (++late > 2) {
            onTooSlow();
            return;
          }
        } else late = 0;
      }
    }
    if (!ready) {
      ready = true;
      clock = 0;
      anchors.forEach((a) => {
        a.born = 0;
      });
      onReady();
    }
    // Keep it smooth: extra sharpness goes first, then the shadows, then the plain renderer takes over.
    if (tier !== "soft" && gap < 200) {
      frames++;
      if (gap > 24 || performance.now() - t0 > 14) slow++;
      if (frames === 60) {
        if (slow > 24) {
          if (dpr > 1) {
            dpr = Math.max(1, dpr - 0.35);
            resize();
          } else if (key.castShadow) {
            key.castShadow = false;
          } else if (++late > 2) {
            onTooSlow();
            return;
          }
        }
        frames = slow = 0;
      }
    }
  }

  /** Fits the camera, the canvas, the shadows and the wall to the screen. */
  function resize() {
    vw = document.documentElement.clientWidth;
    // On phones the address bar changes the height while scrolling. The canvas keeps the larger size.
    vh = canvas.clientHeight || window.innerHeight;
    phone = vw < 760;
    dist = vh / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = vw / vh;
    camera.position.set(0, 0, dist);
    camera.near = Math.max(20, dist * 0.1);
    camera.far = dist * 6;
    camera.updateProjectionMatrix();
    flat2d?.resize(vw, vh, dist, dpr);
    renderer?.setPixelRatio(dpr);
    renderer?.setSize(vw, vh, false);
    if (key.castShadow) {
      const c = key.shadow.camera,
        w = vw * 0.85,
        h = vh * 1.15;
      c.left = -w;
      c.right = w;
      c.top = h;
      c.bottom = -h;
      c.near = 100;
      c.far = 5200;
      c.updateProjectionMatrix();
    }
    layoutField();
    wp = Math.max(phone ? 30 : 40, Math.sqrt((vw * 1.06 * (vh + 60)) / N));
    wc = Math.ceil((vw * 1.02) / wp);
    wr = Math.floor(N / wc);
    while (wr * wp < vh + wp * 2 && wp < 400) {
      wp *= 1.03;
      wc = Math.ceil((vw * 1.02) / wp);
      wr = Math.floor(N / wc);
    }
  }

  // Pointer, touch, theme and tab changes
  const press = (e: PointerEvent) => {
    pointer(e);
    shock.x = mx;
    shock.y = my;
    shock.t = 0;
  };
  const touch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) {
      mx = t.clientX - vw / 2;
      my = vh / 2 - t.clientY;
    } else lost();
  };
  const theme = () => anchors.forEach((a) => Object.assign(a, { ...shadeOf(a.el, gain) }));
  const pointer = (e: PointerEvent) => {
    mx = e.clientX - vw / 2;
    my = vh / 2 - e.clientY;
  };
  const lost = () => {
    mx = my = -9999;
  };
  /** Stops while the tab is hidden and goes on when it returns. */
  const wake = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running && !dead) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  const watch = new ResizeObserver(() => {
    const w = document.documentElement.clientWidth;
    if (w !== vw || Math.abs(canvas.clientHeight - vh) > 1) resize();
  });
  watch.observe(canvas);
  window.addEventListener("pointermove", pointer, { passive: true });
  window.addEventListener("pointerdown", press, { passive: true });
  (["touchstart", "touchmove", "touchend", "touchcancel"] as const).forEach((n) =>
    window.addEventListener(n, touch, { passive: true }),
  );
  window.addEventListener("lynorm:theme", theme);
  document.documentElement.addEventListener("mouseleave", lost);
  document.addEventListener("visibilitychange", wake);
  resize();

  return {
    find() {
      anchors = [...document.querySelectorAll<HTMLElement>("[data-world]")].map((el) => ({
        el,
        kind: el.dataset.world as Kind,
        born: clock,
        ...shadeOf(el, gain),
      }));
      wake();
    },
    destroy() {
      dead = true;
      canvas.style.visibility = "hidden";
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", press);
      (["touchstart", "touchmove", "touchend", "touchcancel"] as const).forEach((n) =>
        window.removeEventListener(n, touch),
      );
      window.removeEventListener("lynorm:theme", theme);
      document.documentElement.removeEventListener("mouseleave", lost);
      document.removeEventListener("visibilitychange", wake);
      geo.dispose();
      paint.dispose();
      scene.environment?.dispose();
      mark.children.forEach((c) => {
        (c as Mesh).geometry.dispose();
        ((c as Mesh).material as MeshStandardMaterial).dispose();
      });
      blocks.dispose();
      renderer?.dispose();
    },
  };
}
