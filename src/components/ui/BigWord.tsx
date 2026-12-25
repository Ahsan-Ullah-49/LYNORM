"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";
import { LETTERS } from "./Logo";

/** Size of the word in the logo file. */
const W = 431.76,
  H = 62;
/** A letter goes down to almost nothing, then springs back. */
const SINK = 0.6,
  SPRING = 1.8;
/** Sunrise: time one letter needs, and the wait between a letter and the next one out from the middle. */
const RISE = 1.5,
  STEP = 0.11;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Curves for the letters: even in and out, springing back, and settling. */
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const spring = (t: number) =>
  t >= 1 ? 1 : 1 + 2 ** (-10 * t) * Math.sin(((t - 0.2) * Math.PI * 2) / 0.8);
const settle = (t: number) => 1 - (1 - t) ** 4;
/** Red, green and blue of a CSS color as numbers. */
const rgb = (c: string) => (c.match(/[\d.]+/g) || ["207", "227", "242"]).slice(0, 3).map(Number);

/**
 * One letter: its outline, the squares inside it row by row, its left and right end, and when it
 * was last touched.
 */
type Letter = { path: Path2D; rows: number[][]; from: number; to: number; at: number };
/**
 * The name across the whole footer, set from small squares. It comes up from the bottom line like
 * the sun every time the visitor reaches the end of the page. Squares near the pointer get smaller,
 * and the letter under it sinks away and springs back.
 */
export function BigWord() {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!,
      cv = canvas.current!,
      ctx = cv.getContext("2d");
    if (!ctx) return;
    const still = prefersStill(),
      hot = rgb("rgb(242, 68, 36)");
    const word: Letter[] = LETTERS.map((l) => ({
      path: new Path2D(l.d),
      rows: [],
      from: 0,
      to: 0,
      at: -9,
    }));
    const mid = (word.length - 1) / 2,
      whole = RISE + mid * STEP;
    let w = 0,
      k = 1,
      cell = 8,
      raf = 0,
      seen = false,
      over = -1;
    let sun = still ? whole : -1,
      clock = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      force = 0,
      want = 0,
      last = 0;

    const size = () => {
      const nw = el.clientWidth;
      if (!nw || nw === w) return;
      w = nw;
      k = w / W;
      cell = Math.max(4, w / 170);
      const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(H * k * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const l of word) {
        l.rows = [];
        l.from = w;
        l.to = 0;
        for (let cy = cell / 2 - 1; cy < H * k; cy += cell) {
          const row: number[] = [cy];
          for (let cx = cell / 2; cx < w; cx += cell) {
            const hit = [
              [0, 0],
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ].some(([a, b]) =>
              ctx.isPointInPath(l.path, (cx + a * cell * 0.5) / k, (cy + b * cell * 0.5) / k - 1),
            );
            if (hit) {
              row.push(cx);
              l.from = Math.min(l.from, cx - cell / 2);
              l.to = Math.max(l.to, cx + cell / 2);
            }
          }
          if (row.length > 1) l.rows.push(row);
        }
      }
      draw();
    };
    const draw = () => {
      const s = cv.width / w,
        near = w * 0.12,
        h = H * k;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cool = rgb(getComputedStyle(el).color);
      word.forEach((l, i) => {
        const up = sun < 0 ? 0 : clamp((sun - Math.abs(i - mid) * STEP) / RISE);
        if (!up) return;
        const age = clock - l.at,
          size =
            age < SINK
              ? 1 - 0.95 * inOut(age / SINK)
              : age < SINK + SPRING
                ? 0.05 + 0.95 * spring((age - SINK) / SPRING)
                : 1;
        // It shrinks towards a point low in the letter, so it goes down as well as small.
        const ox = (l.from + l.to) / 2,
          oy = h * 0.8,
          drop = (1 - settle(up)) * h * 1.12;
        const warm = 1 - clamp((up - 0.18) / 0.62);
        ctx.save();
        ctx.setTransform(
          s * size,
          0,
          0,
          s * size,
          s * ox * (1 - size),
          s * (oy * (1 - size) + drop),
        );
        // The outline of the letters stays sharp, whatever the squares inside do.
        ctx.save();
        ctx.scale(k, k);
        ctx.translate(0, 1);
        ctx.clip(l.path);
        ctx.translate(0, -1);
        ctx.scale(1 / k, 1 / k);
        ctx.fillStyle = `rgb(${cool.map((c, n) => Math.round(c + (hot[n] - c) * warm)).join(",")})`;
        for (const row of l.rows) {
          const cy = row[0],
            t = clamp((cy / h - 0.3) / 0.7),
            base = 1.3 - t * 1.1;
          ctx.globalAlpha = 1 - Math.max(0, t - 0.25) * 1.1;
          ctx.beginPath();
          for (let n = 1; n < row.length; n++) {
            const cx = row[n];
            let f = base;
            if (force > 0.01) {
              const d = Math.hypot(cx - x, cy - y) / near;
              if (d < 1) {
                const u = 1 - d * d;
                f *= 1 - u * u * 0.92 * force;
              }
            }
            const q = cell * f;
            if (q > 0.3) ctx.rect(cx - q / 2, cy - q / 2, q, q);
          }
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();
      });
    };
    const step = (now: number) => {
      raf = 0;
      // On a busy page the first frame can carry a time from before the start.
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      clock += dt;
      const e = Math.min(1, dt * 11);
      x += (tx - x) * e;
      y += (ty - y) * e;
      force += (want - force) * Math.min(1, dt * (want ? 9 : 4.5));
      if (sun >= 0) sun = Math.min(whole, sun + dt);
      draw();
      const busy = word.some((l) => clock - l.at < SINK + SPRING);
      if (seen && (busy || (sun >= 0 && sun < whole) || want || force > 0.01))
        raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf && seen && !still) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (force < 0.05) {
        x = tx;
        y = ty;
      }
      const i = word.findIndex((l) => tx >= l.from && tx <= l.to);
      if (i !== over || e.type === "pointerdown") {
        over = i;
        if (i >= 0 && sun > RISE * 0.7 && clock - word[i].at > SINK + SPRING * 0.45)
          word[i].at = clock;
      }
      want = 1;
      wake();
    };
    const rest = () => {
      want = 0;
      over = -1;
      wake();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") rest();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(
      (list) => {
        const v = list[list.length - 1];
        seen = v.isIntersecting;
        if (!seen) {
          want = 0;
          force = 0;
          over = -1;
          if (!still) {
            sun = -1;
            draw();
          }
          return;
        }
        if (sun < 0 && v.intersectionRatio >= 0.4) sun = 0;
        wake();
      },
      { threshold: [0, 0.4, 0.7] },
    );
    io.observe(el);
    el.dataset.live = "true";
    size();
    if (!still) {
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerdown", move);
      el.addEventListener("pointerleave", rest);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", rest);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", rest);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", rest);
    };
  }, []);
  return (
    <div ref={box} className="foot-word" aria-hidden>
      <svg viewBox={`0 -1 ${W} ${H}`}>
        {LETTERS.map((l) => (
          <path key={l.mid} fill="currentColor" d={l.d} />
        ))}
      </svg>
      <canvas ref={canvas} />
    </div>
  );
}
