import { useEffect, type RefObject } from "react";
import { prefersStill } from "./ui";

/** Uncovers a .stage along 45 degrees when it is reached. Without scripts or motion it is simply visible. */
export function useStage(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    const b = el.getBoundingClientRect();
    if (prefersStill() || b.top < window.innerHeight * 0.7) return;
    el.dataset.set = "false";
    const io = new IntersectionObserver(
      (seen) => {
        const e = seen[seen.length - 1];
        if (e.isIntersecting) {
          el.dataset.set = "true";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -26% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.dataset.set = "true";
    };
  }, [ref]);
}
