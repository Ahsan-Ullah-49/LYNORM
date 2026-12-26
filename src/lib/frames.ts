import { prefersStill } from "./ui";

/**
 * Calls `run` before every picture the browser draws, but only while `el` is on screen. `dt` is the
 * time since the last call in seconds. With reduced motion it never runs. Returns a function that ends it.
 */
export function frames(el: Element, run: (dt: number, now: number) => void) {
  if (prefersStill()) return () => {};
  let raf = 0,
    last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    run(Math.min(0.05, (now - last) / 1000), now / 1000);
    last = now;
  };
  const io = new IntersectionObserver((seen) => {
    cancelAnimationFrame(raf);
    if (!seen[seen.length - 1].isIntersecting) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  });
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}

/** Where a mouse is over `el`, from -1 to 1 in both directions. It goes back to 0 when the mouse leaves. */
export function lean(el: HTMLElement) {
  const p = { x: 0, y: 0 };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    p.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    p.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  };
  const out = () => {
    p.x = p.y = 0;
  };
  el.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerleave", out);
  return {
    p,
    end() {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", out);
    },
  };
}

/** Moves a value towards a goal at the same speed on every frame rate. */
export const damp = (v: number, to: number, speed: number, dt: number) =>
  v + (to - v) * (1 - Math.exp(-speed * dt));
