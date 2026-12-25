"use client";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { answers, byId, firstQuestions, type Answer } from "@/content/answers";
import { site, whatsappLink } from "@/content/site";
import { build, find } from "@/lib/search";
import { lockScroll, openTalk, prefersStill, track } from "@/lib/ui";
import type { Mood } from "@/three/norm";
import { climb, type From } from "./climb";

/** One line of the conversation. */
type Line = { n: number; who: "you" | "norm"; text: string; answer?: Answer | null };
/**
 * `from` is where Norm stood when he was called. The panel unfolds from there and closes back into it.
 * `seat` moves Norm's figure into the panel and `mood` sets what he does.
 */
type Props = {
  open: boolean;
  live: boolean;
  from: From;
  onClose: (focus?: boolean) => void;
  seat: (el: HTMLElement | null) => void;
  mood: (m: Mood) => void;
};

/** Our numbers and address, with a button for each way to write to us. */
function Reach() {
  return (
    <div className="reach">
      <dl>
        <dt>Phone</dt>
        {site.phones.map((n) => (
          <dd key={n}>
            <a href={`tel:${n.replace(/[^+\d]/g, "")}`} onClick={() => track("call_open")}>
              {n}
            </a>
          </dd>
        ))}
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </dd>
      </dl>
      <div className="reach-ways">
        <a
          className="reach-wa"
          href={whatsappLink() || "/contact"}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("whatsapp_open", { topic: "assistant" })}
        >
          WhatsApp
        </a>
        <button type="button" onClick={() => openTalk({ view: "form" })}>
          Form
        </button>
        <a href={`mailto:${site.email}`}>Email</a>
      </div>
    </div>
  );
}

/**
 * Norm's answers. He finds prepared answers in the browser and sends nothing to a server or an AI.
 */
