"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { services } from "@/content/services";
import { nav, site } from "@/content/site";
import { lockScroll } from "@/lib/ui";
import { NavServices } from "./NavServices";
import { Logo } from "./ui/Logo";
import { Roll } from "./ui/Roll";
import { Social } from "./ui/Social";
import { TalkLink } from "./ui/TalkLink";
import { ThemeToggle } from "./ui/ThemeToggle";

/** The bar at the top and the full-screen menu for phones. */
export function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Solid once the page moves. Hides on the way down, returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const el = bar.current;
      if (!el) return;
      el.dataset.solid = String(y > 40);
      if (Math.abs(y - last) > 6) {
        el.dataset.away = String(y > last && y > 400 && !el.contains(document.activeElement));
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The dialog closes after its leaving animation.
  const close = () => {
    const d = menu.current;
    if (!d?.open) return;
    d.dataset.closing = "true";
    const done = () => {
      d.dataset.closing = "false";
      d.close();
    };
    setTimeout(done, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
  };

  useEffect(() => {
    if (menu.current?.open) menu.current.close();
  }, [path]);

  const show = () => {
    menu.current?.showModal();
    setOpen(true);
    lockScroll(true);
  };

  return (
    <header className="head-bar" ref={bar} data-tone="deep">
      <div className="wrap head-row">
        <Link href="/" className="head-logo" aria-label="LYNORM home">
          <Logo />
        </Link>
        <nav className="head-nav" aria-label="Main">
          {nav.map((n) =>
            n.href === "/services" ? (
              <NavServices key={n.href} />
            ) : (
              <Link
                key={n.href}
                href={n.href}
                className="flip"
                aria-current={path === n.href || path.startsWith(n.href + "/") ? "page" : undefined}
              >
                <Roll>{n.label}</Roll>
              </Link>
            ),
          )}
        </nav>
        <div className="head-end">
          <span className="head-theme">
            <ThemeToggle />
          </span>
          <TalkLink className="btn btn-main btn-sm" />
          <button
            type="button"
            className="burger head-menu"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={show}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
      </div>

      <dialog
        id="menu"
        ref={menu}
        className="menu"
        data-lenis-prevent
        data-tone="lacquer"
        aria-label="Menu"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          setOpen(false);
          lockScroll(false);
        }}
      >
        <div className="menu-slabs" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        <div className="menu-top wrap">
          <Link href="/" className="head-logo" aria-label="LYNORM home">
            <Logo />
          </Link>
          <button
            type="button"
            className="burger"
            data-open="true"
            aria-label="Close menu"
            onClick={close}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
        <nav className="menu-nav wrap" aria-label="Phone menu">
          {nav.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              style={{ "--i": i } as React.CSSProperties}
              aria-current={path === n.href ? "page" : undefined}
              onClick={() => {
                if (path === n.href) close();
              }}
            >
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="menu-end wrap">
          <nav className="menu-services" aria-label="Services">
            {services.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                onClick={() => {
                  if (path === `/services/${s.slug}`) close();
                }}
              >
                {s.name}
              </Link>
            ))}
          </nav>
          <div className="menu-act">
            <TalkLink className="btn btn-main">{"Let's talk"}</TalkLink>
            <ThemeToggle withText />
          </div>
          <div className="menu-foot">
            <Social />
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
