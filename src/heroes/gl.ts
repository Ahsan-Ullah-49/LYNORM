import {
  Color,
  PerspectiveCamera,
  Scene as World,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from "three";
import type { Tier } from "@/lib/tier";

/** What the 3D openings share: one renderer, one camera and one kind of lacquer. */
export function open3d(canvas: HTMLCanvasElement, tier: Tier, fov = 30) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: tier !== "soft" });
  renderer.setClearColor(0, 0);
  const world = new World(),
    camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  return {
    renderer,
    world,
    camera,
    size(w: number, h: number, dpr: number) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw: () => renderer.render(world, camera),
  };
}

/** Loads a picture. `then` runs once it can be drawn. */
export function picture(src: string, then: (t: Texture) => void) {
  return new TextureLoader().load(src, (t) => {
    t.colorSpace = SRGBColorSpace;
    then(t);
  });
}

/** Smooth lacquer under two tall windows. Works with single and with instanced meshes. */
export function lacquer(color: string, gloss = 1) {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(color) },
      uGloss: { value: gloss },
      uGround: { value: new Color("#1c0308") },
      uNear: { value: 1e6 },
      uFar: { value: 1e7 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN, vP, vC;
      void main() {
        mat4 m = modelMatrix;
        vC = vec3(1.0);
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vC = instanceColor;
        #endif
        vec4 p = m * vec4(position, 1.0);
        vP = p.xyz;
        vN = mat3(m) * normal;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uGround;
      uniform float uGloss, uNear, uFar;
      varying vec3 vN, vP, vC;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP), r = reflect(-v, n);
        float lamp = max(0.0, dot(n, vec3(-0.42, 0.7, 0.577)));
        float rim = max(0.0, dot(n, vec3(0.9, -0.2, 0.38)));
        vec3 c = uColor * vC * (mix(vec3(0.13, 0.11, 0.13), vec3(0.46, 0.46, 0.5), n.y * 0.5 + 0.5)
          + vec3(0.86, 0.81, 0.77) * lamp + vec3(0.1, 0.12, 0.15) * rim);
        float w = smoothstep(0.86, 0.94, dot(r, normalize(vec3(-0.5, 0.62, 0.6))));
        float edge = pow(1.0 - max(0.0, dot(n, v)), 4.0);
        c += (w * 0.34 + edge * 0.16) * uGloss;
        c = mix(c, uGround, smoothstep(uNear, uFar, distance(cameraPosition, vP)));
        gl_FragColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);
      }`,
  });
}
