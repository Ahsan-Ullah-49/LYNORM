import {
  AmbientLight,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  InstancedMesh,
  Matrix4,
  MeshPhysicalMaterial,
  Path,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene as World,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeBody, step, turn, type Body, type Post } from "./bodies";
import { clamp, mix, pointer, rnd, smooth, type Make } from "./play";

/** Colors a press goes through: the loud color of the connectors and the ground they float on. */
const SETS = [
  ["#f24424", "#25050c"],
  ["#7db0d4", "#0e1b26"],
  ["#a3213f", "#1c0308"],
  ["#cfe3f2", "#74182a"],
];
const PALE = "#e6ebec",
  DARK = "#1b0a0f";
/** Half the thickness of an arm. The arm itself is one unit long. */
const R = 0.37;
const AXES = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
/** Direction of the light, and of the bright line it leaves on gloss. */
const L = [-0.45, 0.62, 0.64],
  H = [-0.27, 0.37, 0.89],
  BACK = [0.86, -0.2, 0.47];

type Look = { now: Color; to: Color; at: number; gloss: boolean; part: number };

/** About: connectors that hang together. The pointer pushes them apart, a press changes their color. */
const make: Make = ({ canvas, box, tier, still, fail }) => {
  void fail;
  const N = tier === "phone" || innerWidth < 760 ? 11 : 14;
  const list: Body[] = Array.from({ length: N }, (_, i) => makeBody(i, N, rnd));
  const looks: Look[] = list.map((_, i) => ({
    now: new Color(),
    to: new Color(),
    at: 0,
    gloss: i % 4 !== 1,
    part: [0, 1, 1, 0, 2, 0, 1, 2, 0, 1, 0, 2, 1, 0][i % 14],
  }));
  const paint = tier === "soft" ? flatJacks(canvas) : solidJacks(canvas, N, tier === "full");
  let set = 0,
    w = 1,
    h = 1,
    unit = 100,
    wide = 1.5,
    time = 0,
    left = 0,
    scroll = window.scrollY;
  const colorOf = (l: Look) => [PALE, SETS[set][0], DARK][l.part];
  const post: Post = { x: 0, y: 0, vx: 0, vy: 0, on: false, r: 0.62 };
  looks.forEach((l) => l.to.copy(l.now.set(colorOf(l))));
  box.style.setProperty("--jk", SETS[0][1]);

  const press = (x: number, y: number) => {
    set = (set + 1) % SETS.length;
    const px = (x - w / 2) / unit,
      py = (h / 2 - y) / unit;
    // The new ground opens from the pressed point.
    const ground = document.createElement("i");
    ground.style.cssText = `background:${SETS[set][1]};--x:${x}px;--y:${y}px`;
    canvas.before(ground);
    ground.addEventListener("animationend", () => {
      box.style.setProperty("--jk", ground.style.backgroundColor);
      ground.remove();
    });
    list.forEach((b, i) => {
      const dx = b.x - px,
        dy = b.y - py,
        d = Math.hypot(dx, dy) || 1,
        hit = 9 * Math.exp(-d / 2.2);
      b.vx += (dx / d) * hit;
      b.vy += (dy / d) * hit;
      b.vz += (rnd(i + set * 7) - 0.5) * hit;
      b.wx += (rnd(i + set) - 0.5) * hit * 1.6;
      b.wy += (rnd(i + set + 40) - 0.5) * hit * 1.6;
      looks[i].to.set(colorOf(looks[i]));
      looks[i].at = time + d * 0.07;
    });
    if (still) {
      looks.forEach((l) => l.now.copy(l.to));
      paint.draw(list, looks, unit);
      ground.remove();
      box.style.setProperty("--jk", SETS[set][1]);
    }
  };
  const hand = pointer(canvas.parentElement!, canvas, press);
  const settle = (n: number) => {
    for (let i = 0; i < n; i++) step(list, post, 0, 0, wide);
  };
  settle(still ? 420 : 34);

  return {
    size(cw, ch, dpr) {
      w = cw;
      h = ch;
      unit = Math.min(ch * 0.262, cw * 0.19);
      wide = clamp(cw / ch, 0.8, 2.3);
      paint.size(cw, ch, dpr);
    },
    frame(dt) {
      time += dt;
      // Scrolling shakes the box.
      const moved = window.scrollY - scroll;
      scroll = window.scrollY;
      if (moved) for (const b of list) b.vy += clamp(moved / 220, -0.7, 0.7);
      const nx = (hand.p.x - w / 2) / unit,
        ny = (h / 2 - hand.p.y) / unit;
      if (dt) {
        post.vx = post.on ? clamp((nx - post.x) / dt, -9, 9) : 0;
        post.vy = post.on ? clamp((ny - post.y) / dt, -9, 9) : 0;
      }
      post.x = nx;
      post.y = ny;
      post.on = hand.p.on;
      left += dt;
      const cx = Math.sin(time * 0.31) * 0.35,
        cy = Math.cos(time * 0.43) * 0.22;
      for (let n = 0; left > 1 / 90 && n < 6; n++, left -= 1 / 90) step(list, post, cx, cy, wide);
      if (left > 0.05) left = 0;
      for (const l of looks) if (time >= l.at) l.now.lerp(l.to, 1 - Math.exp(-11 * dt));
      paint.draw(list, looks, unit);
    },
    end() {
      hand.end();
      paint.end();
    },
  };
};
export default make;

