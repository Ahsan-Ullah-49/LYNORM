"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pickTier, type Tier } from "@/lib/tier";

/** What this file needs from the 3D scene. */
type Handle = { find: () => void; destroy: () => void };

/** One canvas for the whole site. It loads after the page is readable and only where a page asks for it. */
export function World() {
  const box = useRef<HTMLDivElement>(null);
  const world = useRef<Handle | null>(null);
  const loading = useRef(false);
  const path = usePathname();

  // Starts once. After a page change the same scene only reads the new page.
  useEffect(() => {
    if (world.current) {
      world.current.find();
      return;
    }
    if (loading.current || !document.querySelector("[data-world]")) return;
    const tier = pickTier();
    const root = document.documentElement;
    if (!tier) {
      root.dataset.world = "still";
      return;
    }
    let gone = false;
    loading.current = true;
    const start = () => {
      import("@/three/world")
        .then(({ createWorld }) => {
          loading.current = false;
          if (gone || !box.current) return;
          const still = () => {
            root.dataset.world = "still";
            world.current?.destroy();
            world.current = { find() {}, destroy() {} };
          };
          const run = (t: Tier) => {
            // A canvas keeps the kind of drawing it started with, so every start gets a fresh one.
            const canvas = document.createElement("canvas");
            box.current!.replaceChildren(canvas);
            // A graphics card that cannot keep up, or fails, hands over to the plain renderer. It is just as sharp.
            const next = () => {
              world.current?.destroy();
              if (t === "soft") still();
              else run("soft");
            };
            try {
              world.current = createWorld(
                canvas,
                t,
                () => {
                  root.dataset.world = "live";
                },
                next,
              );
              canvas.addEventListener(
                "webglcontextlost",
                (e) => {
                  e.preventDefault();
                  next();
                },
                { once: true },
              );
              world.current.find();
            } catch {
              if (t === "soft") still();
              else run("soft");
            }
          };
          run(tier);
        })
        .catch(() => {
          loading.current = false;
          root.dataset.world = "still";
        });
    };
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    const go = () => idle(start, { timeout: 1200 });
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      gone = true;
      loading.current = false;
      window.removeEventListener("load", go);
    };
  }, [path]);

  useEffect(
    () => () => {
      world.current?.destroy();
      world.current = null;
    },
    [],
  );

  return <div className="world" ref={box} aria-hidden />;
}
