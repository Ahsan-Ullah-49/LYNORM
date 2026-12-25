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
import { ACTS, pose, Spring, type Act, type HandPose, type Mood, type Place } from "./norm-pose";

export type { Act, Mood, Place } from "./norm-pose";
/** Controls for the figure. The picture version in norm-strip.ts answers to the same ones. */
export type Norm = {
  mood: (m: Mood) => void;
  /** For the picture scripts: when he blinks next */
  blink: (at: number) => void;
  look: (x: number, y: number) => void;
  place: (p: Place) => void;
  /** One of his small performances, now */
  act: (a: Act) => void;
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

/** Distance of the camera, in millimeters of the figure */
const FAR = 390;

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
    /** Three springs for the place of the hand */
    pull: [Spring, Spring, Spring];
    to: Vector3;
    turn: Quaternion;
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
      pull: [new Spring(0, 4.2, 0.68), new Spring(0, 4.2, 0.62), new Spring(0, 4.2, 0.74)],
      to: v(0, 0, 0),
      turn: new Quaternion(),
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
    act: Act | null = null,
    lastAct: Act | null = null,
    since = 0,
    came = 0,
    began = 0,
    nextAct = 5,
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
  let blinkAt = 1.5,
    twice = false,
    near = 0;
  // Every part has its own weight: the eyes jump, the head follows, the body leans, the hat comes last.
  const on3 = (hz: number, d: number, x = 0) => new Spring(x, hz, d);
  const go = {
    x: on3(2.3, 0.66, -150),
    y: on3(5, 0.55),
    lean: on3(2, 0.56),
    headLean: on3(1.6, 0.5),
    yaw: on3(2.7, 0.72),
    pitch: on3(3, 0.62),
    roll: on3(2.4, 0.52),
    gx: on3(9, 0.9),
    gy: on3(9, 0.9),
    left: on3(11, 0.95, 1),
    right: on3(11, 0.95, 1),
    wide: on3(7, 0.6, 1),
    grin: on3(6, 0.6, 1),
    mouth: on3(13, 0.9),
    hat: on3(3.3, 0.24),
    hatUp: on3(6, 0.6),
    tall: on3(5.4, 0.42, 1),
    feet: on3(3, 0.5),
  };
  /** The picture scripts choose his acts themselves. */
  let wild = true;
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
  /** The wall is the left edge of the picture. */
  const cameraX = () => -cameraWide / 2;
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
  function reach(h: Hand, p: HandPose, firm: number, dt: number) {
    if (p.wall) h.to.set(-cameraWide / 2 + p.at[0], p.at[1], p.at[2]);
    else h.to.set(h.side * p.at[0], p.at[1], p.at[2]).applyMatrix4(root.matrixWorld);
    point(h.turn, ...p.along, ...p.palm);
    h.g.position.set(
      h.pull[0].to(h.to.x, dt, firm),
      h.pull[1].to(h.to.y, dt, firm),
      h.pull[2].to(h.to.z, dt, firm),
    );
    h.g.quaternion.slerp(h.turn, 1 - Math.exp(-firm * 3.6 * dt));
    h.fingers.forEach((f, n) => {
      const bend = p.curl + p.each[h.side > 0 ? n : 3 - n];
      f.joints.forEach((j, i) => {
        // The tips come a little later than the knuckles.
        j.rotation.x = damp(j.rotation.x, bend * [0.75, 1.15, 0.85][i], 24 - i * 5, dt);
        if (!i) j.rotation.z = damp(j.rotation.z, -f.side * p.spread, 14, dt);
      });
    });
    h.thumb.forEach((j, i) => {
      j.rotation.x = damp(j.rotation.x, p.curl * [0.5, 0.9][i], 14, dt);
      if (!i) j.rotation.z = damp(j.rotation.z, h.side * (0.95 - p.curl * 0.3), 14, dt);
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

  /** Picks what he does next while nobody asks for anything. */
  function idle(t: number) {
    if (act && t - began > ACTS[act].time) {
      act = null;
      nextAct = t + 2.4 + Math.random() * 3.6;
    }
    if (act || mood !== "idle" || t < nextAct || spot === "hide" || t - came < 2.2) return;
    const all = (Object.keys(ACTS) as Act[]).filter(
      (a) => ACTS[a].at.includes(spot) && a !== lastAct,
    );
    act = lastAct = all[Math.floor(Math.random() * all.length)];
    began = t;
  }

  /** One frame: the pose of this moment, brought to life by the springs. */
  function draw(t: number, dt: number, show = true) {
    const seat = spot === "seat";
    if (wild) idle(t);
    const { p, over } = pose({
      place: spot,
      mood,
      act,
      t,
      placed: t - came,
      felt: t - since,
      acted: t - began,
      steady: !wild,
    });
    if (over) set("idle");
    // The pointer: his eyes find it at once, his head turns to it, unless he is busy.
    const free3 = act && act !== "drum" ? 0.25 : mood === "think" ? 0 : 1;
    near = damp(near, Math.hypot(aim.x, aim.y) > 0.02 ? 1 : 0, 4, dt);
    const lx = aim.x * near * free3,
      ly = aim.y * near * free3;
    p.gx = Math.max(-1, Math.min(1, p.gx + lx * 1.5));
    p.gy = Math.max(-1, Math.min(1, p.gy + ly * 1.4));
    p.yaw += lx * (seat ? 0.6 : 0.34);
    p.pitch += ly * 0.3;
    if (!seat) p.yaw = Math.max(-0.3, Math.min(0.62, p.yaw));
    if (t > blinkAt + 0.16) {
      twice = !twice && Math.random() < 0.28;
      blinkAt = t + (twice ? 0.14 : 2 + Math.random() * 3.4);
    }
    if (Math.abs(go.x.x - cameraX() - p.x) > 400) go.x.set(cameraX() + p.x);
    const hidden = spot === "hide";
    go.x.to((seat ? 0 : cameraX()) + p.x, dt, hidden ? 3.4 : undefined);
    go.lean.to(p.lean, dt, hidden ? 3.4 : undefined);
    go.headLean.to(p.lean, dt);
    for (const k of ["y", "yaw", "pitch", "roll", "gx", "gy", "left", "right"] as const)
      go[k].to(p[k], dt);
    for (const k of ["wide", "grin", "mouth", "hatUp", "tall", "feet"] as const) go[k].to(p[k], dt);
    // The hat is loose: it swings against every move of the head.
    go.hat.to(p.hat - go.roll.v * 0.05 - go.lean.v * 0.05 + go.y.v * 0.0016, dt);

    // The head keeps upright for a moment longer than the body, that is what gives him weight.
    neck.rotation.set(
      go.pitch.x,
      go.roll.x + go.headLean.x * 0.25 + (go.lean.x - go.headLean.x) * -0.55,
      go.yaw.x,
      "ZXY",
    );
    root.rotation.set(0, go.yaw.x * 0.24, -go.lean.x);
    root.position.set(go.x.x, go.y.x, 0);
    const tall = go.tall.x,
      thick = 1 / Math.sqrt(tall);
    root.scale.set(thick, tall, thick);
    root.updateMatrixWorld();
    const firm = act === "knock" || act === "drum" ? 7 : mood === "wave" ? 5 : 4.2;
    reach(hold, p.hold, p.hold.wall ? 5.4 : firm, dt);
    reach(free, p.free, firm, dt);

    const b = Math.abs(t - blinkAt - 0.08),
      lid = b < 0.08 ? 0.08 + (b / 0.08) * 0.92 : 1;
    eyes.forEach((e, i) => {
      const open = Math.max(0.07, Math.min(lid, i ? go.right.x : go.left.x)),
        big = go.wide.x;
      e.position.set((i ? 11 : -11) + go.gx.x * 2.7, 4 - go.gy.x * 2.1, 2.2);
      // An eye that closes gets a little wider, as a soft thing does.
      e.scale.set(big * (1 + (1 - open) * 0.16), big * open, 1);
    });
    const mouth = Math.max(0, go.mouth.x);
    smile.position.set(go.gx.x * 1.1, -go.gy.x * 0.9, 2.2);
    smile.scale.set(go.grin.x * (1 - mouth * 0.14), go.grin.x * (1 + mouth * 0.75), 1);
    wedge.rotation.set(go.hat.x * 0.5, go.hat.x, 0);
    wedge.position.set(-6, 3, 59 + Math.max(0, go.hatUp.x));
    feet.forEach((f, i) => {
      f.rotation.x = (i ? 1 : -1) * go.feet.x;
    });
    const talking = mood === "talk" || (act === "call" && mouth > 0.1),
      s = t - since;
    bars.forEach((m, i) => {
      m.scale.z = damp(
        m.scale.z,
        talking
          ? 3 + Math.abs(Math.sin(t * 11 + i * 1.3)) * 7
          : mood === "think"
            ? 2 + (Math.floor(s * 6) % 4 === i ? 5 : 0)
            : 3 + Math.sin(t * 2.2 + i * 0.9) * 1.6,
        22,
        dt,
      );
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
    act = null;
    nextAct = clock + 2.6 + Math.random() * 3;
  }
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    // At rest 30 frames a second are plenty and save battery. When he moves, he gets them all.
    const busy = act || mood !== "idle" || clock - came < 2 || Math.abs(go.yaw.v) > 0.1,
      gap = soft ? 90 : busy ? 0 : 31;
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
      if (p === spot) return;
      if ((p === "seat") !== (spot === "seat")) go.x.set(p === "seat" ? 0 : -300);
      // Going back to lean on the wall he skips the careful first look.
      came = p === "peek" && spot === "out" ? clock - 1.2 : clock;
      spot = p;
      act = null;
      if (p === "hide") mood = "idle";
    },
    run,
    blink: (at) => {
      blinkAt = clock + at;
    },
    act: (a) => {
      act = lastAct = a;
      began = clock;
    },
    /** For the picture scripts: moves time by hand. */
    step: (dt, show = true) => {
      wild = false;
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
