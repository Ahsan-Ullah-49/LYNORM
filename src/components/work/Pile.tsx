"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { projects } from "@/content/projects";
import { liveSites } from "@/content/site";
import { hit, stepBoxes, type Box } from "@/lib/boxes";
import { prefersStill } from "@/lib/ui";

type Pic = { key: string; href: string; src: string; w: number; h: number; big: number };
/** The cover of one project, or nothing if the project was removed. */
const pick = (slug: string): Pic[] => {
  const p = projects.find((x) => x.slug === slug);
  return p
    ? [
        {
          key: p.slug,
          href: `/work/${p.slug}`,
          src: p.cover.src,
          w: p.cover.w,
          h: p.cover.h,
          big: 1,
        },
      ]
    : [];
};
/** The rest falls first, client work last, so it lies on top. */
const pics: Pic[] = [
  ...[
    "paceyard",
    "norrelby",
    "stokkline",
    "long-table",
    "low-tide",
    "brasswick",
    "fennimoor",
    "korrin-tiles",
  ].flatMap(pick),
  ...liveSites.map((s) => ({
    key: s.key,
    href: `#${s.key}`,
    src: `/live/${s.key}-wide-0.webp`,
    w: 1440,
    h: 900,
    big: 1.7,
  })),
];
const DT = 1 / 100;

/**
 * The opening of the Work page: pictures of our work fall in, bounce off the title and pile up. Each one
 * can be picked up and thrown, and a press opens it. The list below holds the same work, so for a reader
 * this is decoration.
 */
