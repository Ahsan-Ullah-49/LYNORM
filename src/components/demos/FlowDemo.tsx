"use client";
import { useEffect, useRef, useState } from "react";
import { scrub } from "@/lib/scrub";
import { prefersStill, scrollToY } from "@/lib/ui";

/**
 * The two stories the demo tells. In one the AI answers alone, in the other it waits for the
 * owner.
 * Each has five steps, and `at` says at which step a line appears.
 */
const cases = [
  {
    name: "A booking",
    asks: false,
    nodes: [
      ["WhatsApp", "New message"],
      ["AI assistant", "Reads it"],
      ["Calendar", "Checks the dates"],
      ["Your rules", "Can it answer?"],
      ["Reply", "Sent at 02:15"],
      ["You", "Asleep"],
    ],
    steps: [
      { name: "A message arrives", text: "02:14. A guest writes on WhatsApp." },
      { name: "The AI reads it", text: "Two people, Friday to Sunday, one small dog." },
      {
        name: "It checks your calendar",
        text: "The room is free, and your rules allow dogs under 10 kg.",
      },
      { name: "It checks your rules", text: "This booking fits them, so nobody has to wake up." },
      {
        name: "The reply goes out",
        text: "02:15. The guest has an answer, and you have a note for the morning.",
      },
    ],
    status: [
      "New message",
      "Reading",
      "Checking the calendar",
      "Checking your rules",
      "Answered at 02:15",
    ],
    chat: [
      {
        me: false,
        at: 0,
        time: "02:14",
        text: "Hi, is a room free Friday to Sunday? Two of us and a small dog.",
      },
      {
        me: true,
        at: 4,
        time: "02:15",
        text: "Yes, the garden room is free. Dogs under 10 kg are welcome. Shall I hold it for you until noon?",
      },
    ],
    did: [
      {
        at: 1,
        title: "What the guest needs",
        tags: ["2 people", "Friday to Sunday", "1 small dog"],
        hit: [] as number[],
      },
      { at: 2, title: "Your calendar", tags: ["M", "T", "W", "T", "F", "S", "S"], hit: [4, 5, 6] },
    ],
    owner: "",
  },
  {
    name: "A refund",
    asks: true,
    nodes: [
      ["Store inbox", "New message"],
      ["AI assistant", "Reads it"],
      ["Orders", "Finds the order"],
      ["Your rules", "Can it answer?"],
      ["Reply", "Sent at 09:06"],
      ["You", "Tap Approve"],
    ],
    steps: [
      { name: "A message arrives", text: "A customer writes about a broken jar." },
      {
        name: "The AI reads it",
        text: "The photo shows a crack, and the customer wants the money back.",
      },
      {
        name: "It finds the order",
        text: "The jar came this week. Your policy covers damage for seven days.",
      },
      { name: "It asks you", text: "Refunds always wait for you. You tap Approve on your phone." },
      {
        name: "The reply goes out",
        text: "The customer hears back, and the refund is noted in your sheet.",
      },
    ],
    status: ["New message", "Reading", "Finding the order", "Waiting for you", "Refund noted"],
    chat: [
      { me: false, at: 0, time: "09:02", text: "My jar arrived cracked. Can I get my money back?" },
      {
        me: true,
        at: 2,
        time: "09:02",
        text: "Sorry about that. I can see the damage, so I have passed this to the owner.",
      },
      { me: true, at: 4, time: "09:06", text: "Approved. Your refund is on its way." },
    ],
    did: [
      {
        at: 1,
        title: "What it found",
        tags: ["Cracked jar", "Photo added", "Wants a refund"],
        hit: [] as number[],
      },
    ],
    owner: "Refund for a cracked jar",
  },
];

/* Middle of every box and the cables between them. Order: start, assistant, tool, rules, reply, you. */
const WIDE = {
  w: 640,
  h: 440,
  at: [
    [92, 62],
    [320, 62],
    [548, 62],
    [548, 226],
    [92, 226],
    [320, 378],
  ],
  lines: [
    "M178 62H234",
    "M406 62H462",
    "M548 97V191",
    "M462 226H178",
    "M548 261V358L528 378H406",
    "M234 378H112L92 358V261",
  ],
};
/** Icons of the stops, drawn for this site. */
const ICON = [
  <path key="0" d="M3 4h18v13H11l-6 4v-4H3z" />,
  null,
  <path key="2" d="M3 5h4V2h3v3h4V2h3v3h4v16H3zM6 10v8h12v-8zM8 12h3v3H8z" fillRule="evenodd" />,
  <path key="3" d="M12 1l11 11-11 11L1 12zM10.5 6v7h3V6zM10.5 15v3h3v-3z" fillRule="evenodd" />,
  <path key="4" d="M2 3l20 9-20 9 4-9zM8 11v2h7z" fillRule="evenodd" />,
  <path key="5" d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22v-5l4-4h10l4 4v5z" />,
];

