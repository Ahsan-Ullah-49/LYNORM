"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";

/** The two people at their desk, in 3D and in their own box. */
export function Desk({ className }: { className: string }) {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!;
    let stop = () => {},
      gone = false;
    const io = new IntersectionObserver(
      (seen) => {
        const e = seen[seen.length - 1];
        if (!e.isIntersecting) return;
        io.disconnect();
        import("@/three/props")
          .then(({ createProp }) => {
            if (gone || !canvas.current) return;
            stop = createProp(canvas.current, el, prefersStill());
            el.dataset.live = "true";
          })
          .catch(() => {});
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      stop();
    };
  }, []);
  return (
    <div ref={box} className={`prop ${className}`} aria-hidden>
      <canvas ref={canvas} />
    </div>
  );
}