/** With a graphics card: real light, soft shadows and lacquer. */
function solidJacks(canvas: HTMLCanvasElement, max: number, rich: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const world = new World(),
    camera = new PerspectiveCamera(26, 1, 10, 9000),
    pm = new PMREMGenerator(renderer),
    room = new RoomEnvironment();
  world.environment = pm.fromScene(room, 0.04).texture;
  world.environmentIntensity = 0.42;
  pm.dispose();
  room.dispose();
  const key = new DirectionalLight("#fff6ef", 2.7),
    rim = new DirectionalLight("#cfe3f2", 0.8);
  key.position.set(-900, 1240, 1280);
  rim.position.set(1300, -300, 500);
  world.add(new AmbientLight("#ffffff", 0.18), key, rim, key.target);
  if (rich) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.normalBias = 1.2;
    key.shadow.radius = 4;
  }
  // One arm: a tube with a square socket in its end.
  const parts: BufferGeometry[] = [new SphereGeometry(R * 1.13, 32, 20).toNonIndexed()];
  const cap = new Shape().absarc(0, 0, R * 0.93, 0, Math.PI * 2),
    hole = new Path(),
    s = R * 0.27;
  hole.moveTo(-s, -s).lineTo(-s, s).lineTo(s, s).lineTo(s, -s).closePath();
  cap.holes.push(hole);
  for (const a of AXES) {
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(...a));
    const up = new Matrix4().makeRotationX(Math.PI / 2);
    for (const g of [
      new CylinderGeometry(R, R, 0.95, 40, 1, true).applyMatrix4(up).translate(0, 0, 0.475),
      new CylinderGeometry(R * 0.93, R, 0.05, 40, 1, true).applyMatrix4(up).translate(0, 0, 0.975),
      new ShapeGeometry(cap, 40).translate(0, 0, 1),
      new CylinderGeometry(s * 1.414, s * 1.414, 0.4, 4, 1, true, Math.PI / 4)
        .scale(-1, 1, 1)
        .applyMatrix4(up)
        .translate(0, 0, 0.8),
      new CircleGeometry(s * 1.42, 4).rotateZ(Math.PI / 4).translate(0, 0, 0.62),
    ])
      parts.push(g.toNonIndexed().applyQuaternion(q));
  }
  const geo = mergeGeometries(parts)!;
  const skins = [
    new MeshPhysicalMaterial({ roughness: 0.62 }),
    new MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }),
  ];
  const meshes = skins.map((m) => {
    const x = new InstancedMesh(geo, m, max);
    x.frustumCulled = false;
    x.castShadow = x.receiveShadow = rich;
    world.add(x);
    return x;
  });
  const m4 = new Matrix4(),
    v = new Vector3(),
    q = new Quaternion(),
    k = new Vector3();
  return {
    size(w: number, h: number, dpr: number) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = h / 2 / Math.tan((26 * Math.PI) / 360);
      camera.updateProjectionMatrix();
      const c = key.shadow.camera,
        f = Math.max(w, h) * 0.72;
      c.left = c.bottom = -f;
      c.right = c.top = f;
      c.near = 100;
      c.far = 4200;
      c.updateProjectionMatrix();
    },
    draw(list: Body[], looks: Look[], unit: number) {
      const n = [0, 0];
      list.forEach((b, i) => {
        const g = looks[i].gloss ? 1 : 0;
        m4.compose(v.set(b.x * unit, b.y * unit, b.z * unit), q.set(...b.q), k.setScalar(unit));
        meshes[g].setMatrixAt(n[g], m4);
        meshes[g].setColorAt(n[g]++, looks[i].now);
      });
      meshes.forEach((m, i) => {
        m.count = n[i];
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      });
      renderer.render(world, camera);
    },
    end() {
      geo.dispose();
      skins.forEach((m) => m.dispose());
      world.environment?.dispose();
      renderer.dispose();
    },
  };
}

