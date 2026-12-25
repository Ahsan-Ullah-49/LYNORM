"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { answers, byId, firstQuestions, topics, type Answer } from "@/content/answers";
import { whatsappLink } from "@/content/site";
import { build, find } from "@/lib/search";
import { lockScroll, openTalk, prefersStill, track } from "@/lib/ui";
import type { Mood } from "@/three/norm";

/** One line of the conversation. */
type Line = { n: number; who: "you" | "norm"; text: string; answer?: Answer | null };
/**
 * `ask` is a question from outside the panel. `seat` moves Norm's figure into the panel and `mood`
 * sets what he does.
 */
type Props = {
  open: boolean;
  ask: { text: string; n: number } | null;
  live: boolean;
  onClose: (focus?: boolean) => void;
  seat: (el: HTMLElement | null) => void;
  mood: (m: Mood) => void;
};

/**
 * Norm's answers. He finds prepared answers in the browser and sends nothing to a server or an AI.
 */
export function Panel({ open, ask, live, onClose, seat, mood }: Props) {
  const index = useMemo(() => build(answers), []);
  const [lines, setLines] = useState<Line[]>([]);
  const [chips, setChips] = useState<Answer[]>(() => firstQuestions.map((id) => byId.get(id)!));
  const [group, setGroup] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const topic = useRef<string | undefined>(undefined);
  const count = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const chair = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asked = useRef(0);

  // While open: Norm sits in the panel, Escape closes it, and on a phone the page behind stands still.
  useEffect(() => {
    if (!open) return;
    seat(chair.current);
    const phone = window.matchMedia("(max-width: 759px)").matches;
    if (phone) lockScroll(true);
    else input.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      seat(null);
      if (phone && !document.querySelector("dialog[open]")) lockScroll(false);
    };
  }, [open, live, seat, onClose]);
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
                  ? "I don't have a prepared answer for that. One of these may help, or a person can answer you."
                  : "I don't have a prepared answer for that. A person can help you with it."),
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

  useEffect(() => {
    if (!ask || ask.n === asked.current) return;
    asked.current = ask.n;
    send(ask.text);
  }, [ask, send]);
  // Keep the newest answer in view.
  useEffect(() => {
    const el = log.current;
    if (!el || !lines.length) return;
    const last = el.querySelector<HTMLElement>(".say:last-of-type");
    el.scrollTo({
      top: last ? last.offsetTop - 60 : el.scrollHeight,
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
      <div className="ask-in">
        <header className="ask-top" data-small={lines.length > 0}>
          <div>
            <h2 id="ask-title" className="ask-title">
              {lines.length ? "Norm" : "Hello, I'm Norm"}
            </h2>
            <p className="small soft">
              I know the answers our founders wrote. Ask me, or pick a topic.
            </p>
          </div>
          <div ref={chair} className="ask-seat" data-live={live}>
            <img src="/norm/full.webp" alt="" width={640} height={655} />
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
                {l.who === "norm" && (
                  <div className="say-acts">
                    {(
                      l.answer?.acts ||
                      (l.answer ? [] : [{ label: "Ask a person", talk: { view: "form" as const } }])
                    ).map((a) =>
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
                  setGroup(0);
                  topic.current = undefined;
                  mood("wave");
                }}
              >
                All topics
              </button>
            </div>
          )}
          {!busy && !lines.length && (
            <div className="ask-chips">
              <div className="ask-topics" role="group" aria-label="Topics">
                {topics.map((t, i) => (
                  <button
                    key={t.label}
                    type="button"
                    aria-pressed={i === group}
                    onClick={() => {
                      setGroup(i);
                      mood("listen");
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <ul key={group} aria-label={`Questions: ${topics[group].label}`}>
                {topics[group].ids.map((id, i) => {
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
            </div>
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
        <div className="ask-foot">
          <a
            className="ask-wa"
            href={whatsappLink() || "/contact"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_open", { topic: "assistant" })}
          >
            WhatsApp us
          </a>
          <button type="button" className="link" onClick={() => openTalk({ view: "call" })}>
            Ask for a call
          </button>
          <span className="small soft">Nothing you type here is saved.</span>
        </div>
      </div>
    </section>
  );
}
