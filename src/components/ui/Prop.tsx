"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";
import type { PropKind } from "@/three/props";

/** One small 3D object in its own box. Until it is ready, or without scripts, the children are shown. */
export function Prop({
  kind,
  className,
  children,
}: {
  kind: PropKind;
  className: string;
  children?: React.ReactNode;
}) {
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
            stop = createProp(canvas.current, el, kind, prefersStill());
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
  }, [kind]);
  return (
    <div ref={box} className={`prop ${className}`} aria-hidden>
      {children}
      <canvas ref={canvas} />
    </div>
  );
}
