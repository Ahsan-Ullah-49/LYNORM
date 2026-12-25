// The connectors of the About page. src/heroes/bodies.ts moves them, src/heroes/jack-mesh.ts shapes them.
import {
  Color,
  DynamicDrawUsage,
  FramebufferTexture,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene as World,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { jackMesh } from "./jack-mesh";
import { makeBody, step, turn, type Body, type Post } from "./bodies";
import type { Tier } from "@/lib/tier";
import { clamp, mix, pointer, rnd, smooth, type Make } from "./play";

/** Colors a press goes through: the loud color of the connectors and the ground they float on. */
const SETS = [
  ["#f03a18", "#14070a"],
  ["#6fa9d2", "#0a1118"],
  ["#a3213f", "#12050a"],
  ["#74182a", "#1d1013"],
];
const PALE = "#e6ebec",
  DARK = "#0d0b0d";
/** Half the thickness of an arm. The arm itself is one unit long. */
const R = 0.325;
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

/** The path of the pointer, its newest point first. */
type Trail = { pts: { x: number; y: number }[]; r: number; pow: number };
type Look = { now: Color; to: Color; at: number; gloss: boolean; part: number };

/** True once a computer has shown that it is too slow for the lacquered version. */
let slow = false;

/** About: connectors that hang together. The pointer pushes them apart, a press changes their color. */
const make: Make = ({ canvas, box, tier, still, fail }) => {
  const phone = innerWidth < 760,
    N = phone ? 15 : innerWidth < 1100 ? 20 : 24;
  const list: Body[] = Array.from({ length: N }, (_, i) => makeBody(i, N, rnd));
  const looks: Look[] = list.map((_, i) => ({
    now: new Color(),
    to: new Color(),
    at: 0,
    gloss: i % 3 !== 1,
    part: [0, 2, 1, 0, 1, 2, 0, 2, 1, 2][i % 10],
  }));
  let paint: ReturnType<typeof flatJacks> | ReturnType<typeof solidJacks>;
  try {
    if (slow) throw new Error("too slow");
    paint = solidJacks(canvas, N, tier);
  } catch {
    paint = flatJacks(canvas);
  }
  let set = 0,
    w = 1,
    h = 1,
    unit = 100,
    wide = 1.5,
    time = 0,
    left = 0,
    late = 0,
    was = 0,
    seen = 0,
    scroll = window.scrollY;
  const colorOf = (l: Look) => [PALE, SETS[set][0], DARK][l.part],
    ground = new Color(SETS[0][1]),
    goal = ground.clone();
  const post: Post = { x: 0, y: 0, vx: 0, vy: 0, on: false, r: 0.52 };
  const trail: Trail = {
    pts: Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 })),
    r: 40,
    pow: 0,
  };
  looks.forEach((l) => l.to.copy(l.now.set(colorOf(l))));
  box.style.setProperty("--jk", SETS[0][1]);
  const draw = () => paint.draw(list, looks, unit, ground, trail);

  const press = (x: number, y: number) => {
    set = (set + 1) % SETS.length;
    const px = (x - w / 2) / unit,
      py = (h / 2 - y) / unit;
    goal.set(SETS[set][1]);
    // The new ground opens from the pressed point.
    const cover = document.createElement("i");
    cover.style.cssText = `background:${SETS[set][1]};--x:${x}px;--y:${y}px`;
    canvas.before(cover);
    cover.addEventListener("animationend", () => {
      box.style.setProperty("--jk", cover.style.backgroundColor);
      cover.remove();
    });
    list.forEach((b, i) => {
      const dx = b.x - px,
        dy = b.y - py,
        d = Math.hypot(dx, dy) || 1,
        hit = 8 * Math.exp(-d / 2.4);
      b.vx += (dx / d) * hit;
      b.vy += (dy / d) * hit;
      b.vz += (rnd(i + set * 7) - 0.5) * hit;
      b.wx += (rnd(i + set) - 0.5) * hit * 1.6;
      b.wy += (rnd(i + set + 40) - 0.5) * hit * 1.6;
      looks[i].to.set(colorOf(looks[i]));
      looks[i].at = time + d * 0.055;
    });
    if (still) {
      looks.forEach((l) => l.now.copy(l.to));
      ground.copy(goal);
      draw();
      cover.remove();
      box.style.setProperty("--jk", SETS[set][1]);
    }
  };
  const hand = pointer(canvas.parentElement!, canvas, press);
  let settled = false;

  return {
    size(cw, ch, dpr) {
      w = cw;
      h = ch;
      unit = Math.min(ch * 0.225, cw * 0.195);
      wide = clamp((cw / ch) ** 1.7, 0.55, 7);
      trail.r = clamp(ch * 0.13, 34, 74);
      paint.size(cw, ch, dpr);
      if (!settled) {
        settled = true;
        for (let i = 0; i < (still ? 420 : 46); i++) step(list, post, 0, 0, wide);
      }
    },
    frame(dt) {
      time += dt;
      if (tier === "soft" && !slow && dt) {
        seen++;
        const now = performance.now();
        if (now - was > 130) late++;
        was = now;
        if (seen === 50) {
          if (late > 40) {
            slow = true;
            fail();
            return;
          }
          seen = late = 0;
        }
      }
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
      if (dt) {
        // The drop runs after the pointer and dries when it stands still.
        const p = trail.pts;
        if (trail.pow < 0.01) p.forEach((q) => ((q.x = hand.p.x), (q.y = hand.p.y)));
        const fast = Math.hypot(hand.p.x - p[0].x, hand.p.y - p[0].y);
        for (let i = 0; i < p.length; i++) {
          const to = i ? p[i - 1] : hand.p,
            k = 1 - Math.exp(-(i ? 26 : 34) * dt);
          p[i].x += (to.x - p[i].x) * k;
          p[i].y += (to.y - p[i].y) * k;
        }
        trail.pow = clamp(
          trail.pow + (hand.p.on ? Math.min(0.5, fast / 60) : 0) - trail.pow * 2.4 * dt,
          0,
          0.85,
        );
      }
      left += dt;
      const cx = Math.sin(time * 0.31) * 0.35,
        cy = Math.cos(time * 0.43) * 0.22;
      for (let n = 0; left > 1 / 90 && n < 6; n++, left -= 1 / 90) step(list, post, cx, cy, wide);
      if (left > 0.05) left = 0;
      for (const l of looks) if (time >= l.at) l.now.lerp(l.to, 1 - Math.exp(-11 * dt));
      ground.lerp(goal, 1 - Math.exp(-6 * dt));
      draw();
    },
    end() {
      hand.end();
      paint.end();
    },
  };
};
export default make;