export function Panel({ open, live, from, onClose, seat, mood }: Props) {
  const index = useMemo(() => build(answers), []);
  const [lines, setLines] = useState<Line[]>([]);
  const [chips, setChips] = useState<Answer[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const topic = useRef<string | undefined>(undefined);
  const count = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const chair = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The panel unfolds from the place where Norm stands. Set before the first picture is drawn.
  useLayoutEffect(() => {
    const el = sheet.current!,
      r = el.getBoundingClientRect();
    if (!open) return;
    el.style.setProperty("--ox", `${Math.round(from.x - r.left)}px`);
    el.style.setProperty("--oy", `${Math.round(from.y - r.top)}px`);
  }, [open, from]);
  // He jumps up from there, lands on the upper edge and the panel gives a little. Closing is the way back.
  useEffect(() => {
    if (!open) return;
    const el = chair.current!,
      box = sheet.current!;
    seat(el);
    if (prefersStill()) return () => seat(null);
    const up = climb(el, from),
      dip = box.animate(
        [{ translate: "0 0" }, { translate: "0 9px", offset: 0.35 }, { translate: "0 0" }],
        { duration: 380, delay: 760, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" },
      );
    return () => {
      up.cancel();
      dip.cancel();
      const down = climb(el, from, true);
      down.onfinish = () => {
        down.cancel();
        // Called again before he was home: he is already on his way up.
        if (box.closest<HTMLElement>(".ask")?.dataset.open !== "true") seat(null);
      };
    };
  }, [open, live, from, seat]);

  // While open: Escape closes it, and on a phone the page behind stands still.
  useEffect(() => {
    if (!open) return;
    const phone = window.matchMedia("(max-width: 759px)").matches;
    if (phone) lockScroll(true);
    else input.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      if (phone && !document.querySelector("dialog[open]")) lockScroll(false);
    };
  }, [open, onClose]);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Finds the answer to a question and shows it after a short pause. */
  const send = useCallback(
    (raw: string, known?: Answer) => {
      const q = raw.trim().slice(0, 300);
      if (!q || busy) return;
      const { answer, also } = known ? { answer: known, also: [] } : find(index, q, topic.current);
      setText("");
      setLines((l) => [...l.slice(-40), { n: ++count.current, who: "you", text: q }]);
      setBusy(true);
      mood("think");
      // Only the id of the matched answer is counted. The words typed stay here.
      track("assistant_question", { answer: answer?.id || "none" });
      timer.current = setTimeout(
        () => {
          if (answer?.topic) topic.current = answer.topic;
          const next = answer?.next?.map((id) => byId.get(id)!).filter(Boolean) || also;
          setChips((next.length ? next : firstQuestions.map((id) => byId.get(id)!)).slice(0, 3));
          setLines((l) => [
            ...l,
            {
              n: ++count.current,
              who: "norm",
              answer,
              text:
                answer?.a ||
                (also.length
                  ? "I don't know the answer to that. Please ask our team, or try one of the questions below."
                  : "I don't know the answer to that. Please ask our team, one of our founders will help you."),
            },
          ]);
          setBusy(false);
          mood("talk");
        },
        prefersStill() ? 0 : 620,
      );
    },
    [busy, index, mood],
  );

  // Keep the newest answer in view.
  useEffect(() => {
    const el = log.current;
    if (!el || !lines.length) return;
    const last = el.querySelector<HTMLElement>(".say:last-of-type");
    el.scrollTo({
      top: last ? last.offsetTop - 80 : el.scrollHeight,
      behavior: prefersStill() ? "auto" : "smooth",
    });
  }, [lines, busy]);

  return (
    <section
      className="ask"
      role="dialog"
      aria-labelledby="ask-title"
      data-tone="lacquer"
      data-open={open}
      inert={!open}
      data-lenis-prevent
    >
      <div className="ask-in" ref={sheet}>
        <header className="ask-top" data-small={lines.length > 0}>
          <div>
            <h2 id="ask-title" className="ask-title">
              {lines.length ? "Norm" : "Hello, I'm Norm"}
            </h2>
            <p className="small soft">Ask me about our services, prices and how we work.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close quick answers"
            onClick={() => onClose()}
          >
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
        </header>
        <div className="ask-log" ref={log} data-lenis-prevent>
          <div role="log" aria-live="polite" aria-relevant="additions">
            {lines.map((l) => (
              <div key={l.n} className={`say say-${l.who}`}>
                {l.who === "norm" && (
                  <img className="say-face" src="/norm/bust.webp" alt="" width={176} height={194} />
                )}
                <span className="vh">{l.who === "you" ? "You asked: " : "Norm: "}</span>
                {l.text
                  .split("\n")
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                {l.who === "norm" && (!l.answer || l.answer.reach) && <Reach />}
                {l.answer?.acts && (
                  <div className="say-acts">
                    {l.answer.acts.map((a) =>
                      a.href ? (
                        a.href.startsWith("/") ? (
                          <Link key={a.label} className="link" href={a.href}>
                            {a.label}
                          </Link>
                        ) : (
                          <a
                            key={a.label}
                            className="link"
                            href={a.href}
                            {...(a.href.startsWith("http") && {
                              target: "_blank",
                              rel: "noopener noreferrer",
                            })}
                          >
                            {a.label}
                          </a>
                        )
                      ) : (
                        <button
                          key={a.label}
                          type="button"
                          className="link"
                          onClick={() => openTalk(a.talk)}
                        >
                          {a.label}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {busy && (
            <p className="say-wait" aria-hidden>
              <i />
            </p>
          )}
          {!busy && lines.length > 0 && (
            <div className="ask-next">
              <p className="small soft" id="chips">
                You could also ask
              </p>
              <ul aria-labelledby="chips">
                {chips.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => send(c.q, c)}>
                      {c.q}
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="link ask-again"
                onClick={() => {
                  setLines([]);
                  topic.current = undefined;
                  mood("wave");
                }}
              >
                All questions
              </button>
            </div>
          )}
          {!busy && !lines.length && (
            <ul className="ask-chips" aria-label="Questions">
              {firstQuestions.map((id, i) => {
                const c = byId.get(id)!;
                return (
                  <li key={id} style={{ "--i": i } as React.CSSProperties}>
                    <button type="button" onClick={() => send(c.q, c)}>
                      {c.q}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <form
          className="ask-form"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <label className="vh" htmlFor="ask-input">
            Your question
          </label>
          <input
            ref={input}
            id="ask-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={300}
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Type a question"
            onFocus={() => mood("listen")}
          />
          <button type="submit" aria-label="Send question" disabled={!text.trim() || busy}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" />
            </svg>
          </button>
        </form>
        <p className="ask-foot small soft">Nothing you type here is saved.</p>
      </div>
      <div ref={chair} className="ask-seat" data-live={live} aria-hidden>
        <img src="/norm/full.webp" alt="" width={640} height={655} />
      </div>
    </section>
  );
}