export function Pile() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!,
      hero = el.closest<HTMLElement>("section")!,
      cards = [...el.querySelectorAll<HTMLElement>(".pile-card")],
      still = prefersStill();
    let W = 0,
      H = 0,
      list: Box[] = [],
      bodies: Box[] = [],
      raf = 0,
      last = 0,
      left = 0,
      calm = 0,
      on = true,
      gone = false,
      moved = false,
      held: { b: Box; x: number; y: number; px: number; py: number; id: number } | null = null;

    const wall = (x: number, y: number, w: number, h: number): Box => ({
      ...{ x, y, w, h, a: 0, vx: 0, vy: 0, va: 0 },
      fixed: true,
    });
    /** The words are solid, so pictures land on them and slide off. */
    const words = () => {
      const o = el.getBoundingClientRect(),
        range = document.createRange();
      return [...hero.querySelectorAll<HTMLElement>(".wo-title .ml > span, .wo-words .lead")].map(
        (n) => {
          range.selectNodeContents(n);
          const r = range.getBoundingClientRect(),
            line = (n.closest(".ml") ?? n).getBoundingClientRect(),
            title = Boolean(n.closest(".ml")),
            top = line.top + (title ? line.height * 0.12 : -4),
            bottom = line.bottom - (title ? line.height * 0.06 : -4);
          return wall(
            r.left + r.width / 2 - o.left,
            (top + bottom) / 2 - o.top,
            r.width / 2 + 8,
            (bottom - top) / 2,
          );
        },
      );
    };
    const paint = () =>
      bodies.forEach((b, i) => {
        cards[i].style.transform =
          `translate3d(${(b.x - b.w).toFixed(1)}px, ${(b.y - b.h).toFixed(1)}px, 0) rotate(${b.a.toFixed(4)}rad)`;
      });
    const build = () => {
      const nw = el.clientWidth,
        nh = el.clientHeight;
      if (!nw || !nh || (nw === W && Math.abs(nh - H) < 90)) return;
      W = nw;
      H = nh;
      const wide = W >= 900,
        all = words(),
        // On a phone the words are as wide as the screen, so the pictures fall behind them and lie below.
        solid = wide ? all : [],
        // The pictures fill a fixed share of the place that the words leave free.
        room = wide
          ? W * H - all.reduce((s, b) => s + b.w * b.h * 4, 0) * 1.25
          : W * (H - Math.max(0, ...all.map((b) => b.y + b.h)) - 60),
        parts = pics.reduce((s, p) => s + p.big, 0),
        unit = (room * (wide ? 0.42 : 0.62)) / parts;
      bodies = pics.map((p, i) => {
        const k = Math.sqrt((unit * p.big) / (p.w * p.h)),
          r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1,
          w = (p.w * k) / 2,
          h = (p.h * k) / 2;
        cards[i].style.width = `${w * 2}px`;
        cards[i].style.height = `${h * 2}px`;
        return {
          x: wide ? W * (0.56 + r * 0.34) : W * (0.25 + r * 0.5),
          y: -h - H * 0.2 * (i + 0.4),
          a: (r - 0.5) * 1.5,
          vx: 0,
          vy: 0,
          va: (r - 0.5) * 3,
          w,
          h,
        };
      });
      list = [
        wall(W / 2, H + 200, W, 200),
        wall(-200, 0, 200, H * 20),
        wall(W + 200, 0, 200, H * 20),
        ...solid,
        ...bodies,
      ];
      calm = 0;
      if (still) for (let i = 0; i < 900; i++) stepBoxes(list, DT, H * 3);
      paint();
      el.dataset.live = "true";
      wake();
    };
    const step = () => {
      if (held) {
        // The held picture hangs from the pointer by the point where it was taken.
        const { b, x, y, px, py } = held,
          c = Math.cos(b.a),
          s = Math.sin(b.a),
          p = { x: b.x + x * c - y * s, y: b.y + x * s + y * c },
          vx = b.vx - b.va * (p.y - b.y),
          vy = b.vy + b.va * (p.x - b.x),
          m = b.w * b.h * 4,
          top = 5200;
        const wx = Math.max(-top, Math.min(top, (px - p.x) * 22)),
          wy = Math.max(-top, Math.min(top, (py - p.y) * 22));
        hit(b, p, (wx - vx) * m * 0.32, (wy - vy) * m * 0.32);
        b.va *= 0.94;
      }
      stepBoxes(list, DT, H * 3.2);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      left += Math.min(0.05, (now - last) / 1000);
      last = now;
      for (; left > DT; left -= DT) step();
      paint();
      const busy = bodies.some((b) => Math.hypot(b.vx, b.vy) > 9 || Math.abs(b.va) > 0.05);
      calm = busy || held ? 0 : calm + 1;
      // Everything lies still, so nothing has to be drawn until someone comes back.
      if (calm > 40 || !on) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const wake = () => {
      if (still || raf || !on || gone) return;
      calm = 0;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (still || e.button) return;
      moved = false;
      const p = at(e),
        i = cards.findIndex((c) => c.contains(e.target as Node));
      if (i >= 0) {
        const b = bodies[i],
          c = Math.cos(b.a),
          s = Math.sin(b.a),
          dx = p.x - b.x,
          dy = p.y - b.y;
        held = {
          b,
          x: dx * c + dy * s,
          y: -dx * s + dy * c,
          px: p.x,
          py: p.y,
          id: e.pointerId,
        };
      } else if (e.pointerType === "mouse" && !(e.target as Element).closest("a,button")) {
        // A knock on the table: everything near it jumps.
        for (const b of bodies) {
          const dx = b.x - p.x,
            dy = b.y - p.y,
            k = Math.exp(-Math.hypot(dx, dy) / (W * 0.3));
          b.vy -= H * 1.9 * k;
          b.vx += Math.sign(dx) * H * 0.7 * k;
          b.va += (dx > 0 ? 3 : -3) * k;
        }
      }
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      const p = at(e);
      if (Math.hypot(p.x - held.px, p.y - held.py) > 5 || moved) {
        moved = true;
        el.dataset.held = "true";
        held.px = p.x;
        held.py = p.y;
        wake();
      }
    };
    const up = () => {
      held = null;
      delete el.dataset.held;
    };
    // A picture that was thrown is not opened.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const drag = (e: Event) => e.preventDefault();
    hero.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", drag);
    const size = new ResizeObserver(build),
      io = new IntersectionObserver((l) => {
        on = l[l.length - 1].isIntersecting;
        if (on && W) wake();
      });
    document.fonts.ready.then(() => {
      if (gone) return;
      size.observe(el);
      io.observe(el);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      io.disconnect();
      hero.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", drag);
    };
  }, []);
  return (
    <div className="pile" ref={box} aria-hidden>
      {pics.map((p, i) => (
        <Link
          key={p.key}
          href={p.href}
          tabIndex={-1}
          className="pile-card"
          style={{ aspectRatio: `${p.w} / ${p.h}` }}
        >
          <Image
            src={p.src}
            alt=""
            width={p.w}
            height={p.h}
            sizes="(min-width: 900px) 26vw, 44vw"
            quality={80}
            priority={i > pics.length - 3}
          />
        </Link>
      ))}
    </div>
  );
}
