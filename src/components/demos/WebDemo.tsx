"use client";
import { useEffect, useRef, useState } from "react";
import { Laptop, Phone } from "@/components/ui/Device";
import { Roll } from "@/components/ui/Roll";
import type { LiveSite } from "@/content/site";
import { scrub } from "@/lib/scrub";
import { useStage } from "@/lib/stage";
import { prefersStill } from "@/lib/ui";

/** Heights of the pictures of each site's own top bar. */
const BARS: Record<string, { [v: string]: number }> = {
  "food-point": { wide: 68, phone: 136 },
  "university-of-sahiwal": { wide: 113 },
};

/** Websites we built, in a MacBook and an iPhone. The site inside scrolls while the visitor scrolls past it. */
export function WebDemo({ sites }: { sites: LiveSite[] }) {
  const [at, setAt] = useState(0);
  const [want, setWant] = useState<"wide" | "phone">("wide");
  const [near, setNear] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  useStage(frame);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a phone shows the phone version first
    if (window.innerWidth < 600) setWant("phone");
    const el = frame.current!;
    const io = new IntersectionObserver(
      (seen) => {
        const e = seen[seen.length - 1];
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "80% 0px" },
    );
    io.observe(el);
    const still = prefersStill()
      ? () => {}
      : scrub(el, "through", (p) => {
          // The site reaches its end while the whole device is still in view.
          const vh = window.innerHeight,
            h = el.offsetHeight,
            top = vh - p * (vh + h),
            from = vh - h * 0.6,
            to = Math.min(104, vh - h - 6);
          el.style.setProperty(
            "--s",
            Math.min(1, Math.max(0, (from - top) / (from - to))).toFixed(4),
          );
        });
    return () => {
      io.disconnect();
      still();
    };
  }, []);

  const s = sites[at];
  const hasPhone = s.parts.phone.length > 0;
  const size = hasPhone ? want : "wide";
  // Both sites are fetched just before the frame is reached; the other screen size waits until it is asked for.
  const load = (v: string) => (near && v === size ? "eager" : "lazy");
  return (
    <div className="web-demo">
      <div className="web-seat">
        <div className="web-frame" ref={frame} data-size={size}>
          {(["wide", "phone"] as const).map((v) => {
            const pages = sites.map((x, i) =>
              x.parts[v].length === 0 ? null : (
                <div
                  key={x.key}
                  className="site"
                  data-on={i === at && v === size}
                  aria-hidden={i !== at || v !== size}
                >
                  <div className="site-page">
                    {x.parts[v].map((n, k) => (
                      <img
                        key={n}
                        src={`/live/${x.key}-${v}-${n}.webp`}
                        alt={
                          k
                            ? ""
                            : `${x.name}, ${v === "wide" ? "desktop" : "phone"} version of the website`
                        }
                        width={v === "wide" ? 1440 : 780}
                        height={v === "wide" ? 900 : 1688}
                        loading={load(v)}
                        decoding="async"
                      />
                    ))}
                  </div>
                  <img
                    className="site-bar"
                    src={`/live/${x.key}-${v}-bar.webp`}
                    alt=""
                    width={v === "wide" ? 1440 : 780}
                    height={BARS[x.key]?.[v]}
                    loading={load(v)}
                    decoding="async"
                  />
                </div>
              ),
            );
            return (
              <div key={v} className={`web-dv web-${v}`} data-on={v === size}>
                {v === "wide" ? (
                  <Laptop address={new URL(s.url).host}>
                    {pages}
                    <i className="site-thumb" aria-hidden />
                  </Laptop>
                ) : (
                  <Phone>{pages}</Phone>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="demo-foot">
        <div className="site-tabs" role="group" aria-label="Website">
          {sites.map((x, i) => (
            <button key={x.key} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              <b>{x.name}</b>
              <span>{x.line}</span>
            </button>
          ))}
        </div>
        <div className="demo-live">
          <a
            className="btn btn-main"
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.open}: ${s.name}, in a new tab`}
          >
            <Roll>{s.open}</Roll>
          </a>
          <div className="switch" role="group" aria-label="Screen size" hidden={!hasPhone}>
            <button type="button" aria-pressed={size === "wide"} onClick={() => setWant("wide")}>
              Desktop
            </button>
            <button type="button" aria-pressed={size === "phone"} onClick={() => setWant("phone")}>
              Phone
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
