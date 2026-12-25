"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Shot } from "@/content/projects";
import { prefersStill } from "@/lib/ui";

/** Seconds one tile needs to turn over. */
const TURN = 0.52;

/**
 * Cuts the picture of a project into tiles. Under the pointer they turn over and show the second picture,
 * a press turns the whole wall. Lies over the picture, so without scripts the picture is simply there.
 */
export function Flips({ back, color }: { back: Shot; color: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!,
      canvas = el.querySelector("canvas")!,
      c = canvas.getContext("2d")!,
      front = el.parentElement!.querySelector<HTMLImageElement>("img:not(.flip-back)")!,
      rear = el.querySelector<HTMLImageElement>(".flip-back")!;
    let w = 0,
      h = 0,
      dpr = 1,
      cols = 1,
      rows = 1,
      raf = 0,
      last = 0,
      clock = 0,
      calm = 0,
      base = 0,
      shown = false,
      px = -1,
      py = -1;
    /** One tile: the side it shows, the side it turns to, how far it is and when it starts. */
    let tiles: { now: number; to: number; t: number; at: number; full: boolean; free: number }[] =
      [];
    const size = () => {
      const nw = el.clientWidth,
        nh = el.clientHeight;
      if (!nw || (nw === w && nh === h)) return;
      w = nw;
      h = nh;
      dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const want = Math.max(34, Math.min(92, Math.sqrt((w * h) / 150)));
      cols = Math.round(w / want);
      rows = Math.round(h / (w / cols));
      tiles = Array.from({ length: cols * rows }, () => ({
        now: base,
        to: base,
        t: 1,
        at: 0,
        full: false,
        free: 0,
      }));
      draw();
    };
    /** Draws one tile of a picture, cut the way object-fit: cover would cut it. */
    const put = (
      img: HTMLImageElement,
      x: number,
      y: number,
      tw: number,
      th: number,
      k: number,
    ) => {
      const iw = img.naturalWidth,
        ih = img.naturalHeight,
        s = Math.max(w / iw, h / ih),
        ox = (w - iw * s) / 2,
        oy = (h - ih * s) / 2,
        hh = th * k;
      c.drawImage(
        img,
        (x - ox) / s,
        (y - oy) / s,
        tw / s,
        th / s,
        x - 0.3,
        y + (th - hh) / 2 - 0.3,
        tw + 0.6,
        hh + 0.6,
      );
    };
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const tw = w / cols,
        th = h / rows,
        pics = [front, rear];
      const late: number[] = [];
      tiles.forEach((o, i) => {
        if (o.t < 1 && clock >= o.at) return void late.push(i);
        put(pics[o.now], (i % cols) * tw, Math.floor(i / cols) * th, tw, th, 1);
      });
      for (const i of late) {
        const o = tiles[i],
          x = (i % cols) * tw,
          y = Math.floor(i / cols) * th,
          e = o.t * o.t * (3 - 2 * o.t),
          turn = e * Math.PI * (o.full ? 2 : 1),
          k = Math.cos(turn),
          s = Math.abs(Math.sin(turn)),
          // The first half shows the old side, then the new one. A full turn shows the other side between them.
          img = o.full ? (k < 0 ? 1 - o.now : o.now) : k < 0 ? o.to : o.now;
        c.fillStyle = "#1c0308";
        c.fillRect(x, y, tw, th);
        // The edge of the tile, seen while it stands on its side
        c.fillStyle = color;
        const thick = 9 * s;
        c.fillRect(x, y + (th - Math.abs(k) * th) / 2 - thick / 2, tw, Math.abs(k) * th + thick);
        put(pics[img], x, y - thick * 0.3, tw, th, Math.max(0.01, Math.abs(k)));
        const dark = (turn % Math.PI) / Math.PI < 0.5 ? s * 0.5 : s * 0.12;
        c.fillStyle = `rgb(20 2 8 / ${dark.toFixed(3)})`;
        c.fillRect(x, y + (th - Math.abs(k) * th) / 2 - thick * 0.3, tw, Math.abs(k) * th);
      }
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      let busy = false;
      tiles.forEach((o, i) => {
        if (o.t < 1) {
          busy = true;
          if (clock >= o.at) o.t = Math.min(1, o.t + dt / (o.full ? TURN * 1.7 : TURN));
          if (o.t === 1) {
            o.now = o.to;
            o.full = false;
          }
        } else if (o.now !== base) {
          busy = true;
          // Left alone, a tile turns back.
          if (clock > o.free) flip(i, base, 0);
        }
      });
      draw();
      calm = busy ? 0 : calm + 1;
      if (calm > 4) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const flip = (i: number, to: number, wait: number, full = false) => {
      const o = tiles[i];
      if (!o || o.t < 1 || (o.now === to && !full)) return;
      Object.assign(o, { to: full ? o.now : to, t: 0, at: clock + wait, full });
      wake();
    };
    const touch = (x: number, y: number) => {
      const tw = w / cols,
        reach = tw * 1.15;
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < cols; k++)
          if (Math.hypot((k + 0.5) * tw - x, ((r + 0.5) * h) / rows - y) < reach) {
            const o = tiles[r * cols + k];
            o.free = clock + 1.5 + Math.random() * 0.8;
            flip(r * cols + k, 1 - base, 0);
          }
    };
    const move = (e: PointerEvent) => {
      if (!shown || !rear.naturalWidth) return;
      const r = canvas.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * w,
        y = ((e.clientY - r.top) / r.height) * h;
      // A fast pointer leaves no holes.
      const n = px < 0 ? 1 : Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / (w / cols)));
      for (let i = 1; i <= n; i++)
        touch(px < 0 ? x : px + ((x - px) * i) / n, px < 0 ? y : py + ((y - py) * i) / n);
      px = x;
      py = y;
    };
    const leave = () => {
      px = -1;
    };
    /** A wave over the whole wall, from a point. */
    const wave = (x: number, y: number, full: boolean) => {
      if (!full) base = 1 - base;
      const tw = w / cols;
      tiles.forEach((o, i) => {
        const d = Math.hypot(((i % cols) + 0.5) * tw - x, (Math.floor(i / cols) + 0.5) * tw - y);
        o.free = clock + 3;
        flip(i, base, d / 1500, full);
      });
    };
    const press = (e: MouseEvent) => {
      if (!shown) return;
      const r = canvas.getBoundingClientRect();
      wave(((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h, false);
    };
    let first: ReturnType<typeof setTimeout>;
    const watch = new ResizeObserver(size);
    Promise.all([front.decode(), rear.decode()])
      .then(() => {
        if (gone) return;
        watch.observe(el);
        size();
        shown = true;
        el.dataset.live = "true";
        // Shows once by itself what the picture can do.
        first = setTimeout(() => wave(0, h, true), 900);
      })
      .catch(() => {});
    let gone = false;
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", press);
    return () => {
      gone = true;
      clearTimeout(first);
      cancelAnimationFrame(raf);
      watch.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", press);
    };
  }, [color]);
  return (
    <div className="flips" ref={box} aria-hidden>
      <Image
        className="flip-back"
        src={back.src}
        alt=""
        width={back.w}
        height={back.h}
        sizes="(min-width: 1552px) 1440px, 100vw"
        quality={84}
        loading="eager"
      />
      <canvas />
    </div>
  );
}
