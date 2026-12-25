import {
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Path,
  PlaneGeometry,
  Raycaster,
  Shape,
  SRGBColorSpace,
  Vector2,
  type ShaderMaterial,
} from "three";
import { lacquer, open3d } from "./gl";
import { damp, isLight, onTheme, pointer, type Make } from "./play";

/** Width of one tooth on the pitch circle */
const M = 0.2;
type Gear = {
  teeth: number;
  /** The gear that drives this one, and in which direction from it this one stands. */
  by: number;
  way: number;
  color: number;
  name?: string;
};
const deg = (d: number) => (d * Math.PI) / 180;
/** The third gear is the loose one. Everything after it stands still while it is lifted. */
const LOOSE = 2;
const TRAIN: Gear[] = [
  { teeth: 26, by: -1, way: 0, color: 1, name: "Orders" },
  { teeth: 14, by: 0, way: deg(58), color: 2 },
  { teeth: 18, by: 0, way: deg(-12), color: 0, name: "Stock" },
  { teeth: 30, by: 2, way: deg(38), color: 3, name: "Invoices" },
  { teeth: 12, by: 2, way: deg(-64), color: 2 },
  { teeth: 24, by: 4, way: deg(-8), color: 1, name: "Staff" },
  { teeth: 16, by: 3, way: deg(-46), color: 0 },
  { teeth: 22, by: 0, way: deg(-104), color: 3, name: "Reports" },
];
const COLORS = {
  dark: ["#f24424", "#8b2438", "#cfe3f2", "#5f1323"],
  light: ["#f24424", "#74182a", "#7db0d4", "#b4d0e5"],
};

/** Flat outline of a gear with its holes. */
function outline(teeth: number, fine: boolean) {
  const r = (teeth * M) / 2,
    s = new Shape(),
    step = (Math.PI * 2) / teeth,
    at = (a: number, d: number) => [Math.cos(a) * d, Math.sin(a) * d] as const;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      at(a - step * 0.29, r - M * 0.62),
      at(a - step * 0.13, r + M * 0.5),
      at(a + step * 0.13, r + M * 0.5),
      at(a + step * 0.29, r - M * 0.62),
    ];
    pts.forEach((p, k) => (i || k ? s.lineTo(...p) : s.moveTo(...p)));
  }
  s.closePath();
  if (teeth > 20) {
    const n = 5,
      inner = r * 0.44,
      outer = r * 0.78,
      gap = 0.2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + gap,
        b = ((i + 1) / n) * Math.PI * 2 - gap,
        h = new Path();
      h.absarc(0, 0, outer, a, b, false);
      h.absarc(0, 0, inner, b, a, true);
      h.closePath();
      s.holes.push(h);
    }
  }
  return new ExtrudeGeometry(s, {
    depth: 0.34,
    curveSegments: fine ? 10 : 5,
    bevelEnabled: fine,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 1,
  });
}

