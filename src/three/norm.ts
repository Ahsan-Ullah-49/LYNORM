import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CubicBezierCurve3,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** What he is doing right now. */
export type Mood = "idle" | "listen" | "think" | "talk" | "wave";
/** hide: behind the wall. peek: his face and one hand around it. out: he stands in front of it. seat: in the answer panel, no wall. */
export type Place = "hide" | "peek" | "out" | "seat";
/** Controls for the figure. The picture version in norm-strip.ts answers to the same ones. */
export type Norm = {
  mood: (m: Mood) => void;
  look: (x: number, y: number) => void;
  place: (p: Place) => void;
  run: (on: boolean) => void;
  step: (dt: number, show?: boolean) => void;
  destroy: () => void;
};

/** Color of each part of the model file. */
const COLOR: Record<string, string> = {
  body: "#74182a",
  head: "#cfe3f2",
  panel: "#2b0710",
  eye_left: "#e6ebec",
  smile: "#e6ebec",
  wedge: "#f24424",
  foot_left: "#cfe3f2",
};

// Distances from the wall, in millimeters of the figure
const FAR = 390,
  PEEK = 0,
  OUT = 68,
  HIDE = -92,
  LEAN = 0.36;
type Three = [number, number, number];
/** Where the hand holds the wall and how far its fingers close. */
const GRIP: { x: number; y: number; z: number; along: Three; palm: Three; curl: number } = {
  x: 33,
  y: 24,
  z: 30,
  along: [-1, 0.16, 0.1],
  palm: [-0.1, 0, -1],
  curl: 0.3,
};

