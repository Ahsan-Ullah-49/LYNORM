import type { Tier } from "@/lib/tier";

/** What every opening scene gets. `box` is its section or frame, `still` is true when nothing may move. */
export type Setup = {
  canvas: HTMLCanvasElement;
  box: HTMLElement;
  tier: Tier;
  still: boolean;
  /** Ask for the plain renderer, when a graphics card fails or is too slow. */
  fail: () => void;
};
/** One opening scene. `frame` returns nothing. `size` runs before the first frame and after each change. */
export type Scene = {
  size: (w: number, h: number, dpr: number) => void;
  frame: (dt: number, clock: number) => void;
  end?: () => void;
};
export type Make = (s: Setup) => Scene;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Moves a value towards a goal at the same speed on every frame rate. */
export const damp = (v: number, to: number, speed: number, dt: number) =>
  v + (to - v) * (1 - Math.exp(-speed * dt));
/** A steady random number from 0 to 1 for each n. */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** True in the light theme. */
export const isLight = () => document.documentElement.dataset.theme === "light";
/** Runs `tell` when the visitor changes the theme. Returns a function that ends it. */
export function onTheme(tell: () => void) {
  const m = new MutationObserver(tell);
  m.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => m.disconnect();
}

/** Keeps a scene moving while it is on screen. Returns a function that removes it. */
export function play(make: Make, setup: Setup) {
  const { canvas, box, tier, still, fail } = setup,
    scene = make(setup);
  let w = 0,
    h = 0,
    raf = 0,
    last = 0,
    clock = 0,
    rest = 0,
    late = 0,
    seen = 0,
    on = false,
    dead = false;
  const size = () => {
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight;
    if (!cw || !ch || (cw === w && ch === h)) return false;
    w = cw;
    h = ch;
    scene.size(w, h, Math.min(tier === "phone" ? 1.75 : 2, Math.max(1, devicePixelRatio || 1)));
    return true;
  };
  const loop = (now: number) => {
    if (dead || !on) return;
    raf = requestAnimationFrame(loop);
    if (now < rest) return;
    const gap = now - last;
    last = now;
    size();
    if (!w) return;
    const t0 = performance.now();
    clock += Math.min(0.06, gap / 1000);
    scene.frame(Math.min(0.06, gap / 1000), clock);
    // Without a graphics card a slow computer gets fewer pictures, never softer ones.
    if (tier === "soft") rest = now + Math.min(40, (performance.now() - t0) * 0.7);
    else if (gap < 200) {
      seen++;
      if (gap > 45) late++;
      if (seen === 60) {
        if (late > 30) {
          fail();
          return;
        }
        seen = late = 0;
      }
    }
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!on || still || dead) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const watch = new ResizeObserver(() => {
    if (size() && (still || !on)) scene.frame(0, clock);
  });
  watch.observe(canvas);
  const io = new IntersectionObserver((l) => {
    on = l[l.length - 1].isIntersecting;
    run();
  });
  io.observe(box);
  const lost = (e: Event) => {
    e.preventDefault();
    if (!dead) fail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  size();
  if (w) scene.frame(0, 0);
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    watch.disconnect();
    io.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    scene.end?.();
  };
}

/** Where the pointer is inside an element, and what it does there. x and y count from the upper left corner. */
export type Pointer = {
  x: number;
  y: number;
  /** Over the element with a mouse, or a finger that is down. */
  on: boolean;
  /** It is a mouse, so it can rest over something without a press. */
  mouse: boolean;
  /** Seconds of the page clock when it last moved. */
  at: number;
};
/** Follows the pointer over `box` and reports presses that are not meant for a link, a button or a field. */
export function pointer(
  box: HTMLElement,
  canvas: HTMLElement,
  press?: (x: number, y: number, touch: boolean) => void,
) {
  const p: Pointer = { x: 0, y: 0, on: false, mouse: false, at: 0 };
  const put = (e: PointerEvent | MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
    p.at = performance.now() / 1000;
  };
  const move = (e: PointerEvent) => {
    put(e);
    p.on = true;
    p.mouse = e.pointerType === "mouse";
  };
  const out = () => {
    p.on = false;
  };
  const up = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") p.on = false;
  };
  const click = (e: MouseEvent) => {
    if ((e.target as Element).closest("a,button,input,label,textarea")) return;
    put(e);
    press?.(p.x, p.y, (e as PointerEvent).pointerType === "touch");
  };
  box.addEventListener("pointermove", move, { passive: true });
  box.addEventListener("pointerdown", move, { passive: true });
  box.addEventListener("pointerleave", out);
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);
  if (press) box.addEventListener("click", click);
  return {
    p,
    end() {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", move);
      box.removeEventListener("pointerleave", out);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("click", click);
    },
  };
}
