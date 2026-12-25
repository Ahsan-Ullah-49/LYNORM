"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { serviceColors } from "@/content/service-colors";
import { services } from "@/content/services";
import { Sign } from "@/components/services/Sign";
import { Roll } from "@/components/ui/Roll";

/**
 * "Services" in the header. The word opens the Services page, a pointer or the arrow opens the list.
 * The plate beside the list shows the block sign of the service you are on.
 */
export function NavServices() {
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLButtonElement>(null);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [on, setOn] = useState(0);
  const here = services.findIndex((s) => path === `/services/${s.slug}`);

  const show = () => {
    clearTimeout(wait.current);
    if (!open) setOn(Math.max(0, here));
    setUsed(true);
    setOpen(true);
  };
  const later = (f: () => void, ms: number) => {
    clearTimeout(wait.current);
    wait.current = setTimeout(f, ms);
  };
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    clearTimeout(wait.current);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to a page change
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (box.current?.contains(document.activeElement)) arrow.current?.focus();
      setOpen(false);
    };
    const out = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const y = window.scrollY;
    const scroll = () => {
      if (Math.abs(window.scrollY - y) > 60) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", out);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", out);
      window.removeEventListener("scroll", scroll);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="ns"
      data-open={open}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") later(show, open ? 0 : 70);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") later(() => setOpen(false), 220);
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <Link
        href="/services"
        className="flip"
        aria-current={path === "/services" || path.startsWith("/services/") ? "page" : undefined}
      >
        <Roll>Services</Roll>
      </Link>
      <button
        ref={arrow}
        type="button"
        className="ns-arrow"
        aria-label="Show all services"
        aria-expanded={open}
        aria-controls="ns-list"
        onClick={(e) => {
          clearTimeout(wait.current);
          if (open && e.detail === 0) setOpen(false);
          else if (open) setOpen((v) => !v);
          else show();
        }}
      >
        <svg viewBox="0 0 12 8" aria-hidden>
          <path d="M1.2 1.2 6 6l4.8-4.8" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <div className="ns-drop" id="ns-list" data-tone="flip" data-lenis-prevent>
        <ul className="ns-list">
          {services.map((s, i) => (
            <li
              key={s.slug}
              style={
                {
                  "--i": i,
                  "--c": serviceColors[s.slug][0],
                  "--ci": serviceColors[s.slug][1],
                } as React.CSSProperties
              }
            >
              <Link
                href={`/services/${s.slug}`}
                aria-current={i === here ? "page" : undefined}
                data-on={i === on}
                onPointerEnter={() => setOn(i)}
                onFocus={() => setOn(i)}
                onClick={() => {
                  if (i === here) setOpen(false);
                }}
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ns-stage" aria-hidden>
          {used &&
            services.map((s, i) => (
              <div
                key={s.slug}
                className="ns-plate"
                data-on={i === on}
                style={
                  {
                    "--c": serviceColors[s.slug][0],
                    "--ci": serviceColors[s.slug][1],
                  } as React.CSSProperties
                }
              >
                <Sign slug={s.slug} />
                <p>{s.line}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