/** The figure was designed in millimeters with Z up. Each part keeps its own origin, so joints turn where they really are. */
export async function createNorm(
  canvas: HTMLCanvasElement,
  soft: boolean,
  onReady: () => void,
): Promise<Norm> {
  const buf = await (await fetch("/norm/norm.bin")).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as {
    step: number;
    parts: Record<string, { verts: number; tris: number; pos: number; nor: number; idx: number }>;
  };
  const base = 4 + n;
  const geos: Record<string, BufferGeometry> = {};
  for (const [name, p] of Object.entries(head.parts)) {
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new BufferAttribute(
        Float32Array.from(new Int16Array(buf, base + p.pos, p.verts * 3), (v) => v * head.step),
        3,
      ),
    );
    g.setAttribute(
      "normal",
      new BufferAttribute(new Int8Array(buf, base + p.nor, p.verts * 4), 4, true),
    );
    g.setIndex(new BufferAttribute(new Uint16Array(buf, base + p.idx, p.tris * 3), 1));
    geos[name] = g;
  }

  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    stencil: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.environmentIntensity = 0.2;
  pm.dispose();
  const key = new DirectionalLight("#fff3ea", 1.75);
  key.position.set(-60, 120, 140);
  const rim = new DirectionalLight("#cfe3f2", 0.7);
  rim.position.set(120, 60, -80);
  scene.add(
    new AmbientLight("#fff4f0", 0.16),
    new HemisphereLight("#f3f8ff", "#74182a", 0.55),
    key,
    rim,
  );
  const camera = new PerspectiveCamera(24, 1, 10, 900);

  const mats: MeshStandardMaterial[] = [];
  /** One part of the model file with its own material. The eyes and the smile glow a little. */
  const part = (name: string) => {
    const m = new MeshStandardMaterial({
      color: new Color(COLOR[name]),
      roughness: name === "panel" ? 0.28 : 0.48,
    });
    if (name === "eye_left" || name === "smile") {
      m.emissive.set("#cfe3f2");
      m.emissiveIntensity = 0.55;
    }
    mats.push(m);
    return new Mesh(geos[name], m);
  };
  // Z up in the design, Y up here
  const root = new Group();
  const up = new Group();
  up.rotation.x = -Math.PI / 2;
  root.add(up);
  scene.add(root);
  const body = part("body");
  const neck = new Group();
  neck.position.set(0, 0, 33);
  const skull = part("head");
  // the panel lies flat in its own file and stands up on the face
  const face = new Group();
  face.position.set(0, -22, 26);
  face.rotation.x = Math.PI / 2;
  const eyes = [-11, 11].map((x) => {
    const e = part("eye_left");
    e.position.set(x, 4, 2.2);
    return e;
  });
  const smile = part("smile");
  smile.position.set(0, 0, 2.2);
  face.add(part("panel"), ...eyes, smile);
  const wedge = part("wedge");
  wedge.position.set(-6, 3, 59);
  // The headset: this is someone who answers.
  const add = (
    to: Group,
    geo: BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    glow = 0,
    rough = 0.45,
  ) => {
    const m = new MeshStandardMaterial({ color: new Color(color), roughness: rough });
    if (glow) {
      m.emissive.set(color);
      m.emissiveIntensity = glow;
    }
    mats.push(m);
    geos[`extra${mats.length}`] = geo;
    const mesh = new Mesh(geo, m);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const band = new CatmullRomCurve3([
    v(-38, 3, 30),
    v(-38, 3, 44),
    v(-34, 3, 54),
    v(-24, 3, 58.5),
    v(0, 3, 59),
    v(24, 3, 58.5),
    v(34, 3, 54),
    v(38, 3, 44),
    v(38, 3, 30),
  ]);
  add(neck, new TubeGeometry(band, 60, 2.7, 12), "#74182a", 0, 0, 0);
  for (const s of [-1, 1]) {
    add(neck, new CylinderGeometry(13, 13, 5, 40), "#3b0a16", s * 35.4, 3, 26).rotation.z =
      Math.PI / 2;
    add(neck, new CylinderGeometry(9.6, 11.6, 6, 40), "#f24424", s * 40.4, 3, 26).rotation.z =
      (-s * Math.PI) / 2;
  }
  add(
    neck,
    new TubeGeometry(
      new CatmullRomCurve3([v(39, -6, 18), v(37, -20, 9), v(29, -30, 5), v(19, -33, 5.5)]),
      30,
      1.5,
      10,
    ),
    "#3b0a16",
    0,
    0,
    0,
  );
  add(neck, new SphereGeometry(3.6, 24, 18), "#f24424", 17, -33.4, 5.8).scale.set(1.5, 1, 1);
  for (const s of [-1, 1])
    add(
      face,
      new CylinderGeometry(2.7, 2.7, 0.8, 24),
      "#f24424",
      s * 18.4,
      -5.6,
      3.9,
      0.25,
    ).rotation.x = Math.PI / 2;
  // A small screen on his chest. The bars move while he talks.
  add(up, new RoundedBoxGeometry(23, 3, 15, 4, 1.5), "#2b0710", 0, -16.8, 20, 0, 0.3);
  const bars = [-6, -2, 2, 6].map((x) =>
    add(up, new BoxGeometry(2.2, 1, 1), "#cfe3f2", x, -18.5, 20, 0.6),
  );
  neck.add(skull, face, wedge);

  // Steel hands on steel hoses. A hand is built with its fingers along +Y and its palm toward +Z.
  const stage = new Group();
  scene.add(stage);
  const steel = new MeshStandardMaterial({
    color: new Color("#c3d0da"),
    roughness: 0.3,
    metalness: 0.55,
    envMapIntensity: 3,
  });
  const dark = new MeshStandardMaterial({
    color: new Color("#7f8d99"),
    roughness: 0.4,
    metalness: 0.6,
    envMapIntensity: 2.6,
  });
  const cuff = new MeshStandardMaterial({ color: new Color("#f24424"), roughness: 0.42 });
  mats.push(steel, dark, cuff);
  const shape = {
    palm: new RoundedBoxGeometry(16.5, 14, 7.4, 5, 3.4),
    pad: new RoundedBoxGeometry(11, 7.5, 2, 3, 0.9),
    knuckle: new SphereGeometry(2.25, 14, 10),
    cuff: new CylinderGeometry(6.6, 5.6, 4.6, 26),
    ring: new CylinderGeometry(4.3, 4.3, 3.5, 20),
    gap: new CylinderGeometry(3.4, 3.4, 3.6, 16),
    ball: new SphereGeometry(6, 22, 16),
  };
  Object.assign(geos, shape);
  const mesh = (g: BufferGeometry, m: MeshStandardMaterial, to: Group, x = 0, y = 0, z = 0) => {
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    to.add(o);
    return o;
  };
  /** A finger bone. Bones of the same size share one shape. */
  const bone = (len: number, rad: number) => {
    const k = `bone${len}-${rad}`;
    return (geos[k] ||= new CapsuleGeometry(rad, len, 6, 14));
  };
  type Finger = { joints: Group[]; side: number };
  type Hand = {
    g: Group;
    fingers: Finger[];
    thumb: Group[];
    hose: { m: Mesh; t: number }[];
    ball: Mesh;
    side: number;
    to: Vector3;
    turn: Quaternion;
    curl: number;
    spread: number;
  };
  /** A chain of joints, each one fixed to the end of the one before. */
  const finger = (to: Group, x: number, y: number, z: number, lens: number[], rad: number) => {
    const joints: Group[] = [];
    let at = to,
      oy = y,
      ox = x,
      oz = z;
    for (const len of lens) {
      const j = new Group();
      j.position.set(ox, oy, oz);
      at.add(j);
      joints.push(j);
      mesh(shape.knuckle, dark, j).scale.setScalar(rad / 2.4);
      mesh(bone(len - rad * 1.1, rad), steel, j, 0, len / 2, 0);
      at = j;
      ox = 0;
      oy = len;
      oz = 0;
    }
    return joints;
  };
  const makeHand = (side: number): Hand => {
    const g = new Group();
    mesh(shape.palm, steel, g, 0, 8, 0);
    mesh(shape.pad, dark, g, 0, 7.4, 3.3);
    mesh(shape.pad, cuff, g, 0, 7.6, -3.3).scale.set(0.62, 0.62, 1);
    mesh(shape.cuff, cuff, g, 0, -0.6, 0);
    const fingers = [0, 1, 2, 3].map((i) => ({
      joints: finger(
        g,
        -6 + i * 4,
        14.2 + (i === 1 || i === 2 ? 0.9 : 0),
        0.3,
        [6.2, 5.2, 4.4],
        2.15,
      ),
      side: (i - 1.5) / 1.5,
    }));
    const thumb = finger(g, side * -7, 4.6, 1.6, [6.4, 5.4], 2.4);
    g.scale.setScalar(1.12);
    stage.add(g);
    const hose = Array.from({ length: 15 }, (_, i) => ({
      m: mesh(i % 2 ? shape.gap : shape.ring, i % 2 ? dark : steel, stage),
      t: (i + 0.5) / 15,
    }));
    return {
      g,
      fingers,
      thumb,
      hose,
      ball: mesh(shape.ball, steel, stage),
      side,
      to: v(0, 0, 0),
      turn: new Quaternion(),
      curl: 0.3,
      spread: 0,
    };
  };
  // His right hand is on the left of the picture: it holds the wall. The other one waves.
  const hold = makeHand(-1),
    free = makeHand(1);
  const feet = [-10.5, 10.5].map((x) => {
    const f = part("foot_left");
    f.position.set(x, 0, -11);
    return f;
  });
  up.add(body, neck, ...feet);

  let mood: Mood = "idle",
    since = 0,
    spot: Place = "hide",
    clock = 0;
  let on = false,
    raf = 0,
    last = 0,
    w = 0,
    h = 0,
    dead = false,
    ready = false;
  const aim = { x: 0, y: 0 };
  let ax = 0,
    ay = 0,
    blinkAt = 1.5,
    glance = 0,
    glanceAt = 3,
    near = 0;
  const cur = { yaw: 0, pitch: 0, roll: 0, hop: 0, open: 1, smile: 1, x: -150, lean: 0, grab: 0 };
  let cam = 0,
    cameraWide = 160;

  /** Fits the picture to the canvas. */
  function size() {
    const r = canvas.getBoundingClientRect();
    const W = Math.round(canvas.clientWidth || r.width),
      H = Math.round(canvas.clientHeight || r.height);
    if (!W || !H || (W === w && H === h)) return;
    w = W;
    h = H;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, soft ? 4 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    cameraWide = 2 * FAR * Math.tan((12 * Math.PI) / 180) * camera.aspect;
  }
  /** Moves a towards b at a speed that does not depend on the frame rate. */
  const damp = (a: number, b: number, k: number, dt: number) =>
    a + (b - a) * (1 - Math.exp(-k * dt));

  const X = v(0, 0, 0),
    Y = v(0, 0, 0),
    Z = v(0, 0, 0),
    M = new Matrix4(),
    P = v(0, 0, 0),
    S = v(0, 0, 0),
    A = v(0, 0, 0),
    B = v(0, 0, 0),
    T = v(0, 0, 0),
    UP = v(0, 1, 0);
  /** Turns a hand so its fingers run along (x, y, z) and its palm looks as close to (px, py, pz) as it can. */
  const point = (
    q: Quaternion,
    x: number,
    y: number,
    z: number,
    px: number,
    py: number,
    pz: number,
  ) => {
    Y.set(x, y, z).normalize();
    X.crossVectors(Y, Z.set(px, py, pz)).normalize();
    Z.crossVectors(X, Y).normalize();
    return q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  };
  const curve = new CubicBezierCurve3(S, A, B, T);
  /** Brings a hand to its goal, bends its fingers and lays the hose between shoulder and wrist. */
  function reach(h: Hand, k: number, dt: number) {
    const e = 1 - Math.exp(-k * dt);
    h.g.position.lerp(h.to, e);
    h.g.quaternion.slerp(h.turn, e);
    for (const f of h.fingers)
      f.joints.forEach((j, i) => {
        j.rotation.x = damp(j.rotation.x, h.curl * [0.75, 1.15, 0.85][i], 14, dt);
        if (!i) j.rotation.z = damp(j.rotation.z, -f.side * h.spread, 14, dt);
      });
    h.thumb.forEach((j, i) => {
      j.rotation.x = damp(j.rotation.x, h.curl * [0.5, 0.9][i], 14, dt);
      if (!i) j.rotation.z = damp(j.rotation.z, h.side * (0.95 - h.curl * 0.3), 14, dt);
    });
    // The hose leaves the shoulder sideways and enters the cuff straight.
    root.updateMatrixWorld();
    S.set(h.side * 21, 25, 0).applyMatrix4(root.matrixWorld);
    T.set(0, -2.6, 0).applyQuaternion(h.g.quaternion).add(h.g.position);
    const far = Math.max(12, Math.min(34, S.distanceTo(T) * 0.5));
    A.set(h.side * (21 + far * 0.8), 21, 1).applyMatrix4(root.matrixWorld);
    B.set(0, -far, 0).applyQuaternion(h.g.quaternion).add(T);
    h.ball.position.copy(S);
    for (const b of h.hose) {
      curve.getPoint(b.t, b.m.position);
      b.m.quaternion.setFromUnitVectors(UP, curve.getTangent(b.t, P));
    }
  }

  /** One frame: place, look, mood, blink and hands. */
  function draw(t: number, dt: number, show = true) {
    const s = t - since,
      seat = spot === "seat",
      left = -cameraWide / 2;
    if (t > glanceAt) {
      glance = glance ? 0 : (Math.random() - 0.5) * 1.1;
      glanceAt = t + (glance ? 1.1 : 3.5 + Math.random() * 4);
    }
    if (t > blinkAt + 0.16) blinkAt = t + 2.4 + Math.random() * 3.6;
    near = damp(near, Math.hypot(aim.x, aim.y) > 0.02 ? 1 : 0, 4, dt);
    ax = damp(ax, aim.x, 7, dt);
    ay = damp(ay, aim.y, 7, dt);
    let yaw = ax * 0.75 * near + glance * (1 - near) * (seat ? 0.8 : 0.4),
      pitch = ay * 0.36,
      roll = 0,
      hop = 0,
      open = 1,
      grin = 1;
    const wave = mood === "wave";
    if (mood === "listen") {
      roll = 0.11;
      pitch += 0.05;
    }
    if (mood === "think") {
      yaw = 0.42;
      pitch = -0.2;
      roll = -0.09;
      open = 0.72;
      grin = 0.55;
    }
    if (mood === "talk") {
      pitch += Math.sin(s * 9) * 0.045;
      grin = 1.06 + Math.sin(s * 15) * 0.18;
      if (s > 1.7) set("idle");
    }
    if (wave) {
      roll = -0.09;
      hop = seat || spot === "out" ? Math.max(0, Math.sin(s * 7)) * 2.4 * Math.max(0, 1 - s) : 0;
      grin = 1.18;
      if (s > 2.5) set("idle");
    }
    const wall = spot === "peek" || spot === "out";
    if (!seat) yaw = Math.max(-0.35, Math.min(0.5, yaw * 0.6)) + (spot === "out" ? 0.1 : 0.26);
    // Where he stands, and how far he leans around the wall
    const x = seat ? 0 : left + (spot === "out" ? OUT : spot === "peek" ? PEEK : HIDE),
      lean = spot === "peek" ? LEAN : spot === "hide" ? 0.05 : 0;
    const K = 11,
      slow = spot === "hide" ? 13 : 6.5;
    if (Math.abs(cur.x - x) > 400) cur.x = x;
    cur.x = damp(cur.x, x, slow, dt);
    cur.lean = damp(cur.lean, lean, slow, dt);
    cur.yaw = damp(cur.yaw, yaw, K, dt);
    cur.pitch = damp(cur.pitch, pitch, K, dt);
    cur.roll = damp(cur.roll, roll, K, dt);
    cur.hop = damp(cur.hop, hop, 18, dt);
    cur.open = damp(cur.open, open, 14, dt);
    cur.smile = damp(cur.smile, grin, 14, dt);
    neck.rotation.set(cur.pitch, cur.roll + cur.lean * 0.25, cur.yaw, "ZXY");
    root.rotation.set(0, cur.yaw * 0.24, -cur.lean);
    root.position.set(cur.x, cur.hop + Math.sin(t * 1.9) * 0.5, 0);
    root.updateMatrixWorld();
    // Hands. "at" is a place on his body, the wall is a place in the picture.
    const at = (h: Hand, px: number, py: number, pz: number) =>
      h.to.set(h.side * px, py, pz).applyMatrix4(root.matrixWorld);
    for (const h of [hold, free]) {
      const n = h.side;
      at(h, 33, 8 + Math.sin(t * 1.9 + n) * 0.7, 6);
      point(h.turn, n * 0.16, -1, 0.1, -n * 0.9, 0, 0.45);
      h.curl = 0.42;
      h.spread = 0.03;
      if (mood === "talk") {
        at(h, 37, 13 + Math.sin(s * 6 + n) * 5, 20);
        point(h.turn, n * 0.5, 0.35 + Math.sin(s * 6 + n) * 0.25, 0.9, 0, 1, 0.1);
        h.curl = 0.25;
        h.spread = 0.14;
      }
      if (mood === "listen") {
        at(h, 24, 9, 21);
        point(h.turn, -n * 0.85, 0.35, 0.35, 0, 0.2, -1);
        h.curl = 0.5;
      }
    }
    if (mood === "think") {
      at(free, 25, 31, 27);
      point(free.turn, -0.5, 1, 0.05, -0.3, 0, -1);
      free.curl = 0.95;
    }
    if (wall) {
      hold.to.set(left + GRIP.x, GRIP.y, GRIP.z);
      point(hold.turn, ...GRIP.along, ...GRIP.palm);
      hold.curl = GRIP.curl;
      hold.spread = 0.1;
    }
    // Leaning around the wall, he keeps both hands on it.
    if (spot === "peek" && !wave) {
      free.to.set(left + GRIP.x + 1, GRIP.y - 23, GRIP.z + 4);
      point(free.turn, GRIP.along[0], -0.1, 0.1, ...GRIP.palm);
      free.curl = GRIP.curl;
      free.spread = 0.1;
    }
    if (spot === "hide") {
      hold.to.set(left - 46, GRIP.y, GRIP.z);
      point(hold.turn, ...GRIP.along, ...GRIP.palm);
      hold.curl = 0.1;
    }
    if (wave) {
      const w = Math.sin(s * 10.5);
      at(free, (spot === "peek" ? 47 : 43) + w * 5, spot === "peek" ? 47 : 51, 22);
      point(free.turn, 0.18 + w * 0.42 + (spot === "peek" ? cur.lean : 0), 1, 0.06, 0, -0.06, 1);
      free.curl = 0.06;
      free.spread = 0.2;
    }
    reach(hold, wall ? 17 : 12, dt);
    reach(free, 13, dt);
    const b = Math.abs(t - blinkAt - 0.08);
    const lid = b < 0.08 ? 0.12 + (b / 0.08) * 0.88 : 1;
    eyes.forEach((e) => {
      e.scale.y = Math.min(lid, cur.open);
    });
    smile.scale.set(cur.smile, cur.smile, 1);
    bars.forEach((m, i) => {
      m.scale.z =
        mood === "talk"
          ? 3 + Math.abs(Math.sin(s * 11 + i * 1.3)) * 7
          : mood === "think"
            ? 2 + (Math.floor(s * 6) % 4 === i ? 5 : 0)
            : 3 + Math.sin(t * 2.2 + i * 0.9) * 1.6;
    });
    cam = seat ? damp(cam, 1, 9, dt) : 0;
    camera.position.set(-32 * cam, 57 + 15 * cam, FAR + 26 * cam);
    camera.lookAt(0, 47 + 4 * cam, 0);
    if (show) renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }
  function set(m: Mood) {
    mood = m;
    since = clock;
  }
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    // 30 frames a second is plenty for a figure this small. It saves battery.
    const gap = soft ? 90 : 31;
    if (now - last < gap) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.03);
    last = now;
    size();
    if (w && h) {
      clock += dt;
      draw(clock, dt);
    }
  }
  const run = (v: boolean) => {
    const want = v && !document.hidden && !dead;
    on = v;
    if (want && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
    if (!want && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const seen = () => run(on);
  document.addEventListener("visibilitychange", seen);
  return {
    mood: set,
    look: (x, y) => {
      aim.x = x;
      aim.y = y;
    },
    place: (p) => {
      if ((p === "seat") !== (spot === "seat")) cur.x = p === "seat" ? 0 : -300;
      spot = p;
    },
    run,
    /** For the picture scripts: moves time by hand. */
    step: (dt, show = true) => {
      size();
      clock += dt;
      draw(clock, dt, show);
    },
    destroy() {
      run(false);
      dead = true;
      document.removeEventListener("visibilitychange", seen);
      Object.values(geos).forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
