"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/content/site";
import { openTalk, prefersStill, track, watchTravel } from "@/lib/ui";
import type { Mood, Norm, Place } from "@/three/norm";
import type { From } from "./climb";
import { findSpot, type Spot } from "./spot";

/** The answers load when a pointer comes near or on the first click, so they cost nothing before that. */
const load = () => import("./Panel");
const Panel = dynamic(() => load().then((m) => m.Panel), { ssr: false });

/** Outline of the WhatsApp icon. */
const WA =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

/**
 * WhatsApp sits bottom right. The left side of the screen is Norm's wall: he slips behind it while the page
 * moves, and when it stops he leans around it with both hands on the edge, wherever he covers the least.
 * A pointer brings him out completely. A click opens the answers: the panel unfolds from where he stands,
 * and he jumps up and sits on its upper edge.
 */
export function Dock() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  /** True while he is at the panel or on his way. His place at the wall is empty then. */
  const [off, setOff] = useState(false);
  const [from, setFrom] = useState<From>({ x: 60, y: 400, w: 220 });
  const [live, setLive] = useState(false);
  const [away, setAway] = useState(false);
  const [solid, setSolid] = useState(false);
  const [place, setPlace] = useState<Place>("hide");
  const [near, setNear] = useState(false);
  const [spot, setSpot] = useState<Spot>({ top: 0, scale: 1, wave: false, say: false, shift: 0 });
  const [say, setSay] = useState(false);
  const home = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const norm = useRef<Norm | null>(null);
  const path = usePathname();
  const wa = whatsappLink();

  // The 3D figure loads last, after the page has settled.
  useEffect(() => {
    if (prefersStill()) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    let gone = false;
    const wake = async () => {
      try {
        const test = document.createElement("canvas").getContext("webgl2");
        const info = test?.getExtension("WEBGL_debug_renderer_info");
        const soft =
          !test ||
          /swiftshader|llvmpipe|basic render|software/i.test(
            info ? String(test.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "",
          );
        test?.getExtension("WEBGL_lose_context")?.loseContext();
        // Without a graphics card his moves come from sheets of pictures. For testing the 3D figure: localStorage "lynorm-norm" = on
        const strip = soft && !(test && localStorage.getItem("lynorm-norm") === "on");
        const make = strip
          ? (await import("@/three/norm-strip")).createStrip
          : await import("@/three/norm").then(
              (m) => (c: HTMLCanvasElement, ok: () => void) => m.createNorm(c, soft, ok),
            );
        if (gone) return;
        const c = document.createElement("canvas");
        c.className = "norm-canvas";
        c.setAttribute("aria-hidden", "true");
        home.current?.append(c);
        canvas.current = c;
        const n = await make(c, () => {
          if (!strip) {
            setSolid(true);
            setLive(true);
          }
        });
        if (gone) {
          n.destroy();
          c.remove();
          return;
        }
        c.addEventListener(
          "webglcontextlost",
          () => {
            setLive(false);
            n.destroy();
            norm.current = null;
            c.remove();
          },
          { once: true },
        );
        norm.current = n;
        n.run(true);
        if (strip) {
          setSolid(true);
          setLive(true);
        }
      } catch {
        setLive(false);
      }
    };
    // On a slow computer the scene leaves no idle moment, so he comes after 1.5 seconds anyway.
    const id = setTimeout(() => {
      if (window.requestIdleCallback) window.requestIdleCallback(wake, { timeout: 1500 });
      else wake();
    }, 2600);
    return () => {
      gone = true;
      clearTimeout(id);
      norm.current?.destroy();
      norm.current = null;
      canvas.current?.remove();
    };
  }, []);

  // Norm watches the pointer.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const c = canvas.current;
      if (!c || !norm.current) return;
      const r = c.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2),
        dy = e.clientY - (r.top + r.height / 3);
      norm.current.look(Math.max(-1, Math.min(1, dx / 520)), Math.max(-1, Math.min(1, dy / 420)));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Behind the wall while the page moves. When it stops, he looks for a free place and leans out.
  useEffect(() => {
    const still = prefersStill();
    let stop: ReturnType<typeof setTimeout>,
      look: ReturnType<typeof setTimeout>,
      calm: ReturnType<typeof setTimeout>,
      met = false;
    // The name in the footer has the floor to itself while it rises.
    const show = () => {
      const b = document.querySelector(".foot-word")?.getBoundingClientRect();
      const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      return Boolean(
        b &&
        b.height &&
        (left < window.innerHeight * 0.3 || b.top < window.innerHeight - b.height * 0.4),
      );
    };
    const come = () => {
      const el = button.current;
      if (!el || show()) return;
      const s = findSpot(el.offsetWidth, el.offsetHeight);
      setSpot(s);
      setPlace("peek");
      if (!met && s.say) {
        met = true;
        setSay(true);
        calm = setTimeout(() => setSay(false), 5200);
      }
      if (s.wave && !still) look = setTimeout(() => norm.current?.mood("wave"), 760);
    };
    const go = () => {
      clearTimeout(stop);
      clearTimeout(look);
      clearTimeout(calm);
      setSay(false);
      if (!still) setPlace("hide");
      stop = setTimeout(come, still ? 200 : 620);
    };
    stop = setTimeout(come, 1700);
    window.addEventListener("scroll", go, { passive: true });
    window.addEventListener("resize", go);
    return () => {
      clearTimeout(stop);
      clearTimeout(look);
      clearTimeout(calm);
      window.removeEventListener("scroll", go);
      window.removeEventListener("resize", go);
    };
  }, [path, live]);
  useEffect(() => {
    if (open || off) return;
    norm.current?.place(place === "peek" && near ? "out" : place);
    if (place === "peek" && near) norm.current?.mood("wave");
  }, [place, near, open, off, live]);

  // The dock steps aside while you scroll down and returns when the page stands still or goes up.
  // On a phone the two main buttons do its job at the top of the home page.
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 759px)");
    const hero = () =>
      phone.matches &&
      Boolean(document.querySelector(".hero")) &&
      window.scrollY < window.innerHeight * 0.5;
    const place = () => {
      if (hero()) setAway(true);
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on the page just opened
    setAway(hero());
    const end = watchTravel((down) => setAway(down || hero()));
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      end();
      window.removeEventListener("scroll", place);
    };
  }, [path]);

  const show = useCallback(() => {
    const r = button.current!.getBoundingClientRect();
    // His face at the wall is on the left part of his box.
    setFrom({ x: r.left + r.width * 0.34, y: r.top + r.height * 0.52, w: r.width });
    setUsed(true);
    setOpen(true);
    track("assistant_open");
  }, []);
  /** Closes the panel and gives the focus back to Norm. */
  const hide = useCallback((focus = true) => {
    setOpen(false);
    if (focus) requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }, []);
  // The contact panel closes this one.
  useEffect(() => {
    const talk = () => setOpen(false);
    window.addEventListener("lynorm:talk", talk);
    return () => window.removeEventListener("lynorm:talk", talk);
  }, []);
  // Following a link on a small screen should show the new page, not the panel.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to a page change
    if (window.innerWidth < 1080) setOpen(false);
  }, [path]);

  /** The same figure moves between the button and the panel. */
  const seat = useCallback(
    (el: HTMLElement | null) => {
      const to = el || home.current;
      setOff(Boolean(el));
      if (solid && canvas.current && to) to.append(canvas.current);
      norm.current?.place(el ? "seat" : "hide");
      if (el) norm.current?.mood("wave");
    },
    [solid],
  );
  const mood = useCallback((m: Mood) => norm.current?.mood(m), []);

  return (
    <section className="dock-set" aria-label="Quick help">
      <div className="dock" data-away={away && !open} data-open={open} data-live={live}>
        {wa ? (
          <a
            className="dock-wa"
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp"
            onClick={() => track("whatsapp_open", { topic: "dock" })}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d={WA} fill="currentColor" />
            </svg>
          </a>
        ) : (
          <button
            type="button"
            className="dock-wa"
            aria-label="Contact options, including WhatsApp"
            onClick={() => openTalk()}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d={WA} fill="currentColor" />
            </svg>
          </button>
        )}
      </div>
      <button
        ref={button}
        type="button"
        className="peek"
        data-place={place}
        data-near={near}
        data-say={say}
        data-open={off}
        data-live={live}
        style={
          {
            "--top": `${Math.round(spot.top)}px`,
            "--s": spot.scale,
            "--back": `${-spot.shift}px`,
          } as React.CSSProperties
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={open ? "Close quick answers" : "Ask Norm, quick answers"}
        onClick={() => {
          setNear(false);
          if (open) hide();
          else show();
        }}
        onPointerEnter={(e) => {
          load();
          if (e.pointerType === "mouse") setNear(true);
        }}
        onPointerLeave={() => setNear(false)}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) {
            setPlace("peek");
            setNear(true);
          }
        }}
        onBlur={() => setNear(false)}
      >
        <span className="peek-body" ref={home}>
          <i className="peek-still" />
          <i className="peek-hit" />
        </span>
        <span className="peek-say" aria-hidden>
          <b>Hi, I&apos;m Norm.</b> Ask me anything
        </span>
      </button>
      {used && (
        <Panel
          open={open}
          live={live && solid}
          from={from}
          onClose={hide}
          seat={seat}
          mood={mood}
        />
      )}
    </section>
  );
}
