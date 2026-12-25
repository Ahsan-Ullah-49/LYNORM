/**
 * Ties an element to the scroll position. One listener serves the whole page.
 *   pin     0 when the element's top meets the top of the screen, 1 when its end is reached (for sticky scenes)
 *   enter   0 when it appears at the bottom, 1 when its top is at 30% of the screen
 *   over    0 when it appears at the bottom, 1 when its top meets the top of the screen
 *   through 0 when it appears, 1 when it has left at the top
 */
export type ScrubMode = "pin" | "enter" | "over" | "through";
type Item = { el: HTMLElement; mode: ScrubMode; run: (p: number) => void; last: number };
const items = new Set<Item>();
let raf = 0,
  bound = false;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Works out the position of every element once per frame. Far away ones skip the exact sum. */
function measure() {
  raf = 0;
  const vh = window.innerHeight;
  // Read everything first, then write, so the browser lays the page out once.
  const next = [...items].map((i) => {
    const r = i.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2)
      return i.last < 0 ? (r.top > 0 ? 0 : 1) : r.top > vh ? 0 : 1;
    if (i.mode === "pin") return clamp(-r.top / Math.max(1, r.height - vh));
    if (i.mode === "enter") return clamp((vh - r.top) / (vh * 0.7));
    if (i.mode === "over") return clamp((vh - r.top) / vh);
    return clamp((vh - r.top) / (vh + r.height));
  });
  let k = 0;
  items.forEach((i) => {
    const p = next[k++];
    if (Math.abs(p - i.last) > 0.0004) {
      i.last = p;
      i.run(p);
    }
  });
}
/** One measurement per frame, however many scroll events arrive. */
const ask = () => {
  if (!raf) raf = requestAnimationFrame(measure);
};

/** Calls `run` with 0 to 1 while the page scrolls. Returns a function that stops it. */
export function scrub(el: HTMLElement, mode: ScrubMode, run: (p: number) => void) {
  const item: Item = { el, mode, run, last: -1 };
  items.add(item);
  if (!bound) {
    bound = true;
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
  }
  ask();
  return () => {
    items.delete(item);
  };
}