/** Without a graphics card: the same bodies as shaded tubes on a plain canvas, sharp and quick. */
function flatJacks(canvas: HTMLCanvasElement) {
  // Drawing in plain memory is faster without a graphics card.
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  let w = 1,
    h = 1,
    far = 1,
    dpr = 1;
  const enc = (v: number) =>
    Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055));
  const tone = (k: Color, f: number, s: number, a = 1) =>
    `rgb(${enc(k.r * f + s)} ${enc(k.g * f + s)} ${enc(k.b * f + s)} / ${a})`;
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** Light on a point that faces n: how bright the color is, and how much white shines on top. */
  const lit = (n: number[], gloss: boolean): [number, number] => {
    const d = Math.max(0, dot(n, L)),
      s = Math.max(0, dot(n, H)),
      r = Math.max(0, dot(n, BACK));
    return gloss
      ? [0.16 + d * 0.86 + r * 0.1, 0.62 * s ** 42 + 0.05 * s ** 6 + 0.2 * r ** 16]
      : [0.24 + d * 0.84 + r * 0.12, 0.03 * s ** 4];
  };
  type Part = { z: number; b: Body; l: Look; a: [number, number, number] | null; fog: number };
  return {
    size(cw: number, ch: number, d: number) {
      w = cw;
      h = ch;
      dpr = d;
      far = ch * 2.2;
      canvas.width = Math.round(cw * d);
      canvas.height = Math.round(ch * d);
    },
    draw(list: Body[], looks: Look[], unit: number) {
      const parts: Part[] = [];
      list.forEach((b, i) => {
        // Deep in the heap it gets darker.
        const fog = mix(0.26, 1, smooth(clamp((b.z + 2) / 3.1)));
        parts.push({ z: b.z, b, l: looks[i], a: null, fog });
        for (const x of AXES) {
          const a = turn(b.q, x);
          parts.push({ z: b.z + a[2] * 0.62, b, l: looks[i], a, fog });
        }
      });
      parts.sort((a, b) => a.z - b.z);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      for (const { b, l, a, fog } of parts) {
        const at = (d: number): [number, number, number] => {
          const k = far / (far - (b.z + (a ? a[2] * d : 0)) * unit);
          return [
            w / 2 + (b.x + (a ? a[0] * d : 0)) * unit * k,
            h / 2 - (b.y + (a ? a[1] * d : 0)) * unit * k,
            unit * R * k,
          ];
        };
        if (!a) {
          const [x, y, r] = at(0),
            g = c.createRadialGradient(x - r * 0.42, y - r * 0.52, r * 0.05, x, y, r * 1.2),
            [f, s] = lit([-0.42, 0.52, 0.74], l.gloss);
          g.addColorStop(0, tone(l.now, f * fog, s * 0.4 * fog));
          g.addColorStop(0.55, tone(l.now, 0.52 * fog, 0));
          g.addColorStop(1, tone(l.now, 0.2 * fog, 0));
          c.fillStyle = g;
          c.beginPath();
          c.arc(x, y, r * 1.12, 0, Math.PI * 2);
          c.fill();
          continue;
        }
        const [x0, y0, r0] = at(0.2),
          [x1, y1, r1] = at(0.96),
          [x2, y2, r2] = at(1);
        // Straight to the eye, from the end of the arm
        const e = [-(x1 - w / 2), y1 - h / 2, far],
          el = Math.hypot(...e),
          eye = e.map((v) => v / el),
          face = dot(a, eye);
        let sx = -(y1 - y0),
          sy = x1 - x0;
        const sl = Math.hypot(sx, sy);
        if (sl > 0.5) {
          sx /= sl;
          sy /= sl;
          const side = [sx, -sy, 0],
            fl = Math.sqrt(Math.max(1e-4, 1 - face * face)),
            front = eye.map((v, i) => (v - a[i] * face) / fl);
          const g = c.createLinearGradient(x1 + sx * r1, y1 + sy * r1, x1 - sx * r1, y1 - sy * r1);
          for (let i = 0; i <= 7; i++) {
            const u = Math.cos((i / 7) * Math.PI),
              v = Math.sin((i / 7) * Math.PI),
              [f, s] = lit(
                side.map((n, k) => n * u + front[k] * v),
                l.gloss,
              );
            g.addColorStop((1 - u) / 2, tone(l.now, f * fog, s * fog));
          }
          const body = () => {
            c.beginPath();
            c.moveTo(x0 + sx * r0, y0 + sy * r0);
            c.lineTo(x1 + sx * r1, y1 + sy * r1);
            const turnBy = Math.atan2(sy, sx);
            c.ellipse(x1, y1, r1, r1 * Math.abs(face), turnBy, 0, Math.PI, true);
            c.ellipse(x1, y1, r1, r1 * Math.abs(face), turnBy, Math.PI, 0, face > 0);
            c.moveTo(x1 - sx * r1, y1 - sy * r1);
            c.lineTo(x0 - sx * r0, y0 - sy * r0);
            c.lineTo(x0 + sx * r0, y0 + sy * r0);
            c.lineTo(x1 + sx * r1, y1 + sy * r1);
            c.closePath();
          };
          body();
          c.fillStyle = g;
          c.fill("nonzero");
          // Where the arms meet, less light gets in.
          const s = c.createLinearGradient(x0, y0, mix(x0, x1, 0.52), mix(y0, y1, 0.52));
          s.addColorStop(0, `rgb(10 1 4 / ${l.part === 2 ? 0.5 : 0.42})`);
          s.addColorStop(1, "rgb(10 1 4 / 0)");
          c.fillStyle = s;
          c.fill("nonzero");
        }
        if (face <= 0.02) continue;
        // The end of the arm: a soft edge, the flat face and the square socket.
        const spin = sl > 0.5 ? Math.atan2(sy, sx) : 0,
          [f, s] = lit(a, l.gloss),
          disc = (r: number, fill: string) => {
            c.beginPath();
            c.ellipse(x2, y2, r, Math.max(0.3, r * face), spin, 0, Math.PI * 2);
            c.fillStyle = fill;
            c.fill();
          };
        disc(r2 * 0.985, tone(l.now, (f * 1.2 + 0.12) * fog, 0.05 * fog));
        disc(r2 * 0.91, tone(l.now, (f * 0.94 + 0.03) * fog, s * 0.3 * fog));
        const u = turn(
            b.q,
            AXES.find((x) => Math.abs(dot(turn(b.q, x), a)) < 0.1)!,
          ),
          v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]],
          q = r2 * 0.27,
          square = (dx: number, dy: number, fill: string) => {
            c.beginPath();
            for (const [m, n] of [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ])
              c.lineTo(x2 + dx + (u[0] * m + v[0] * n) * q, y2 + dy - (u[1] * m + v[1] * n) * q);
            c.closePath();
            c.fillStyle = fill;
            c.fill();
          };
        c.save();
        square(0, 0, tone(l.now, 0.09 * fog, 0));
        c.clip();
        // The bottom of the socket lies deeper, so it moves against its rim.
        square(-a[0] * r2 * 0.55, a[1] * r2 * 0.55, tone(l.now, f * 0.42 * fog, 0));
        c.restore();
      }
    },
    end() {},
  };
}
