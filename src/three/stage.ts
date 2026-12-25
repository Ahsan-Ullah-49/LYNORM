import {
  AmbientLight,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Tier } from "@/lib/tier";
import { Flat, hull } from "./flat";

/** Direction the light comes from, seen by the reader. The same as in flat.ts. */
const SUN = new Vector3(-0.413, 0.597, 0.688).normalize();
const FOV = 28;
const STILL = new Quaternion();

/**
 * A small set for scenes made of blocks. A scene places its blocks in its own units and the stage turns
 * the whole set with `seat`, scales it with `unit` and puts its middle at `ox`, `oy` (pixels from the middle).
 * With a graphics card it is drawn with real light, without one by flat.ts.
 */
export class Stage {
  seat = new Quaternion();
  unit = 40;
  ox = 0;
  oy = 0;
  /** Height of the floor that catches shadows, in units. null means no floor. */
  floor: number | null = null;
  w = 1;
  h = 1;
  private dist = 1;
  private n = 0;
  private flat: Flat | null = null;
  private gl: ReturnType<Stage["solid"]> | null = null;
  private v = new Vector3();
  private q = new Quaternion();
  private s = new Vector3();
  private m = new Matrix4();
  /** Blocks of this frame, for the shadows on a plain canvas: place, turn, size. */
  private boxes: { p: Vector3; q: Quaternion; s: Vector3; c: Color }[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    private max: number,
    private tier: Tier,
  ) {
    if (tier === "soft") {
      this.flat = new Flat(canvas, max);
      this.flat.deep = 0.62;
    } else this.gl = this.solid(canvas);
  }
  private solid(canvas: HTMLCanvasElement) {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }),
      scene = new Scene(),
      camera = new PerspectiveCamera(FOV, 1, 20, 12000),
      pm = new PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      rich = this.tier === "full";
    renderer.setClearColor(0, 0);
    scene.environment = pm.fromScene(room, 0.05).texture;
    scene.environmentIntensity = 0.25;
    pm.dispose();
    room.dispose();
    const key = new DirectionalLight("#fff3ea", 2.1);
    key.position.copy(SUN).multiplyScalar(2400);
    scene.add(new AmbientLight("#fff4f0", 0.5), new HemisphereLight("#f3f8ff", "#3b0a16", 0.5));
    scene.add(key, key.target);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.setScalar(rich ? 2048 : 1024);
    key.shadow.normalBias = 1;
    key.shadow.radius = 4;
    const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.03),
      skin = new MeshStandardMaterial({ roughness: 0.62 }),
      mesh = new InstancedMesh(geo, skin, this.max),
      ground = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ opacity: 0.36 }));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    ground.receiveShadow = true;
    scene.add(mesh, ground);
    return { renderer, scene, camera, key, geo, skin, mesh, ground };
  }
  size(w: number, h: number, dpr: number) {
    this.w = w;
    this.h = h;
    this.dist = h / 2 / Math.tan((FOV * Math.PI) / 360);
    this.flat?.resize(w, h, this.dist, dpr);
    if (!this.gl) return;
    const { renderer, camera, key } = this.gl;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = this.dist;
    camera.updateProjectionMatrix();
    const c = key.shadow.camera,
      f = Math.max(w, h) * 0.8;
    c.left = c.bottom = -f;
    c.right = c.top = f;
    c.near = 10;
    c.far = 5600;
    c.updateProjectionMatrix();
  }
  begin() {
    this.n = 0;
    this.flat?.begin();
  }
  /** Adds a block. The color is copied. */
  add(
    x: number,
    y: number,
    z: number,
    q: Quaternion | null,
    sx: number,
    sy: number,
    sz: number,
    c: Color,
  ) {
    if (this.n >= this.max || sx <= 0.004 || sy <= 0.004) return;
    const i = this.n++;
    if (this.flat) {
      const b = (this.boxes[i] ??= {
        p: new Vector3(),
        q: new Quaternion(),
        s: new Vector3(),
        c: new Color(),
      });
      b.p.set(x, y, z);
      b.q.copy(q ?? STILL);
      b.s.set(sx, sy, sz);
      b.c.copy(c);
      return;
    }
    const g = this.gl!;
    this.place(x, y, z);
    this.q.copy(this.seat);
    if (q) this.q.multiply(q);
    this.m.compose(this.v, this.q, this.s.set(sx, sy, sz).multiplyScalar(this.unit));
    g.mesh.setMatrixAt(i, this.m);
    g.mesh.setColorAt(i, c);
  }
  /** Puts a point of the set into the space of the screen. */
  private place(x: number, y: number, z: number) {
    this.v.set(x, y, z).multiplyScalar(this.unit).applyQuaternion(this.seat);
    this.v.x += this.ox;
    this.v.y += this.oy;
    return this.v;
  }
  end() {
    if (this.flat) {
      this.shade();
      for (let i = 0; i < this.n; i++) {
        const b = this.boxes[i],
          v = this.place(b.p.x, b.p.y, b.p.z),
          u = this.unit;
        this.q.copy(this.seat).multiply(b.q);
        this.flat.add(v.x, v.y, v.z, this.q, b.s.x * u, b.s.y * u, b.s.z * u, b.c);
      }
      this.flat.end();
      return;
    }
    const { renderer, scene, camera, mesh, ground } = this.gl!;
    mesh.count = this.n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    ground.visible = this.floor !== null;
    if (this.floor !== null) {
      ground.position.copy(this.place(0, this.floor, 0));
      ground.quaternion
        .copy(this.seat)
        .multiply(this.q.setFromAxisAngle(this.s.set(1, 0, 0), -Math.PI / 2));
      ground.scale.setScalar(Math.max(this.w, this.h) * 4);
    }
    renderer.render(scene, camera);
  }
  /** Shadows on the floor, as flat shapes. */
  private shade() {
    if (this.floor === null) return;
    const l = this.s.copy(SUN).applyQuaternion(this.q.copy(this.seat).invert()),
      lx = l.x / Math.max(0.25, l.y),
      lz = l.z / Math.max(0.25, l.y),
      p = new Vector3(),
      out: [number, number, number][][] = [];
    for (let i = 0; i < this.n; i++) {
      const b = this.boxes[i],
        pts: [number, number][] = [];
      for (let k = 0; k < 8; k++) {
        p.set(k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5)
          .multiply(b.s)
          .applyQuaternion(b.q)
          .add(b.p);
        const up = Math.max(0, p.y - this.floor);
        pts.push([p.x - lx * up, p.z - lz * up]);
      }
      out.push(
        hull(pts).map(([x, z]) => {
          const v = this.place(x, this.floor!, z);
          return [v.x, v.y, v.z];
        }),
      );
    }
    this.flat!.sheets(out, "rgb(16 2 6 / 0.36)");
  }
  /** The point of the set under a point of the canvas, on the plane at height `y`. null when it looks past it. */
  pick(px: number, py: number, y: number) {
    const back = this.q.copy(this.seat).invert(),
      eye = new Vector3(-this.ox, -this.oy, this.dist).applyQuaternion(back),
      ray = new Vector3(px - this.w / 2, this.h / 2 - py, -this.dist).applyQuaternion(back),
      t = (y * this.unit - eye.y) / ray.y;
    if (!(t > 0)) return null;
    return { x: (eye.x + ray.x * t) / this.unit, z: (eye.z + ray.z * t) / this.unit };
  }
  /** Where a point of the set is on the canvas. */
  spot(x: number, y: number, z: number) {
    const v = this.place(x, y, z),
      k = this.dist / Math.max(1, this.dist - v.z);
    return { x: this.w / 2 + v.x * k, y: this.h / 2 - v.y * k, k };
  }
  destroy() {
    if (!this.gl) return;
    const { renderer, scene, geo, skin, ground } = this.gl;
    geo.dispose();
    skin.dispose();
    ground.geometry.dispose();
    (ground.material as ShadowMaterial).dispose();
    scene.environment?.dispose();
    renderer.dispose();
  }
}
