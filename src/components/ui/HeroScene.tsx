"use client";
import { useEffect, useRef } from "react";
import { pickTier, type Tier } from "@/lib/tier";
import type { Make } from "@/heroes/play";

/** The opening scenes. Each file loads only on the page that shows it. */
const scenes = {
  jacks: () => import("@/heroes/jacks"),
  type: () => import("@/heroes/type"),
  eyes: () => import("@/heroes/eyes"),
  dominoes: () => import("@/heroes/dominoes"),
  runaway: () => import("@/heroes/runaway"),
  mind: () => import("@/heroes/mind"),
  film: () => import("@/heroes/film"),
  wall: () => import("@/heroes/wall"),
  system: () => import("@/heroes/system"),
  cube: () => import("@/heroes/cube"),
  streams: () => import("@/heroes/streams"),
  outline: () => import("@/heroes/outline"),
} satisfies Record<string, () => Promise<{ default: Make }>>;

/**
 * The moving picture of a page opening. It reacts to the pointer anywhere in the closest [data-hero].
 * With reduced motion it is drawn once and stands still.
 */
export function HeroScene({ kind, className }: { kind: keyof typeof scenes; className: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!,
      hero = el.closest<HTMLElement>("[data-hero]") ?? el;
    let stop = () => {},
      gone = false;
    const tier = pickTier();
    Promise.all([scenes[kind](), import("@/heroes/play")])
      .then(([{ default: make }, { play }]) => {
        const start = (t: Tier) => {
          if (gone) return;
          stop();
          // A canvas keeps the kind of drawing it started with, so every start gets a fresh one.
          const canvas = document.createElement("canvas");
          el.replaceChildren(canvas);
          const setup = { canvas, box: hero, tier: t, still: !tier, fail: () => start("soft") };
          try {
            stop = play(make, setup);
          } catch {
            stop = () => {};
            if (t !== "soft") return start("soft");
          }
          hero.dataset.live = "true";
        };
        start(tier ?? "soft");
      })
      .catch(() => {});
    return () => {
      gone = true;
      stop();
    };
  }, [kind]);
  return <div ref={box} className={`hs ${className}`} aria-hidden />;
}