/** Points of the trail that the pointer leaves behind. */
const TRAIL = 9;

/**
 * Lacquered connectors in the light of two tall windows. The other connectors take light away,
 * and what lies deep in the heap sinks into the ground.
 */
function solidJacks(canvas: HTMLCanvasElement, max: number, tier: Tier) {
  const rich = tier === "full",
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: tier !== "soft",
    });
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  const world = new World(),
    top = new World(),
    camera = new PerspectiveCamera(30, 1, 1, 100),
    geo = rich ? jackMesh(48, 12) : tier === "phone" ? jackMesh(32, 8) : jackMesh(24, 3, 1),
    skin = new InstancedBufferAttribute(new Float32Array(max), 1);
  // The six nearest neighbours of each connector take its light, seen from its own middle.
  // With a graphics card this is worked out for each pixel, else for each corner.
  const NEAR = [0, 1, 2, 3, 4, 5],
    near = NEAR.map((i) => {
      const n = new InstancedBufferAttribute(new Float32Array(max * 3), 3);
      n.setUsage(DynamicDrawUsage);
      geo.setAttribute("near" + i, n);
      return n;
    });
  const block = /* glsl */ `
    void take(vec3 p, vec3 n, vec3 o, inout vec2 k) {
      vec3 d = o - p;
      float q = dot(d, d), along = dot(d, KEY);
      k.x *= 1.0 - clamp(dot(n, d) * inversesqrt(q) * 0.5 + 0.35, 0.0, 1.0) * min(0.8, 0.5 / q);
      if (along > 0.0) k.y *= mix(0.16, 1.0, smoothstep(0.3, 0.98, length(d - KEY * along)));
    }`;
  const reach = (p: string, n: string, o: string) =>
    `vec2 k = vec2(1.0); ${NEAR.map((i) => `take(${p}, ${n}, ${o}${i}, k);`).join(" ")}`;
  const paint = new ShaderMaterial({
    defines: { KEY: "vec3(-0.42, 0.7, 0.577)" },
    uniforms: { uGround: { value: new Color() }, uWide: { value: 12 } },
    vertexShader: /* glsl */ `
      attribute float shade;
      attribute float skin;
      attribute vec3 ${NEAR.map((i) => "near" + i).join()};
      varying vec3 vN, vP, vC${rich ? NEAR.map((i) => ", vNear" + i).join("") + ", vIn" : ""};
      varying float vShade, vSkin;
      varying vec2 vReach;
      ${rich ? "" : block}
      void main() {
        vec4 p = instanceMatrix * vec4(position, 1.0);
        vP = p.xyz;
        vN = mat3(instanceMatrix) * normal;
        vC = instanceColor;
        vShade = shade;
        vSkin = skin;
        vec3 own = vP - instanceMatrix[3].xyz;
        ${rich ? "vIn = own; vReach = vec2(1.0); " + NEAR.map((i) => `vNear${i} = near${i};`).join(" ") : reach("own", "normalize(vN)", "near") + " vReach = k;"}
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN, vP, vC${rich ? NEAR.map((i) => ", vNear" + i).join("") + ", vIn" : ""};
      varying float vShade, vSkin;
      varying vec2 vReach;
      uniform vec3 uGround;
      uniform float uWide;
      ${rich ? block : ""}
      // A bright window in direction d, seen in the gloss. e is how soft its edge is.
      float pane(vec3 r, vec3 d, vec3 x, vec2 size, float e) {
        float f = dot(r, d);
        if (f < 0.05) return 0.0;
        vec2 q = abs(vec2(dot(r, x), dot(r, cross(d, x)))) / f;
        vec2 m = 1.0 - smoothstep(size - e, size + e, q);
        return m.x * m.y;
      }
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP), r = reflect(-v, n);
        ${rich ? reach("vIn", "n", "vNear") : "vec2 k = vReach;"}
        float open = k.x * vShade, sun = k.y * mix(0.45, 1.0, vShade);
        float lamp = max(0.0, dot(n, KEY)), rim = max(0.0, dot(n, normalize(vec3(0.8, -0.25, 0.25))));
        vec3 sky = mix(vec3(0.03, 0.028, 0.035), vec3(0.2, 0.2, 0.22), n.y * 0.5 + 0.5);
        // One lamp hangs before the middle of the heap. The outer ones stand in the dark.
        float near = exp(-dot(vP.xy - vec2(-0.3, 0.5), vP.xy - vec2(-0.3, 0.5)) / uWide);
        vec3 c = vC * (sky * open + vec3(0.94, 0.91, 0.88) * lamp * sun + vec3(0.1, 0.11, 0.14) * rim * open);
        // Matt paint is a little rough.
        c *= 1.0 + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.09 * (1.0 - vSkin);
        float edge = pow(1.0 - max(0.0, dot(n, v)), 4.0);
        float soft = mix(0.42, 0.02, vSkin);
        float a = pane(r, normalize(vec3(-0.62, 0.62, 0.48)), normalize(vec3(0.61, 0.79, -0.23)), vec2(0.6, 0.075), soft);
        float b = pane(r, normalize(vec3(0.9, 0.25, 0.36)), normalize(vec3(-0.15, 0.96, -0.29)), vec2(0.5, 0.05), soft);
        float air = smoothstep(-0.2, 0.9, r.y) * 0.012 + edge * 0.1;
        float gloss = mix(0.05, 1.0, vSkin);
        c += (a * 0.82 * mix(0.25, 1.0, k.y) + b * 0.34 + air) * gloss * mix(0.3, 1.0, open);
        // Deep in the heap everything sinks into the ground.
        c = mix(uGround, c * mix(0.3, 1.0, near), smoothstep(-2.4, 0.7, vP.z) * 0.92 + 0.08);
        c = c / (1.0 + max(0.0, max(c.r, max(c.g, c.b)) - 0.8) * 0.5);
        gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);
      }`,
  });
  const mesh = new InstancedMesh(geo, paint, max);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  geo.setAttribute("skin", skin);
  world.add(mesh);

  // The pointer drags a drop of glass over the picture. Only the part under the drop is drawn again.
  let shot = new FramebufferTexture(2, 2);
  const pts = Array.from({ length: TRAIL }, () => new Vector2()),
    lens = new ShaderMaterial({
      depthTest: false,
      uniforms: {
        uShot: { value: shot },
        uPt: { value: pts },
        uBox: { value: new Vector4() },
        uSize: { value: new Vector2(1, 1) },
        uR: { value: 40 },
        uPow: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform vec4 uBox;
        uniform vec2 uSize;
        varying vec2 vAt;
        void main() {
          vAt = mix(uBox.xy, uBox.zw, uv);
          gl_Position = vec4(vAt / uSize * 2.0 - 1.0, 0.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uShot;
        uniform vec2 uPt[${TRAIL}], uSize;
        uniform float uR, uPow;
        varying vec2 vAt;
        void main() {
          vec2 push = vec2(0.0);
          float most = 0.0;
          for (int i = 0; i < ${TRAIL - 1}; i++) {
            vec2 a = uPt[i], ab = uPt[i + 1] - a, p = vAt - a;
            float t = clamp(dot(p, ab) / max(dot(ab, ab), 0.01), 0.0, 1.0);
            float r = uR * (1.0 - (float(i) + t) / ${TRAIL - 1}.0);
            vec2 d = p - ab * t;
            float m = 1.0 - smoothstep(0.0, 1.0, length(d) / max(r, 0.01));
            if (m > most) { most = m; push = d + ab * 0.25; }
          }
          vec2 o = -push * most * uPow;
          vec4 g = texture2D(uShot, (vAt + o) / uSize);
          float rr = texture2D(uShot, (vAt + o * 1.16) / uSize).r;
          float bb = texture2D(uShot, (vAt + o * 0.84) / uSize).b;
          gl_FragColor = vec4(rr, g.g, bb, g.a);
        }`,
    });
  const quad = new Mesh(new PlaneGeometry(1, 1), lens);
  quad.frustumCulled = false;
  top.add(quad);
  const m4 = new Matrix4(),
    v = new Vector3(),
    q = new Quaternion(),
    order = Array.from({ length: max }, (_, i) => i),
    one = new Vector3(1, 1, 1);
  let w = 1,
    h = 1,
    dist = 10;
  return {
    size(cw: number, ch: number, dpr: number) {
      w = cw;
      h = ch;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      shot.dispose();
      shot = new FramebufferTexture(Math.floor(w * dpr), Math.floor(h * dpr));
      lens.uniforms.uShot.value = shot;
      lens.uniforms.uSize.value.set(w, h);
    },
    draw(list: Body[], looks: Look[], unit: number, ground: Color, trail: Trail) {
      dist = h / unit / 2 / Math.tan((30 * Math.PI) / 360);
      camera.position.z = dist;
      camera.near = dist * 0.3;
      camera.far = dist * 2;
      camera.updateProjectionMatrix();
      paint.uniforms.uGround.value.copy(ground);
      paint.uniforms.uWide.value = (w / unit / 2.3) ** 2;
      // The nearest come first, so what they cover is never painted.
      order.sort((a, b) => list[b].z - list[a].z);
      order.forEach((o, i) => {
        const b = list[o];
        const close = list
          .map((c) => ({ c, d: (c.x - b.x) ** 2 + (c.y - b.y) ** 2 + (c.z - b.z) ** 2 }))
          .sort((x, y) => x.d - y.d);
        near.forEach((n, k) => {
          const c = close[k + 1]?.c;
          if (c) n.setXYZ(i, c.x - b.x, c.y - b.y, c.z - b.z);
          else n.setXYZ(i, 0, -99, 0);
        });
        mesh.setMatrixAt(i, m4.compose(v.set(b.x, b.y, b.z), q.set(...b.q), one));
        mesh.setColorAt(i, looks[o].now);
        skin.setX(i, looks[o].gloss ? 1 : 0);
      });
      mesh.count = list.length;
      near.forEach((n) => (n.needsUpdate = true));
      mesh.instanceMatrix.needsUpdate = skin.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      renderer.clear();
      renderer.render(world, camera);
      if (trail.pow < 0.01) return;
      let l = w,
        r = 0,
        t = h,
        b = 0;
      trail.pts.forEach((p, i) => {
        pts[i].set(p.x, h - p.y);
        l = Math.min(l, p.x);
        r = Math.max(r, p.x);
        t = Math.min(t, p.y);
        b = Math.max(b, p.y);
      });
      const R0 = trail.r;
      l = clamp(l - R0, 0, w);
      r = clamp(r + R0, 0, w);
      t = clamp(t - R0, 0, h);
      b = clamp(b + R0, 0, h);
      if (r - l < 1 || b - t < 1) return;
      lens.uniforms.uBox.value.set(l, h - b, r, h - t);
      lens.uniforms.uR.value = R0;
      lens.uniforms.uPow.value = trail.pow;
      renderer.copyFramebufferToTexture(shot);
      renderer.render(top, camera);
    },
    end() {
      geo.dispose();
      paint.dispose();
      lens.dispose();
      quad.geometry.dispose();
      shot.dispose();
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
    draw(list: Body[], looks: Look[], unit: number, ground: Color, trail: Trail) {
      void ground;
      void trail;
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
