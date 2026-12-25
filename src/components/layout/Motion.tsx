"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scrub, type ScrubMode } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";

/**
 * One owner for scroll and entrances. Pages mark their parts with data attributes:
 *   data-lines  heading, lines rise from behind an edge
 *   data-cut    image or video, uncovered along 45 degrees
 *   data-rows   list, divider draws first and the text sets
 *   data-scrub="enter|through|pin"  writes the scroll position into --p, the styles do the rest
 *   data-ground="deep|oxide"  transparent section over the 3D world, sets the page color
 * Everything is readable without this file.
 */
export function Motion() {
  const path = usePathname();

  // Smooth scroll for the mouse, the trackpad and the finger.
  useEffect(() => {
    if (prefersStill()) return;
    let dead = false;
    let stop = () => {};
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (dead) return;
        const lenis = new Lenis({
          autoRaf: false,
          lerp: 0.11,
          syncTouch: true,
          syncTouchLerp: 0.085,
          touchInertiaExponent: 1.75,
          anchors: { offset: -90 },
        });
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.registerPlugin(ScrollTrigger);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        lenis.on("scroll", ScrollTrigger.update);
        const lock = (e: Event) =>
          (e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start();
        const top = () => lenis.scrollTo(0, { immediate: true, force: true });
        window.addEventListener("lynorm:lock", lock);
        window.addEventListener("lynorm:top", top);
        const to = (e: Event) => {
          const d = (e as CustomEvent<{ y: number }>).detail;
          lenis.scrollTo(d.y, { duration: 1.1 });
        };
        window.addEventListener("lynorm:to", to);
        document.documentElement.dataset.smooth = "on";
        stop = () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("lynorm:to", to);
          delete document.documentElement.dataset.smooth;
          window.removeEventListener("lynorm:lock", lock);
          window.removeEventListener("lynorm:top", top);
          lenis.destroy();
        };
      },
    );
    return () => {
      dead = true;
      stop();
    };
  }, []);

  // Solid plates lean towards the pointer, or towards the finger while it is down.
  useEffect(() => {
    if (prefersStill()) return;
    let held: HTMLElement | null = null;
    const rest = () => {
      held?.style.removeProperty("--rx");
      held?.style.removeProperty("--ry");
      held = null;
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== held) {
        rest();
        held = el;
      }
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty(
        "--ry",
        `${(((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2)}deg`,
      );
      el.style.setProperty(
        "--rx",
        `${((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2)}deg`,
      );
    };
    const end = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") rest();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      rest();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, []);

  // Page color, scroll positions and entrances. Set up again for every page.
  useEffect(() => {
    let dead = false;
    let stop = () => {};

    // Page color follows the section in the middle of the screen.
    const grounds = [...document.querySelectorAll<HTMLElement>("[data-ground]")];
    const watch = new IntersectionObserver(
      (list) => {
        list.forEach((e) => {
          if (e.isIntersecting)
            document.body.dataset.tone = (e.target as HTMLElement).dataset.ground;
        });
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.body.dataset.tone = grounds[0]?.dataset.ground || "deep";
    grounds.forEach((g) => watch.observe(g));

    const offs = prefersStill()
      ? []
      : [...document.querySelectorAll<HTMLElement>("[data-scrub]")].map((el) =>
          scrub(el, el.dataset.scrub as ScrubMode, (p) =>
            el.style.setProperty("--p", p.toFixed(4)),
          ),
        );

    if (!prefersStill()) {
      Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
        import("gsap/CustomEase"),
        document.fonts.ready,
      ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }, { CustomEase }]) => {
        if (dead) return;
        gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
        const drop = CustomEase.create("drop", "0.16,0.84,0.24,1");
        const set = CustomEase.create("set", "0.76,0,0.12,1");
        // What is already on screen when the page opens stays as it is, so nothing flashes.
        const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
        const ctx = gsap.context(() => {
          gsap.utils
            .toArray<HTMLElement>("[data-lines]")
            .filter(below)
            .forEach((el) => {
              SplitText.create(el, {
                type: "lines",
                mask: "lines",
                linesClass: "split-line",
                autoSplit: true,
                // Without these two, a no-break space counts as a place to break.
                reduceWhiteSpace: false,
                wordDelimiter: " ",
                onSplit: (s) =>
                  gsap.from(s.lines, {
                    yPercent: 112,
                    duration: 0.9,
                    ease: drop,
                    stagger: 0.08,
                    scrollTrigger: { trigger: el, start: "top 86%", once: true },
                  }),
              });
            });
          gsap.utils
            .toArray<HTMLElement>("[data-cut]")
            .filter(below)
            .forEach((el) => {
              gsap.fromTo(
                el,
                { clipPath: "polygon(0% 0%, 0% 0%, -60% 100%, 0% 100%)" },
                {
                  clipPath: "polygon(0% 0%, 160% 0%, 100% 100%, 0% 100%)",
                  duration: 1.05,
                  ease: set,
                  clearProps: "clipPath",
                  scrollTrigger: { trigger: el, start: "top 84%", once: true },
                },
              );
            });
          gsap.utils
            .toArray<HTMLElement>("[data-rows]")
            .filter(below)
            .forEach((el) => {
              const rows = [...el.children] as HTMLElement[];
              const tl = gsap.timeline({
                scrollTrigger: { trigger: el, start: "top 86%", once: true },
              });
              rows.forEach((r, i) => {
                const at = Math.min(i, 6) * 0.06;
                tl.fromTo(r, { "--draw": 0 }, { "--draw": 1, duration: 0.7, ease: set }, at);
                tl.from(
                  [...r.children],
                  { y: 18, autoAlpha: 0, duration: 0.42, ease: drop, clearProps: "all" },
                  at + 0.16,
                );
              });
            });
        });
        const again = () => ScrollTrigger.refresh();
        window.addEventListener("load", again);
        stop = () => {
          window.removeEventListener("load", again);
          ctx.revert();
        };
      });
    }
    return () => {
      dead = true;
      watch.disconnect();
      offs.forEach((f) => f());
      stop();
    };
  }, [path]);

  return null;
}
