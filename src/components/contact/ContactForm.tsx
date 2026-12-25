"use client";
import { useEffect, useId, useRef, useState } from "react";
import { site, whatsappLink } from "@/content/site";
import {
  bare,
  checkLead,
  limits,
  topics,
  withNote,
  type LeadErrors,
  type LeadInput,
} from "@/lib/lead";
import { track } from "@/lib/ui";
import { Roll } from "@/components/ui/Roll";

const empty: LeadInput = { name: "", email: "", phone: "", topic: "", message: "" };
/** Name of the unsent draft in sessionStorage. */
const DRAFT = "lynorm-draft";
/** Fields from top to bottom, so the focus goes to the first one with a problem. */
const order: (keyof LeadInput)[] = ["name", "email", "phone", "topic", "message"];

/**
 * The contact form, used on the contact page and in the contact panel.
 * The same rules run here and on the server (src/lib/lead.ts). What was typed survives a refresh
 * and a failed send.
 */
export function ContactForm({
  topic = "",
  call = false,
  note = "",
  onTopic,
}: {
  topic?: string;
  call?: boolean;
  note?: string;
  onTopic?: (t: string) => void;
}) {
  const id = useId();
  const [v, setV] = useState<LeadInput>({ ...empty, topic, message: note });
  const [errors, setErrors] = useState<LeadErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState(false);
  const [delayed, setDelayed] = useState(false);
  const started = useRef(0),
    touched = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  // Keep what was typed if the page is refreshed. Cleared after sending.
  useEffect(() => {
    started.current = Date.now();
    // Until the page is live, the browser would send the form as a plain page load.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- true only in the browser
    setReady(true);
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT) || "null");
      const kept = String(saved?.message || "");
      if (saved)
        setV((p) => ({
          ...p,
          ...saved,
          topic: topic || saved.topic || "",
          message: kept.includes(note) ? kept : withNote(note, note.startsWith(kept) ? "" : kept),
        }));
    } catch {}
  }, [topic, note]);
  // The page and the panel share one draft, so a message sent from one empties the other.
  useEffect(() => {
    if (state === "sent") return;
    const clear = (e: Event) => {
      const sent = (e as CustomEvent<{ id: string; message: string }>).detail;
      if (sent.id !== id) setV((p) => (bare(p.message) === bare(sent.message) ? { ...empty } : p));
    };
    window.addEventListener("lynorm:sent", clear);
    return () => window.removeEventListener("lynorm:sent", clear);
  }, [id, state]);
  useEffect(() => {
    onTopic?.(v.topic);
  }, [v.topic, onTopic]);

  const where = call ? "call" : "form";
  const begin = () => {
    if (!touched.current) touched.current = track("lead_form_start", { form: where });
  };
  const set = (k: keyof LeadInput, value: string) => {
    const next = { ...v, [k]: value };
    setV(next);
    if (errors[k]) setErrors({ ...errors, [k]: checkLead(next)[k] });
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(next));
    } catch {}
  };
  const blur = (k: keyof LeadInput) => {
    if (v[k]) setErrors({ ...errors, [k]: checkLead(v)[k] });
  };
  const focusFirst = (e: LeadErrors) => {
    const first = order.find((k) => e[k]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  /** Checks the fields, sends the message and says exactly what happened. */
  async function send(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (state === "sending") return;
    const found = checkLead(v);
    setErrors(found);
    // Only the names of the fields or the kind of problem, never what was typed.
    if (Object.keys(found).length) {
      track("lead_form_error", { form: where, problem: Object.keys(found).join(",") });
      return focusFirst(found);
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...v,
          call,
          extra_note: new FormData(ev.currentTarget).get("extra_note"),
          took: Date.now() - started.current,
          page: location.pathname,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        try {
          sessionStorage.removeItem(DRAFT);
        } catch {}
        window.dispatchEvent(
          new CustomEvent("lynorm:sent", { detail: { id, message: v.message } }),
        );
        track("lead_sent", { topic: v.topic });
        setDelayed(Boolean(data.delayed));
        setState("sent");
        requestAnimationFrame(() => done.current?.focus());
        return;
      }
      track("lead_form_error", {
        form: where,
        problem: order.filter((k) => data?.errors?.[k]).join(",") || `server ${res.status}`,
      });
      if (data.errors) {
        setErrors(data.errors);
        setState("idle");
        return focusFirst(data.errors);
      }
      setProblem(
        data.error === "busy"
          ? "We are receiving too many messages right now, so yours was not sent. Nothing you typed is lost."
          : res.status === 429
            ? "You have sent several messages already. Please wait a few minutes and try again."
            : "Your message was not sent. Nothing you typed is lost.",
      );
      setState("failed");
    } catch {
      track("lead_form_error", { form: where, problem: "no connection" });
      setProblem(
        "We could not reach our server. Check your connection. Nothing you typed is lost.",
      );
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div className="form-done" role="status">
        <svg viewBox="0 0 100 100" aria-hidden>
          <polygon className="fd-a" fill="currentColor" points="0,0 26,0 26,70.46 0,96.46" />
          <polygon className="fd-b" fill="currentColor" points="29.54,74 100,74 100,100 3.54,100" />
          <polygon className="fd-c" fill="#F24424" points="33,67 100,67 100,0" />
        </svg>
        <h3 className="sub" tabIndex={-1} ref={done}>
          Your message is with us.
        </h3>
        <p>
          One of our founders will read it and reply to {v.email.trim()}. If you cannot find our
          reply, check your spam folder.
        </p>
        {delayed && (
          <p>
            Our mail service is slow right now. If this is urgent, please also write to{" "}
            <a className="link-in" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>
        )}
        <button
          type="button"
          className="link"
          onClick={() => {
            setV({ ...empty });
            started.current = Date.now();
            touched.current = false;
            setState("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  const bind = (k: keyof LeadInput) => ({
    id: `${id}-${k}`,
    name: k,
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(k, e.target.value),
    onBlur: () => blur(k),
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${id}-${k}-e` : undefined,
    className: "input",
  });
  const err = (k: keyof LeadInput) =>
    errors[k] && (
      <p className="err" id={`${id}-${k}-e`}>
        {errors[k]}
      </p>
    );
  const wa = whatsappLink(v.topic || undefined);

  return (
    <form ref={form} className="form" method="post" onInput={begin} onSubmit={send} noValidate>
      <noscript>
        <p className="err">This form needs JavaScript. Please write to {site.email} instead.</p>
      </noscript>
      <div className="form-two">
        <div className="field">
          <label htmlFor={`${id}-name`}>Your name</label>
          <input {...bind("name")} autoComplete="name" maxLength={limits.name} required />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Email</label>
          <input
            {...bind("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={limits.email}
            required
          />
          {err("email")}
        </div>
      </div>
      <div className="form-two">
        <div className="field">
          <label htmlFor={`${id}-phone`}>
            WhatsApp or phone <span className="soft">(optional)</span>
          </label>
          <input {...bind("phone")} type="tel" autoComplete="tel" maxLength={limits.phone} />
          {err("phone")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-topic`}>What do you need?</label>
          <select {...bind("topic")} required>
            <option value="" disabled>
              Choose one
            </option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err("topic")}
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`}>
          {call ? "What is the call about, and which times suit you?" : "Tell us about it"}
        </label>
        <textarea
          {...bind("message")}
          rows={5}
          maxLength={limits.message}
          placeholder={
            call
              ? "Example: a new store. Weekdays after 4 pm, London time."
              : "What you do, what you need, and when you need it."
          }
          required
        />
        {err("message")}
      </div>
      <div className="trap" aria-hidden>
        <label>
          Leave this empty
          <input name="extra_note" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state === "failed" && (
        <div className="form-fail" role="alert">
          <p className="err">{problem}</p>
          <p>
            You can try again
            {wa ? (
              <>
                ,{" "}
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  message us on WhatsApp
                </a>
              </>
            ) : null}{" "}
            or write to <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </div>
      )}
      <div className="form-end">
        <button className="btn btn-main" disabled={!ready || state === "sending"}>
          <Roll>{state === "sending" ? "Sending" : "Send message"}</Roll>
        </button>
        <p className="small soft">
          We use these details to reply and prepare an offer. See{" "}
          <a className="link-in" href="/privacy">
            Privacy
          </a>
          .
        </p>
      </div>
    </form>
  );
}
