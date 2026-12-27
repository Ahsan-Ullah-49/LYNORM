"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { lensMap } from "@/lib/lens";

/** Size of the cut corners, the same as --cut in shell.css. */
const CUT = 14;
/** How wide the bending rim is, in pixels. */
const RIM = 22;

/** True for a light color such as "#e6ebec". */
const isLight = (hex: string) => {
  const n = parseInt(hex.trim().slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) > 140;
};

/**
 * The plate of liquid glass the header gathers on once the page moves. It measures how far the
 * logo and the buttons come in, bends what passes behind its rim, and turns light or dark with the
 * section below so the links stay readable.
 */
export function HeadGlass() {
  const plate = useRef<HTMLDivElement>(null);
  const image = useRef<SVGFEImageElement>(null);
  const path = usePathname();

  // Places: the links stay where they are, the logo and the buttons come half way towards them.
  useEffect(() => {
    const el = plate.current!;
    const row = el.parentElement!;
    const [logo, nav, end] = ["logo", "nav", "end"].map((n) =>
      row.querySelector<HTMLElement>(`:scope > .head-${n}`)!,
    );
    const place = () => {
      const gap = nav.offsetWidth ? nav.offsetLeft - logo.offsetLeft - logo.offsetWidth : 0;
      const pull = Math.max(0, Math.round(gap / 2));
      row.style.setProperty("--pull", `${pull}px`);
      row.style.setProperty("--from", `${logo.offsetLeft + pull}px`);
      row.style.setProperty(
        "--to",
        `${row.offsetWidth - end.offsetLeft - end.offsetWidth + pull}px`,
      );
      // Only Chromium can bend a backdrop. The others keep the blurred glass.
      if (!("userAgentData" in navigator)) return;
      const w = el.offsetWidth,
        h = el.offsetHeight,
        fe = image.current!;
      if (!w || (fe.width.baseVal.value === w && fe.height.baseVal.value === h)) return;
      fe.setAttribute("width", String(w));
      fe.setAttribute("height", String(h));
      fe.setAttribute("href", lensMap(w, h, CUT, RIM));
      el.dataset.lens = "";
    };
    place();
    const watch = new ResizeObserver(place);
    [row, logo, nav, end].forEach((n) => watch.observe(n));
    return () => watch.disconnect();
  }, []);

  // Light glass over light sections, dark glass over dark ones. At the top it is the page's own.
  useEffect(() => {
    const bar = plate.current!.closest<HTMLElement>(".head-bar")!;
    let spots: HTMLElement[] = [];
    const find = () => {
      spots = [...document.querySelectorAll<HTMLElement>("main .sec, main [data-tone], .foot")];
    };
    const tone = () => {
      if (window.scrollY <= 40) {
        // An opening with its own dark picture says so with data-head.
        bar.dataset.tone =
          document.querySelector<HTMLElement>("main [data-head]")?.dataset.head ?? "deep";
        return;
      }
      const y = bar.offsetHeight / 2;
      let under: HTMLElement | undefined;
      for (const s of spots) {
        const r = s.getBoundingClientRect();
        // Wide parts only: a card has a tone of its own
        if (r.top <= y && r.bottom > y && r.width > window.innerWidth * 0.9) under = s;
      }
      const bg = getComputedStyle(under ?? document.documentElement).getPropertyValue("--bg");
      bar.dataset.tone = isLight(bg) ? "plaster" : "lacquer";
    };
    find();
    tone();
    const theme = new MutationObserver(tone);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    window.addEventListener("scroll", tone, { passive: true });
    return () => {
      theme.disconnect();
      window.removeEventListener("scroll", tone);
    };
  }, [path]);

  return (
    <div className="head-glass" ref={plate} aria-hidden>
      <svg width="0" height="0">
        <filter
          id="head-lens"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage ref={image} x="0" y="0" result="map" preserveAspectRatio="none" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale="56"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </div>
  );
}