/** Software: gears that carry the parts of a business. Lift the loose one and everything behind it stops. */
const make: Make = ({ canvas, box, tier, still }) => {
  const g = open3d(canvas, tier, 26),
    table = new Group(),
    fine = tier !== "soft";
  g.world.add(table);
  const skins = [0, 1, 2, 3].map(() => lacquer("#ffffff", 0.7)),
    pin = lacquer("#1b0a0f", 1);
  const font = getComputedStyle(document.body).fontFamily;
  const names: { t: CanvasTexture; m: MeshBasicMaterial }[] = [];
  const parts = TRAIN.map((t, i) => {
    const r = (t.teeth * M) / 2,
      node = new Group(),
      wheel = new Mesh(outline(t.teeth, fine), skins[t.color]);
    node.add(wheel);
    const hub = new Mesh(new CylinderGeometry(r * 0.3, r * 0.3, 0.5, fine ? 40 : 20), pin);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = 0.2;
    node.add(hub);
    if (t.name) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 160;
      const x = c.getContext("2d")!;
      x.font = `800 84px ${font}`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      const w = Math.min(500, x.measureText(t.name).width + 64);
      x.fillStyle = "#1b0a0f";
      x.fillRect(256 - w / 2, 16, w, 128);
      x.fillStyle = "#e6ebec";
      x.fillText(t.name, 256, 84);
      const tex = new CanvasTexture(c);
      tex.colorSpace = SRGBColorSpace;
      const m = new MeshBasicMaterial({ map: tex, transparent: true }),
        plate = new Mesh(new PlaneGeometry(1.5, 0.47), m);
      plate.position.z = 0.475;
      names.push({ t: tex, m });
      node.add(plate);
    }
    let x = 0,
      y = 0;
    if (t.by >= 0) {
      const d = ((TRAIN[t.by].teeth + t.teeth) * M) / 2 + 0.02;
      x = Math.cos(t.way) * d;
      y = Math.sin(t.way) * d;
    }
    table.add(node);
    return { ...t, i, r, node, wheel, x, y, turn: 0 };
  });
  parts.forEach((p) => {
    if (p.by >= 0) {
      p.x += parts[p.by].x;
      p.y += parts[p.by].y;
    }
    p.node.position.set(p.x, p.y, 0);
  });
  /** Is this gear moved through the loose one? */
  const behind = (i: number): boolean => i === LOOSE || (i > 0 && behind(TRAIN[i].by));
  const paint = () => {
    const c = isLight() ? COLORS.light : COLORS.dark;
    skins.forEach((s: ShaderMaterial, i) => s.uniforms.uColor.value.set(c[i]));
  };
  paint();
  const theme = onTheme(() => {
    paint();
    if (still) g.draw();
  });

  let up = still ? 0 : 1,
    lifted = !still,
    fall = 0,
    clock = 0,
    speed = still ? 0 : 0.5,
    slow = 0,
    main = 0.12,
    rest = 0,
    shake = 0,
    touched = false,
    leanX = 0,
    leanY = 0;
  const ray = new Raycaster();
  const press = (x: number, y: number) => {
    ray.setFromCamera(
      new Vector2((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2),
      g.camera,
    );
    const hit = ray.intersectObject(table, true)[0];
    if (!hit) return;
    touched = true;
    if (hit.object.parent === parts[LOOSE].node) lifted = !lifted;
    else speed = Math.min(5, speed + 1.6);
    if (still) {
      up = lifted ? 1 : 0;
      lay();
      g.draw();
    }
  };
  const hand = pointer(box, canvas, press);

  function lay() {
    for (const p of parts) {
      const a = behind(p.i) ? rest : main;
      if (p.by < 0) p.turn = a;
      else {
        const d = parts[p.by],
          n = d.teeth / p.teeth;
        // Teeth of one stand in the gaps of the other.
        p.turn = p.way + Math.PI + Math.PI / p.teeth - n * (d.turn - p.way);
      }
      p.wheel.rotation.z = p.turn;
    }
    const l = parts[LOOSE].node;
    l.position.z = up * 1.5;
    l.rotation.set(up * -0.22, up * 0.3, 0);
    table.rotation.set(-0.62 + leanY, 0.3 + leanX, 0.1);
    table.position.z = -shake * 0.12;
  }
  return {
    size(w, h, dpr) {
      g.size(w, h, dpr);
      const tall = w < h * 0.95,
        fit = tall ? 8.6 / Math.min(1, Math.max(0.63, w / h)) : 8.3;
      g.camera.position.set(0, 0, fit / 2 / Math.tan((26 * Math.PI) / 360));
      table.position.set(tall ? -1.6 : -0.6, tall ? 0.4 : 0, 0);
      // On a tall screen the words stand where this gear would turn.
      parts[7].node.visible = !tall;
      g.camera.setViewOffset(w, h, tall ? 0 : -w * 0.235, tall ? h * 0.215 : 0, w, h);
      lay();
    },
    frame(dt) {
      clock += dt;
      if (!touched && lifted && clock > 1.9) lifted = false;
      if (lifted) {
        fall = 0;
        up = damp(up, 1, 7, dt);
      } else if (up > 0) {
        fall += 26 * dt;
        up -= fall * dt;
        if (up <= 0) {
          up = 0;
          shake = 1;
          speed = 2.4;
        }
      }
      shake = damp(shake, 0, 12, dt);
      speed = damp(speed, 0.5, 1.1, dt);
      // Behind the loose gear things only move while it is in its place.
      slow = damp(slow, up < 0.08 ? 1 : 0, up < 0.08 ? 5 : 2.2, dt);
      main += speed * dt;
      rest += speed * dt * slow;
      // The teeth have to meet again, so the second half catches up to the nearest tooth.
      if (up === 0) {
        const tooth = (Math.PI * 2) / TRAIN[0].teeth,
          off = ((((main - rest) % tooth) + tooth * 1.5) % tooth) - tooth / 2;
        rest += off * Math.min(1, dt * 14);
      }
      const p = hand.p;
      leanX = damp(leanX, p.on ? (p.x / canvas.clientWidth - 0.5) * 0.22 : 0, 3, dt);
      leanY = damp(leanY, p.on ? (p.y / canvas.clientHeight - 0.5) * 0.16 : 0, 3, dt);
      lay();
      g.draw();
    },
    end() {
      hand.end();
      theme();
      parts.forEach((p) => p.node.traverse((o) => (o as Mesh).geometry?.dispose()));
      [...skins, pin].forEach((s) => s.dispose());
      names.forEach((n) => {
        n.t.dispose();
        n.m.dispose();
      });
      g.renderer.dispose();
    },
  };
};
export default make;
