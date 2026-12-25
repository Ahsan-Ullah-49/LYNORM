import {
  Group,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lacquer, open3d, picture } from "./gl";
import { clamp, damp, pointer, smooth, type Make } from "./play";

/** One picture for each side: right, left, top, bottom, front, back. */
const SIDES = ["week-3", "week-4", "brasswick-1", "week-5", "week-1", "week-2"];
const DIR = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
/** One turn: which axis, which of the three layers, and which way. */
type Move = { axis: number; layer: number; way: number };
const MIX: Move[] = [
  { axis: 1, layer: 1, way: 1 },
  { axis: 0, layer: 1, way: -1 },
  { axis: 2, layer: 1, way: 1 },
  { axis: 1, layer: -1, way: 1 },
  { axis: 0, layer: -1, way: 1 },
  { axis: 1, layer: 0, way: -1 },
  { axis: 2, layer: -1, way: -1 },
];

/** Social media: a cube whose sides are feeds. It puts itself in order, a press turns a layer, a drag turns the cube. */
const make: Make = ({ canvas, box, tier, still }) => {
  const g = open3d(canvas, tier, 28),
    all = new Group(),
    body = new RoundedBoxGeometry(0.97, 0.97, 0.97, tier === "soft" ? 1 : 3, 0.09),
    skin = lacquer("#1b0a0f", 0.8),
    plate = new PlaneGeometry(0.88, 0.88);
  g.world.add(all);
  const papers = SIDES.map((name) => {
    const m = new ShaderMaterial({
      uniforms: { uMap: { value: null } },
      transparent: false,
      vertexShader: /* glsl */ `
        attribute vec2 cell;
        varying vec2 vUv, vAt;
        varying float vLit;
        void main() {
          vAt = uv;
          vUv = (cell + uv) / 3.0;
          vec3 n = normalize(mat3(modelMatrix) * normal);
          vLit = 0.74 + 0.36 * max(0.0, dot(n, vec3(-0.3, 0.62, 0.72)));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec2 vUv, vAt;
        varying float vLit;
        void main() {
          vec2 q = abs(vAt - 0.5) - 0.4;
          if (length(max(q, 0.0)) > 0.1) discard;
          vec3 c = texture2D(uMap, vUv).rgb * vLit;
          gl_FragColor = vec4(pow(c, vec3(0.4545)), 1.0);
        }`,
    });
    picture(`/work/${name}.webp`, (t) => {
      // Only the square in the middle of the picture is used.
      const i = t.image as HTMLImageElement,
        r = i.width / i.height;
      t.repeat.set(r > 1 ? 1 / r : 1, r > 1 ? 1 : r);
      m.uniforms.uMap.value = t;
      if (r !== 1) {
        const c = document.createElement("canvas"),
          s = Math.min(i.width, i.height),
          n = Math.min(900, s);
        c.width = c.height = n;
        c.getContext("2d")!.drawImage(i, (i.width - s) / 2, (i.height - s) / 2, s, s, 0, 0, n, n);
        t.image = c;
        t.needsUpdate = true;
      }
      if (still) g.draw();
    });
    return m;
  });
  type Bit = { node: Group; at: Vector3 };
  const bits: Bit[] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const node = new Group(),
          p = [x, y, z];
        node.add(new Mesh(body, skin));
        DIR.forEach((d, s) => {
          if (d[0] * x + d[1] * y + d[2] * z !== 1) return;
          const face = plate.clone(),
            m = new Mesh(face, papers[s]),
            n = new Vector3(...d);
          m.position.copy(n).multiplyScalar(0.488);
          m.up.set(0, s === 2 ? 0 : 1, s === 2 ? -1 : 0);
          if (s === 3) m.up.set(0, 0, 1);
          m.lookAt(n.clone().multiplyScalar(5));
          // Which ninth of the picture this plate shows
          const right = new Vector3(1, 0, 0).applyQuaternion(m.quaternion),
            up = new Vector3(0, 1, 0).applyQuaternion(m.quaternion),
            here = new Vector3(...p),
            cx = Math.round(right.dot(here)) + 1,
            cy = Math.round(up.dot(here)) + 1,
            cells = plate.clone().getAttribute("uv").clone();
          for (let i = 0; i < cells.count; i++) cells.setXY(i, cx, cy);
          face.setAttribute("cell", cells);
          node.add(m);
        });
        node.position.set(x, y, z);
        all.add(node);
        bits.push({ node, at: new Vector3(x, y, z) });
      }

  const axes = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)],
    q = new Quaternion(),
    m4 = new Matrix4(),
    done: Move[] = [];
  let run: { m: Move; t: number; time: number; back: boolean; set: Bit[] } | null = null,
    todo: Move[] = [],
    wait = 0.7,
    clock = 0,
    spinX = 0.46,
    spinY = -0.62,
    velX = 0,
    velY = 0.2,
    drag: { x: number; y: number; far: number } | null = null;
  const pick = (m: Move) => bits.filter((b) => Math.round(b.at.getComponent(m.axis)) === m.layer);
  /** Turns a layer by a part of a quarter, seen from where it rests. */
  const turn = (set: Bit[], m: Move, part: number, last: boolean) => {
    q.setFromAxisAngle(axes[m.axis], (m.way * part * Math.PI) / 2);
    for (const b of set) {
      const rest = b.node.userData.q as Quaternion;
      b.node.position.copy(b.at).applyQuaternion(q);
      b.node.quaternion.copy(q).multiply(rest);
      if (last) {
        b.at.copy(b.node.position).round();
        b.node.position.copy(b.at);
        rest.copy(b.node.quaternion).normalize();
      }
    }
  };
  bits.forEach((b) => (b.node.userData.q = new Quaternion()));
  if (!still)
    MIX.forEach((m) => {
      turn(pick(m), m, 1, true);
      done.push(m);
    });

  const ray = new Raycaster();
  const press = (x: number, y: number) => {
    if (run || still) return;
    ray.setFromCamera(
      new Vector2((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2),
      g.camera,
    );
    const hit = ray.intersectObject(all, true)[0];
    if (!hit) return;
    // The layer under the finger turns round the axis that runs up the side that was pressed.
    const n = hit
        .face!.normal.clone()
        .transformDirection(hit.object.matrixWorld)
        .transformDirection(m4.copy(all.matrixWorld).invert()),
      b = bits.find((v) => v.node === hit.object.parent)!,
      side = [0, 1, 2].sort((a, c) => Math.abs(n.getComponent(c)) - Math.abs(n.getComponent(a)))[0],
      axis = side === 1 ? 0 : 1;
    todo.unshift({
      axis,
      layer: Math.round(b.at.getComponent(axis)),
      way: x > canvas.clientWidth * 0.7 ? 1 : -1,
    });
    wait = 0;
  };
  const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      drag = { x: e.clientX, y: e.clientY, far: 0 };
    },
    move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY, far: drag.far + Math.abs(dx) + Math.abs(dy) };
      velY = dx * 0.55;
      if (e.pointerType === "mouse") velX = dy * 0.4;
    },
    up = () => {
      if (drag && drag.far > 6) dragged = performance.now();
      drag = null;
    };
  let dragged = 0;
  const hand = pointer(box, canvas, (x, y) => {
    if (performance.now() - dragged > 80) press(x, y);
  });
  box.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  return {
    size(w, h, dpr) {
      g.size(w, h, dpr);
      const tall = w < h * 0.95,
        fit = tall ? 6.4 / Math.min(1, (w / h) * 1.28) : 5.5;
      g.camera.position.set(0, 0, fit / 2 / Math.tan((28 * Math.PI) / 360));
      // The words stand on the left, or below on a tall screen.
      g.camera.setViewOffset(w, h, tall ? 0 : -w * 0.225, tall ? h * 0.2 : -h * 0.03, w, h);
      all.rotation.set(spinX, spinY, 0);
    },
    frame(dt) {
      clock += dt;
      if (!run && (wait -= dt) <= 0 && dt) {
        const next = todo.shift();
        if (next) run = { m: next, t: 0, time: 0.42, back: false, set: pick(next) };
        else if (done.length) {
          const m = done.pop()!;
          run = {
            m: { ...m, way: -m.way },
            t: 0,
            time: 0.36,
            back: true,
            set: pick(m),
          };
        } else {
          // In order. It stays like that for a while and then gets mixed up again.
          todo = MIX.map((m, i) => ({ ...m, way: (i + Math.round(clock)) % 2 ? 1 : -1 }));
          wait = 0;
        }
      }
      if (run) {
        run.t += dt / run.time;
        const t = clamp(run.t);
        turn(run.set, run.m, smooth(t), t === 1);
        if (t === 1) {
          if (!run.back) done.push(run.m);
          const solved = !done.length && !todo.length;
          wait = solved ? 4.2 : todo.length ? 0.02 : run.back ? 0.05 : 1.1;
          run = null;
        }
      }
      if (!drag) {
        velY = damp(velY, 0.2, 1.6, dt);
        velX = damp(velX, (0.46 - spinX) * 1.4, 2.4, dt);
      }
      spinY += velY * dt;
      spinX = clamp(spinX + velX * dt, -1.1, 1.1);
      if (drag) {
        velX *= 0.8;
        velY *= 0.8;
      }
      const p = hand.p,
        lean = p.on ? (p.y / canvas.clientHeight - 0.5) * 0.16 : 0;
      all.rotation.set(spinX + lean, spinY, 0);
      all.position.y = Math.sin(clock * 1.1) * 0.07;
      all.updateMatrixWorld();
      g.draw();
    },
    end() {
      hand.end();
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      body.dispose();
      skin.dispose();
      papers.forEach((m) => {
        m.uniforms.uMap.value?.dispose();
        m.dispose();
      });
      g.renderer.dispose();
    },
  };
};
export default make;
