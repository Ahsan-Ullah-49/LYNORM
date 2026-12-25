import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { serviceColors } from "@/content/service-colors";
import { SIGNS } from "@/three/signs";
import { lacquer, open3d } from "./gl";
import { damp, pointer, type Make } from "./play";

/** The places in the machine: middle of the box, its width and its height. Two, two and three in a row. */
const PLACES = [
  [-1.62, 1.78, 1.36, 1.24],
  [0.02, 1.78, 1.36, 1.24],
  [-1.62, 0.12, 1.36, 1.24],
  [0.02, 0.12, 1.36, 1.24],
  [-1.92, -1.36, 0.92, 0.98],
  [-0.82, -1.36, 0.92, 0.98],
  [0.28, -1.36, 0.92, 0.98],
];
const SHELF = 0.74,
  FLOOR = -3.08;
/** What a letter in signs.ts looks like on a box */
const INK: Record<string, string> = {
  "#": "#8b2438",
  "-": "#7db0d4",
  o: "#e6ebec",
  "=": "#3b0a16",
  "*": "#f24424",
  e: "#7db0d4",
};

/** Services: a vending machine with the seven services. A press on a box or its number drops it into the tray. */
const make: Make = ({ canvas, box, tier, still }) => {
  const g = open3d(canvas, tier, 24),
    all = new Group(),
    names = JSON.parse(box.querySelector<HTMLElement>("[data-items]")!.dataset.items!) as {
      slug: string;
      name: string;
    }[],
    font = getComputedStyle(document.body).fontFamily,
    trash: { dispose: () => void }[] = [];
  g.world.add(all);
  const keepIt = <T extends { dispose: () => void }>(t: T) => (trash.push(t), t);
  const red = keepIt(lacquer("#f24424", 0.9)),
    dark = keepIt(lacquer("#26050c", 0.5)),
    deep = keepIt(lacquer("#4b1020", 0.5)),
    pale = keepIt(lacquer("#cfe3f2", 0.8)),
    steel = keepIt(lacquer("#9fb8ca", 1));
  const slab = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: ReturnType<typeof lacquer>,
    into: Group = all,
  ) => {
    const s = new Mesh(keepIt(new BoxGeometry(w, h, d)), m);
    s.position.set(x, y, z);
    into.add(s);
    return s;
  };
  const print = (
    w: number,
    h: number,
    draw: (x: CanvasRenderingContext2D, w: number, h: number) => void,
  ) => {
    const c = document.createElement("canvas"),
      k = tier === "full" ? 260 : 190;
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    draw(c.getContext("2d")!, c.width, c.height);
    const t = keepIt(new CanvasTexture(c));
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    const m = new Mesh(keepIt(new PlaneGeometry(w, h)), keepIt(new MeshBasicMaterial({ map: t })));
    return m;
  };

  // The cabinet: back, sides, top, base, the panel on the right, shelves, and the mouth at the bottom
  slab(5, 7.1, 0.16, 0, 0, -1.1, deep);
  slab(0.24, 7.1, 2.3, -2.62, 0, 0, red);
  slab(0.24, 7.1, 2.3, 2.62, 0, 0, red);
  slab(5.48, 0.86, 2.3, 0, 3.55, 0, red);
  slab(5.48, 0.42, 2.3, 0, -3.62, 0, red);
  slab(1.36, 5.9, 2.2, 1.82, 0.16, 0.02, red);
  slab(5, 0.42, 0.2, 0, -2.16, 1.02, red);
  slab(3.7, 0.1, 2, -0.72, 1.06, -0.05, pale);
  slab(3.7, 0.1, 2, -0.72, -0.6, -0.05, pale);
  slab(3.7, 0.1, 2, -0.72, -1.95, -0.05, pale);
  slab(5, 1.2, 0.1, 0, -2.8, -0.9, dark);
  const feet = [-2.1, 2.1].map((x) => slab(0.5, 0.2, 1.8, x, -3.92, 0, dark));
  void feet;
  const brow = print(5, 0.62, (x, w, h) => {
    x.fillStyle = "#f24424";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#2e0610";
    x.font = `850 ${h * 0.78}px ${font}`;
    x.textBaseline = "middle";
    x.fillText("Take one", h * 0.12, h * 0.56);
    x.beginPath();
    x.moveTo(w - h * 0.2, h * 0.16);
    x.lineTo(w - h * 0.2, h * 0.84);
    x.lineTo(w - h * 0.88, h * 0.84);
    x.fill();
  });
  brow.position.set(0, 3.56, 1.16);
  all.add(brow);

  // The flap in front of the tray
  const flap = new Group();
  slab(3.4, 0.86, 0.07, 0, -0.43, 0, dark, flap);
  flap.position.set(-0.7, -2.38, 1.08);
  all.add(flap);

  // The keys
  const keys = names.map((_, i) => {
    const k = new Group(),
      top = print(0.4, 0.4, (x, w, h) => {
        x.fillStyle = "#e6ebec";
        x.fillRect(0, 0, w, h);
        x.fillStyle = "#2e0610";
        x.font = `800 ${h * 0.68}px ${font}`;
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(String(i + 1), w / 2, h * 0.55);
      });
    slab(0.46, 0.46, 0.2, 0, 0, 0, pale, k);
    top.position.z = 0.105;
    k.add(top);
    k.position.set(1.52 + (i % 2) * 0.6, 1.02 - Math.floor(i / 2) * 0.6, 1.18);
    k.userData.i = i;
    all.add(k);
    return k;
  });
  // The small screen over the keys
  const screen = document.createElement("canvas");
  screen.width = 320;
  screen.height = 168;
  const glass = keepIt(new CanvasTexture(screen));
  glass.colorSpace = SRGBColorSpace;
  const show = (a: string, b = "") => {
    const x = screen.getContext("2d")!;
    x.fillStyle = "#1c0308";
    x.fillRect(0, 0, 320, 168);
    x.fillStyle = "#cfe3f2";
    x.font = `760 40px ${font}`;
    x.fillText(a, 22, 74, 276);
    x.fillText(b, 22, 122, 276);
    glass.needsUpdate = true;
  };
  const pane = new Mesh(
    keepIt(new PlaneGeometry(1.14, 0.6)),
    keepIt(new MeshBasicMaterial({ map: glass })),
  );
  pane.position.set(1.82, 2.12, 1.13);
  all.add(pane);
  show("Press a", "number");

  type Item = {
    node: Group;
    coil: Mesh;
    home: Vector3;
    big: number;
    /** 0 waits, 1 moves forward, 2 falls, 3 lies in the tray, 4 comes back from behind */
    mode: number;
    t: number;
    v: number;
    spin: number;
    shake: number;
  };
  const items: Item[] = names.map((s, i) => {
    const [x, y, bw, bh] = PLACES[i],
      [face, ink] = serviceColors[s.slug],
      node = new Group(),
      body = keepIt(lacquer(face, 0.5));
    slab(bw * 0.86, bh, 0.42, 0, 0, 0, body, node);
    const front = print(bw * 0.86, bh, (c, w, h) => {
      c.fillStyle = face;
      c.fillRect(0, 0, w, h);
      const sign = SIGNS[s.slug],
        cells = sign.cells.filter((q) => q.z === 0),
        room = h * 0.62,
        u = Math.min((w * 0.76) / sign.w, (room * 0.86) / sign.h),
        left = (w - sign.w * u) / 2,
        top = (room - sign.h * u) / 2 + h * 0.03;
      for (const q of cells) {
        const own = INK[q.c];
        c.fillStyle = own.toLowerCase() === face.toLowerCase() ? ink : own;
        c.fillRect(left + q.x * u, top + q.y * u, u * 0.93, u * 0.93);
      }
      c.fillStyle = ink;
      c.font = `800 ${h * 0.125}px ${font}`;
      const words = s.name.split(" "),
        lines = words.length > 2 ? [words.slice(0, 2).join(" "), words[2]] : words;
      lines.forEach((l, k) => c.fillText(l, w * 0.08, h * (0.79 + k * 0.135), w * 0.84));
    });
    front.position.z = 0.215;
    node.add(front);
    const home = new Vector3(x, y, -0.02);
    node.position.copy(home);
    node.userData.i = i;
    all.add(node);
    // The coil the box stands in
    const pts: Vector3[] = [];
    for (let k = 0; k <= 60; k++) {
      const a = (k / 60) * Math.PI * 2 * 3.5;
      pts.push(new Vector3(Math.cos(a) * bw * 0.3, Math.sin(a) * bw * 0.3, (k / 60 - 0.5) * 1.86));
    }
    const coil = new Mesh(
      keepIt(new TubeGeometry(new CatmullRomCurve3(pts), tier === "soft" ? 56 : 120, 0.022, 5)),
      steel,
    );
    coil.position.set(x, y - bh / 2 + bw * 0.3 + 0.03, 0);
    all.add(coil);
    return { node, coil, home, big: bh, mode: 0, t: 0, v: 0, spin: 0, shake: 0 };
  });

  let clock = 0,
    rest = 2.1,
    turn = 0,
    order = 0,
    jolt = 0,
    open = 0,
    leanX = 0,
    leanY = 0,
    pushed = -1,
    push = 0,
    queue: number[] = [];
  const tell = (i: number) => box.dispatchEvent(new CustomEvent("vended", { detail: i }));
  const vend = (i: number) => {
    if (items[i].mode) return;
    pushed = i;
    push = 1;
    const n = names[i].name.split(" ");
    show(n.length > 2 ? n.slice(0, 2).join(" ") : n[0], n[n.length > 2 ? 2 : 1] ?? "");
    items[i].mode = 1;
    items[i].t = 0;
    tell(i);
  };
  const want = (e: Event) => {
    const i = (e as CustomEvent<number>).detail;
    if (items[i]) items[i].shake = 1;
    rest = 3.5;
  };
  box.addEventListener("want", want);
  const ray = new Raycaster();
  const find = (px: number, py: number) => {
    ray.setFromCamera(
      new Vector2((px / canvas.clientWidth) * 2 - 1, 1 - (py / canvas.clientHeight) * 2),
      g.camera,
    );
    const hit = ray.intersectObjects([...items.map((i) => i.node), ...keys], true)[0];
    return (hit?.object.parent?.userData.i as number | undefined) ?? -1;
  };
  const hand = pointer(box, canvas, (px, py) => {
    const i = find(px, py);
    if (i < 0) return;
    rest = 5;
    queue = [i];
  });
  return {
    size(w, h, dpr) {
      g.size(w, h, dpr);
      const fit = 8.15 / Math.min(1, (w / h) * 1.36);
      g.camera.position.set(0, 0, fit / 2 / Math.tan((24 * Math.PI) / 360) + 1);
      all.rotation.set(0.07, -0.36, 0);
    },
    frame(dt) {
      clock += dt;
      const p = hand.p;
      if (dt && (rest -= dt) <= 0 && !queue.length) {
        queue.push(order++ % items.length);
        rest = 3.6;
      }
      // One box at a time, as a machine does it
      if (queue.length && !items.some((i) => i.mode === 1 || i.mode === 2)) {
        items.forEach((i) => {
          if (i.mode === 3) {
            i.mode = 4;
            i.t = 0;
          }
        });
        vend(queue.shift()!);
      }
      push = damp(push, 0, 9, dt);
      jolt = damp(jolt, 0, 9, dt);
      keys.forEach((k, i) => (k.position.z = 1.18 - (i === pushed ? push * 0.13 : 0)));
      let lying = false;
      items.forEach((it, i) => {
        const n = it.node;
        it.shake = damp(it.shake, 0, 2.6, dt);
        if (it.mode === 0) {
          n.position.copy(it.home);
          n.rotation.set(0, Math.sin(clock * 34) * it.shake * 0.09, 0);
        } else if (it.mode === 1) {
          it.t += dt / 0.95;
          const t = Math.min(1, it.t);
          it.spin -= dt * 6.6;
          n.position.z = it.home.z + t * SHELF * 1.32;
          n.position.y = it.home.y;
          // It leans over the edge before it goes.
          n.rotation.x = Math.max(0, t - 0.72) * 1.5;
          if (t === 1) {
            it.mode = 2;
            it.v = 0.4;
          }
        } else if (it.mode === 2) {
          it.v += 19 * dt;
          n.position.y -= it.v * dt;
          n.position.z = damp(n.position.z, 0.72, 5, dt);
          n.position.x = damp(n.position.x, -0.7, 6, dt);
          n.rotation.x += dt * 2.6;
          n.rotation.z += dt * (i % 2 ? 1.2 : -1.2);
          if (n.position.y < FLOOR + 0.34) {
            n.position.y = FLOOR + 0.34;
            if (it.v > 2.6) {
              it.v *= -0.3;
              jolt = 1;
            } else it.mode = 3;
          }
        } else if (it.mode === 3) {
          lying = true;
          n.rotation.x = damp(n.rotation.x, -Math.PI / 2 + 1.12, 9, dt);
          n.rotation.z = damp(n.rotation.z, 0, 9, dt);
          n.position.y = damp(n.position.y, FLOOR + it.big * 0.24, 9, dt);
          n.position.z = damp(n.position.z, 1.32, 5, dt);
        } else {
          // A new one slides in from the back.
          it.t += dt / 0.7;
          const t = 1 - (1 - Math.min(1, it.t)) ** 3;
          n.rotation.set(0, 0, 0);
          n.position.set(it.home.x, it.home.y, it.home.z - (1 - t) * 0.8);
          n.scale.setScalar(t);
          if (it.t >= 1) it.mode = 0;
        }
        it.coil.rotation.z = it.spin;
      });
      open = damp(open, lying ? 1 : 0, lying ? 9 : 5, dt);
      flap.rotation.x = -open * 1.25;
      const w = canvas.clientWidth || 1,
        h = canvas.clientHeight || 1;
      leanX = damp(leanX, p.on ? (p.x / w - 0.5) * 0.34 : Math.sin(clock * 0.5) * 0.07, 3, dt);
      leanY = damp(leanY, p.on ? (p.y / h - 0.5) * 0.12 : 0, 3, dt);
      turn = damp(turn, 1, 2.4, dt);
      all.rotation.set(
        0.07 + leanY,
        -0.36 + leanX + (still ? 0 : (1 - turn) * 1.5),
        Math.sin(clock * 60) * jolt * 0.012,
      );
      all.position.y = -jolt * 0.05;
      if (p.on && dt) {
        const i = find(p.x, p.y);
        canvas.style.cursor = i >= 0 ? "pointer" : "";
        if (i >= 0 && items[i].shake < 0.25) items[i].shake = 0.5;
      }
      g.draw();
    },
    end() {
      hand.end();
      box.removeEventListener("want", want);
      trash.forEach((t) => t.dispose());
      g.renderer.dispose();
    },
  };
};
export default make;
