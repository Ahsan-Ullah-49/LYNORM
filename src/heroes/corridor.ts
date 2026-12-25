import { Color, Group, Mesh, PlaneGeometry, Raycaster, ShaderMaterial, Vector2 } from "three";
import { open3d, picture } from "./gl";
import { clamp, damp, isLight, onTheme, pointer, rnd, type Make } from "./play";

/** Depth between two pictures on one wall, and how far away they appear. */
const STEP = 1.55,
  DEEP = 9.4;

type Item = {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  z: number;
  wall: number;
  lift: number;
  big: number;
  ratio: number;
  href: string;
  name: string;
  hot: number;
};

/**
 * Work: a passage of pictures. They come out from behind the words and fly past the visitor. The pointer
 * steers, scrolling runs faster, a press opens the picture under the pointer.
 */
const make: Make = ({ canvas, box, tier, still }) => {
  const g = open3d(canvas, tier, 52),
    room = new Group(),
    from = JSON.parse(box.querySelector<HTMLElement>("[data-pics]")!.dataset.pics!) as {
      src: string;
      href: string;
      name: string;
      w: number;
      h: number;
    }[],
    label = box.querySelector<HTMLElement>("[data-label]"),
    ground = new Color();
  g.world.add(room);
  let wide = 1.8,
    speed = 0,
    clock = 0,
    turnX = 0,
    turnY = 0,
    scroll = window.scrollY,
    hot: Item | null = null,
    portrait = false;
  const plane = new PlaneGeometry(1, 1, 14, 1);
  const paint = () => ground.set(isLight() ? "#e6ebec" : "#3b0a16");
  paint();
  // Twelve places on the walls. With more pictures than places a picture changes when it starts again.
  const items: Item[] = from.map((p, i) => {
    const m = new ShaderMaterial({
      uniforms: {
        uMap: { value: null },
        uGround: { value: ground },
        uIn: { value: 0 },
        uHot: { value: 0 },
        uBend: { value: 0 },
        uRatio: { value: p.w / p.h },
      },
      vertexShader: /* glsl */ `
        uniform float uBend;
        varying vec2 vUv;
        varying float vDeep;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += (uv.x - 0.5) * (uv.x - 0.5) * uBend;
          vec4 q = modelViewMatrix * vec4(p, 1.0);
          vDeep = -q.z;
          gl_Position = projectionMatrix * q;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform vec3 uGround;
        uniform float uIn, uHot;
        varying vec2 vUv;
        varying float vDeep;
        void main() {
          vec3 c = texture2D(uMap, vUv).rgb * (1.0 + uHot * 0.12);
          float far = smoothstep(${(DEEP * 0.55).toFixed(2)}, ${(DEEP * 0.97).toFixed(2)}, vDeep);
          c = mix(c, uGround, max(1.0 - uIn, far));
          gl_FragColor = vec4(pow(c, vec3(0.4545)), 1.0);
        }`,
    });
    const mesh = new Mesh(plane, m);
    mesh.visible = false;
    room.add(mesh);
    const it: Item = {
      mesh,
      z: -(i + 0.6) * (STEP / 2),
      wall: i % 2 ? 1 : -1,
      lift: (rnd(i * 3 + 1) - 0.5) * 0.9,
      big: 1,
      ratio: p.w / p.h,
      href: p.href,
      name: p.name,
      hot: 0,
    };
    picture(p.src, (t) => {
      m.uniforms.uMap.value = t;
      mesh.visible = true;
      if (still) {
        m.uniforms.uIn.value = 1;
        lay();
        g.draw();
      }
    });
    return it;
  });
  const long = Math.max(DEEP, (items.length * STEP) / 2);

  const ray = new Raycaster(),
    at = new Vector2();
  /** The picture under a point of the canvas. */
  const find = (x: number, y: number, w: number, h: number) => {
    at.set((x / w) * 2 - 1, 1 - (y / h) * 2);
    ray.setFromCamera(at, g.camera);
    const hit = ray.intersectObjects(
      items.filter((i) => i.mesh.visible && i.z > -DEEP * 0.8).map((i) => i.mesh),
    )[0];
    return hit ? items.find((i) => i.mesh === hit.object)! : null;
  };
  const hand = pointer(box, canvas, (x, y) => {
    const it = find(x, y, canvas.clientWidth, canvas.clientHeight);
    if (it) box.querySelector<HTMLAnchorElement>(`a[href="${it.href}"]`)?.click();
  });
  const theme = onTheme(() => {
    paint();
    if (still) g.draw();
  });

  function lay() {
    for (const it of items) {
      const tall = portrait ? 0.92 : 1.24,
        h = tall * (it.ratio < 1 ? 1.12 : it.ratio > 1.3 ? 0.84 : 1),
        w = h * it.ratio,
        // On a tall screen the pictures hang on the ceiling and the floor as well.
        side = portrait ? 0.62 : wide,
        m = it.mesh;
      m.position.set(
        it.wall * (side + w * 0.16),
        portrait ? it.lift * 3.4 + Math.sign(it.lift) * 0.55 : it.lift * 0.95,
        it.z,
      );
      m.rotation.set(0, -it.wall * (portrait ? 0.5 : 0.86) + it.hot * it.wall * 0.3, 0);
      m.scale.set(w * (1 + it.hot * 0.06), h * (1 + it.hot * 0.06), 1);
      m.material.uniforms.uHot.value = it.hot;
      m.material.uniforms.uBend.value = clamp(speed * 0.05, -0.5, 0.5);
    }
  }
  return {
    size(w, h, dpr) {
      g.size(w, h, dpr);
      portrait = w < h * 0.95;
      wide = clamp((w / h) * 1.02, 0.8, 2.5);
      lay();
    },
    frame(dt) {
      clock += dt;
      const moved = Math.abs(window.scrollY - scroll);
      scroll = window.scrollY;
      const goal = (hot ? 0.12 : 0.85) + clamp(moved * 0.5, 0, 14) + (clock < 1.4 ? 5 : 0);
      speed = damp(speed, goal, goal > speed ? 9 : 3, dt);
      for (const it of items) {
        it.z += speed * dt;
        if (it.z > -0.35) {
          it.z -= long;
          it.lift = (rnd(clock * 13 + it.ratio) - 0.5) * 0.9;
          it.mesh.material.uniforms.uIn.value = 0;
        }
        const u = it.mesh.material.uniforms.uIn;
        if (it.mesh.visible) u.value = Math.min(1, u.value + dt * 1.6);
        it.hot = damp(it.hot, it === hot ? 1 : 0, 9, dt);
      }
      const p = hand.p,
        w = canvas.clientWidth,
        h = canvas.clientHeight;
      turnX = damp(turnX, p.on ? p.x / w - 0.5 : Math.sin(clock * 0.4) * 0.12, 3.2, dt);
      turnY = damp(turnY, p.on ? p.y / h - 0.5 : Math.cos(clock * 0.33) * 0.1, 3.2, dt);
      g.camera.position.set(turnX * 0.5, -turnY * 0.36, 0);
      g.camera.rotation.set(-turnY * 0.14, -turnX * 0.24, -turnX * 0.03);
      lay();
      room.updateMatrixWorld();
      g.camera.updateMatrixWorld();
      const over = p.on && clock > 1.4 && speed < 3 ? find(p.x, p.y, w, h) : null;
      if (over !== hot) {
        hot = over;
        canvas.style.cursor = hot ? "pointer" : "";
        if (label) {
          if (hot) label.textContent = hot.name;
          label.dataset.on = String(!!hot);
        }
      }
      if (label && hot)
        label.style.transform = `translate(${Math.min(p.x + 18, w - 220)}px, ${p.y + 20}px)`;
      g.draw();
    },
    end() {
      hand.end();
      theme();
      items.forEach((i) => {
        i.mesh.material.uniforms.uMap.value?.dispose();
        i.mesh.material.dispose();
      });
      plane.dispose();
      g.renderer.dispose();
    },
  };
};
export default make;