/** Example only. Scrolling carries one message through a real automation; every box can also be opened by hand. */
export function FlowDemo() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const c = cases[which];
  const waiting = c.chat.some((m) => m.me && m.at > step) && step > 0;

  useEffect(() => {
    const el = root.current!;
    if (prefersStill()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the finished state, for people who asked for less motion
      setStep(4);
      return;
    }
    const pinned = el.offsetHeight > window.innerHeight * 1.4;
    return scrub(el, pinned ? "pin" : "through", (p) =>
      setStep(Math.min(4, Math.max(0, Math.floor((pinned ? p : p * 1.5 - 0.3) * 5)))),
    );
  }, []);

  const open = (i: number) => {
    const el = root.current!,
      room = el.offsetHeight - window.innerHeight;
    if (prefersStill() || room < window.innerHeight * 0.4) {
      setStep(i);
      return;
    }
    scrollToY(el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / 5) * room);
  };

  const line = (m: (typeof c.chat)[number], i: number) => (
    <p key={`${which}-${i}`} className={m.me ? "bub me" : "bub"} data-show={step >= m.at}>
      {m.text}
      <time>{m.time}</time>
    </p>
  );

  // off: this example never uses it. wait, on, done: where the message is now.
  const node = (i: number) =>
    i === 5
      ? !c.asks
        ? "off"
        : step < 3
          ? "wait"
          : step === 3
            ? "on"
            : "done"
      : i === 3 && c.asks && step === 3
        ? "done"
        : step === i
          ? "on"
          : step > i
            ? "done"
            : "wait";
  const from = [1, 2, 3, c.asks ? 9 : 4, c.asks ? 3 : 9, c.asks ? 4 : 9];
  const cable = (i: number) =>
    from[i] === 9 ? "off" : step === from[i] ? "on" : step > from[i] ? "done" : "wait";
  const icon = (i: number) => (
    <span className="wf-icon">
      {i === 1 ? (
        <img src="/norm/bust.webp" alt="" width={88} height={97} loading="lazy" />
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          {ICON[i]}
        </svg>
      )}
    </span>
  );
  const says = step === 4 ? "Done" : c.asks && step === 3 ? "Waiting for you" : "Running";

  return (
    <div className="ai" ref={root}>
      <div className="ai-pin">
        <div className="ai-tools">
          <p className="small soft">Example conversation</p>
          <div className="switch" role="group" aria-label="Example">
            {cases.map((x, i) => (
              <button
                key={x.name}
                type="button"
                aria-pressed={i === which}
                onClick={() => setWhich(i)}
              >
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div className="ai-chat slab">
          <div className="ai-who">
            <span className="ai-face">
              <img src="/norm/bust.webp" alt="" width={88} height={97} loading="lazy" />
            </span>
            <p>
              <b>Your AI assistant</b>
              <span key={`${which}${step}`} className="ai-status">
                {c.status[step]}
              </span>
            </p>
          </div>
          <div className="ai-talk" aria-live="off">
            {c.chat.slice(0, 1).map(line)}
            {c.did.map((d) => (
              <div
                key={`${which}${d.title}`}
                className="ai-did"
                data-kind={d.hit.length ? "days" : "tags"}
                data-show={step >= d.at}
              >
                <b>{d.title}</b>
                <ul>
                  {d.tags.map((t, i) => (
                    <li key={i} data-hit={d.hit.includes(i)}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {c.chat.slice(1, -1).map((m, i) => line(m, i + 1))}
            {c.owner && (
              <p className="ai-owner" data-show={step >= 3} data-done={step > 3}>
                <span>
                  <b>On your phone</b>
                  {c.owner}
                </span>
                <i>{step > 3 ? "Approved" : "Approve"}</i>
              </p>
            )}
            {c.chat.slice(-1).map((m) => line(m, 9))}
            <p className="ai-dots" data-show={waiting} aria-hidden>
              <i />
              <i />
              <i />
            </p>
          </div>
        </div>
        <div className="wf">
          <p className="wf-bar" data-state={says}>
            <b>{c.name === "A booking" ? "Booking workflow" : "Refund workflow"}</b>
            <span>{says}</span>
          </p>
          <ol className="wf-rail" style={{ "--at": step / 4 } as React.CSSProperties}>
            {(c.asks ? [0, 1, 2, 5, 4] : [0, 1, 2, 3, 4]).map((n, k) => (
              <li key={n}>
                <button
                  type="button"
                  className="wf-stop"
                  data-state={step === k ? "on" : step > k ? "done" : "wait"}
                  aria-current={step === k ? "step" : undefined}
                  onClick={() => open(k)}
                >
                  {icon(n)}
                  <b>{c.nodes[n][0]}</b>
                </button>
              </li>
            ))}
          </ol>
          {[WIDE].map((g) => (
            <div
              key="wide"
              className="wf-map"
              style={{ aspectRatio: `${g.w} / ${g.h}` }}
              role="group"
              aria-label="Steps of the workflow"
            >
              <svg viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden>
                {g.lines.map((d, i) => (
                  <g key={i} className="wf-line" data-state={cable(i)}>
                    <path d={d} />
                    <path d={d} pathLength={1} />
                    <path d={d} pathLength={1} />
                  </g>
                ))}
              </svg>
              <>
                <span
                  className="wf-say"
                  style={{ left: "50%", top: "51.4%" }}
                  data-on={!c.asks && step === 4}
                >
                  Yes
                </span>
                <span
                  className="wf-say"
                  style={{ left: "85.6%", top: "71%" }}
                  data-on={c.asks && step >= 3}
                >
                  Ask first
                </span>
              </>
              {c.nodes.map(([name, text], i) => (
                <button
                  key={i}
                  type="button"
                  className="wf-node"
                  data-state={node(i)}
                  style={{
                    left: `${(g.at[i][0] / g.w) * 100}%`,
                    top: `${(g.at[i][1] / g.h) * 100}%`,
                  }}
                  aria-label={`${name}. ${text}`}
                  aria-current={node(i) === "on" ? "step" : undefined}
                  disabled={node(i) === "off"}
                  onClick={() => open(i === 5 ? 3 : i)}
                >
                  {icon(i)}
                  <span className="wf-text">
                    <b>{name}</b>
                    <span>{text}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
          <ol className="ai-steps">
            {c.steps.map((s, i) => (
              <li key={i} data-on={i === step} data-past={i < step}>
                <b>{s.name}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
