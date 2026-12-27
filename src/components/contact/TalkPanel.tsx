"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Numbers } from "@/components/ui/Numbers";
import { site, whatsappLink } from "@/content/site";
import { services } from "@/content/services";
import { lockScroll, track, type TalkDetail } from "@/lib/ui";
import { ContactForm } from "./ContactForm";

/**
 * The contact panel. Any part of the site opens it with openTalk() from src/lib/ui.ts.
 * It first offers the ways to talk, then shows the form for a message or a call.
 */
export function TalkPanel() {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [detail, setDetail] = useState<TalkDetail>({});
  const [turn, setTurn] = useState(0);
  const [view, setView] = useState<"choose" | "form" | "call">("choose");

  useEffect(() => {
    const open = (e: Event) => {
      const d = (e as CustomEvent<TalkDetail>).detail || {};
      setDetail(d);
      setTurn((n) => n + 1);
      setView(d.view || "choose");
      document
        .querySelectorAll<HTMLDialogElement>("dialog[open]")
        .forEach((x) => x !== ref.current && x.close());
      if (!ref.current?.open) ref.current?.showModal();
      lockScroll(true);
      track("contact_open", { topic: d.topic || "" });
    };
    window.addEventListener("lynorm:talk", open);
    return () => window.removeEventListener("lynorm:talk", open);
  }, []);
  useEffect(() => {
    ref.current?.close();
  }, [path]);

  const close = () => {
    const d = ref.current;
    if (!d?.open) return;
    d.dataset.closing = "true";
    setTimeout(
      () => {
        d.dataset.closing = "false";
        d.close();
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340,
    );
  };
  const service = services.find((s) => s.ask === detail.topic || s.name === detail.topic);
  const wa = whatsappLink(detail.topic);

  return (
    <dialog
      ref={ref}
      className="talk"
      data-tone="plaster"
      aria-labelledby="talk-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => lockScroll(false)}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="talk-in" data-lenis-prevent>
        <div className="talk-top">
          {view !== "choose" ? (
            <button type="button" className="link" onClick={() => setView("choose")}>
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden
            >
              <path d="M4 4l16 16M20 4L4 20" />
            </svg>
          </button>
        </div>
        {view === "choose" && (
          <>
            <h2 id="talk-title" className="head">
              {service ? `Ask about ${service.ask}` : "How do you want to talk to us?"}
            </h2>
            <p className="lead">Asking is free. You don&apos;t have to buy anything.</p>
            <ul className="ways">
              <li>
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("whatsapp_open", { topic: detail.topic || "" })}
                  >
                    <span className="sub">WhatsApp</span>
                    <span>Write to us on WhatsApp now.</span>
                  </a>
                ) : (
                  <div className="way-off">
                    <span className="sub">WhatsApp</span>
                    <span>[WhatsApp number to be added]</span>
                  </div>
                )}
              </li>
              <li>
                {site.bookingUrl ? (
                  <a
                    href={site.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("call_open")}
                  >
                    <span className="sub">Pick a time</span>
                    <span>Choose a time for a call.</span>
                  </a>
                ) : (
                  <button type="button" onClick={() => setView("call")}>
                    <span className="sub">Ask for a call</span>
                    <span>Tell us when you are free. We will email you to agree on a time.</span>
                  </button>
                )}
              </li>
              <li>
                <button type="button" onClick={() => setView("form")}>
                  <span className="sub">Write to us</span>
                  <span>Tell us what you need. We reply by email.</span>
                </button>
              </li>
              <li>
                <Numbers topic={detail.topic} />
              </li>
            </ul>
            <p className="small soft">
              Or email{" "}
              <a className="link-in" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </>
        )}
        {view !== "choose" && (
          <>
            <h2 id="talk-title" className="head">
              {view === "call" ? "Ask for a call" : "Write to us"}
            </h2>
            <ContactForm
              key={`${view}-${turn}`}
              topic={service?.name || ""}
              call={view === "call"}
              note={view === detail.view ? detail.note : undefined}
            />
          </>
        )}
      </div>
    </dialog>
  );
}
