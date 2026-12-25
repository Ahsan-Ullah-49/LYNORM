/** A figure on the screen: the middle of his body and the width of his box. */
export type From = { x: number; y: number; w: number };

/** His box in the panel shows him larger than his box at the wall does. */
const SAME = 0.8;
/** Where the middle of his body is in the panel picture, as a share of the box. */
const MID = { x: 0.48, y: 0.56 };

/**
 * Norm's way between the wall and the top of the panel: he ducks, jumps in an arc, lands and settles.
 * `down` plays the way back. Returns the animation, so a new click can take over.
 */
export function climb(seat: HTMLElement, from: From, down = false) {
  const r = seat.getBoundingClientRect(),
    dx = from.x - (r.left + r.width * MID.x),
    dy = from.y - (r.top + r.height * MID.y),
    small = Math.max(0.5, Math.min(1.7, (from.w * SAME) / r.width)),
    // He never jumps out of the top of the screen.
    high = Math.max(12, Math.min(90, r.top - 6));
  const steps = 26,
    frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        duck = Math.sin(Math.min(1, t / 0.16) * Math.PI),
        fly = Math.min(1, Math.max(0, (t - 0.12) / 0.66)),
        land = Math.max(0, (t - 0.78) / 0.22),
        squash = Math.sin(land * Math.PI) * (1 - land * 0.5);
      const way = fly * fly * (3 - 2 * fly),
        rise = 1 - (1 - fly) ** 1.8,
        x = dx * (1 - way),
        y = dy * (1 - rise) - Math.sin(fly * Math.PI) * high * (0.35 + 0.65 * fly) + duck * 16,
        size = small + (1 - small) * way,
        lean = -9 * (1 - fly) * (t < 0.16 ? t / 0.16 : 1) + Math.sin(fly * Math.PI * 2) * -13;
      const stretch = 1 - duck * 0.13 + Math.sin(fly * Math.PI) * 0.09 - squash * 0.17;
      return {
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${lean.toFixed(1)}deg) scale(${(size * (2 - stretch)).toFixed(3)}, ${(size * stretch).toFixed(3)})`,
      };
    });
  return seat.animate(down ? frames.reverse() : frames, {
    duration: down ? 520 : 980,
    easing: "linear",
    fill: "both",
  });
}
