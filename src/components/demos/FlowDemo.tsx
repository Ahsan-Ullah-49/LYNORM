"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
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
    clock: ["02:14", "02:14", "02:14", "02:14", "02:15"],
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
    // Shown on the board only. The chat already says it on a phone.
    more: [
      { at: 3, title: "Your rules", tags: ["Room is free", "Dog under 10 kg"], hit: [0, 1] },
      { at: 4, title: "For you, in the morning", tags: ["Garden room held until noon"], hit: [] },
    ],
    owner: "",
  },
  {
    name: "A refund",
    asks: true,
    clock: ["09:02", "09:02", "09:02", "09:04", "09:06"],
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
    more: [
      { at: 2, title: "The order", tags: ["Came this week", "Damage covered"], hit: [1] },
      { at: 4, title: "In your sheet", tags: ["Refund noted"], hit: [] },
    ],
    owner: "Refund for a cracked jar",
  },
];

/*
 * The canvas, 860 by 320, laid out like a workflow in n8n: a trigger, the AI agent with its model, memory and tool
 * below it, a switch with two ways out, and the owner. Middle of every box. Order: trigger, agent, tool, rules, reply, you.
 */
const BOARD = {
  w: 860,
  h: 320,
  at: [
    [58, 84],
    [272, 84],
    [366, 238],
    [500, 84],
    [802, 84],
    [660, 224],
  ],
  /** Model and memory. They help the agent and never hold the message. */
  help: [
    { name: "Chat model", at: [178, 238] },
    { name: "Memory", at: [272, 238] },
  ],
  lines: [
    "M96 84C130 84 138 84 172 84",
    "M208 122C208 168 178 160 178 208",
    "M272 122V208",
    "M336 122C336 168 366 160 366 208",
    "M372 84C408 84 424 84 462 84",
    "M538 70C620 70 690 84 764 84",
    "M538 98C590 98 566 224 622 224",
    "M698 224C752 224 712 96 764 88",
  ],
};
/** Lines the message takes from step to step. A minus means backwards: the agent gets its answer from the tool. */
const WAYS = {
  alone: [["0"], ["3"], ["-3", "4"], ["5"]],
  asks: [["0"], ["3"], ["-3", "4", "6"], ["7"]],
};
/** What stands on the lines once something has passed. */
const LABELS = [
  { line: 0, at: [134, 72] },
  { line: 4, at: [417, 72] },
];

/** Icons of the stops, drawn for this site. */
const ICON = [
  <path key="0" d="M3 4h18v13H11l-6 4v-4H3z" />,
  null,
  <path key="2" d="M3 5h4V2h3v3h4V2h3v3h4v16H3zM6 10v8h12v-8zM8 12h3v3H8z" fillRule="evenodd" />,
  <path key="3" d="M12 1l11 11-11 11L1 12zM10.5 6v7h3V6zM10.5 15v3h3v-3z" fillRule="evenodd" />,
  <path key="4" d="M2 3l20 9-20 9 4-9zM8 11v2h7z" fillRule="evenodd" />,
  <path key="5" d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22v-5l4-4h10l4 4v5z" />,
];

/** Chat model and memory */
const HELP = [
  <path
    key="m"
    d="M12 1l9.5 5.500v11L12 23l-9.5-5.500v-11zM12 5.500L6.5 8.700v6.600l5.5 3.2 5.5-3.200V8.700z"
    fillRule="evenodd"
  />,
  <path
    key="s"
    d="M4 3h16v5H4zM4 9.500h16v5H4zM4 16h16v5H4zM6.5 4.800v1.400h1.500V4.800zM6.5 11.300v1.400h1.500v-1.400zM6.5 17.800v1.400h1.500v-1.400z"
    fillRule="evenodd"
  />,
];

/** Example only. Scrolling carries one message through a real automation; every box can also be opened by hand. */
export function FlowDemo() {
  const cube = useRef<HTMLElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const was = useRef({ which: 0, step: 0 });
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

  // The message itself travels along the lines from box to box.
  useEffect(() => {
    const from = was.current.which === which ? was.current.step : 0,
      way = c.asks ? WAYS.asks : WAYS.alone,
      lines = [...map.current!.querySelectorAll<SVGPathElement>(".wf-line path:first-child")],
      dot = cube.current!;
    was.current = { which, step };
    /** Points along one line, in the units of the canvas */
    const trace = (k: string) => {
      const l = lines[Math.abs(Number(k))],
        long = l.getTotalLength(),
        pts = Array.from({ length: 13 }, (_, i) => l.getPointAtLength((long * i) / 12));
      return k.startsWith("-") ? pts.reverse() : pts;
    };
    if (prefersStill() || step === from) {
      dot.style.opacity = "0";
      return;
    }
    const legs = way.slice(Math.min(from, step), Math.max(from, step)).flatMap((l) => l.map(trace)),
      pts = step > from ? legs.flat() : legs.flat().reverse();
    let sum = 0;
    const far = pts.map(
      (p, i) => (sum += i ? Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0),
    );
    const run = dot.animate(
      pts.map((p, i) => ({
        transform: `translate(${p.x / 8.6}cqw, ${p.y / 8.6}cqw)`,
        opacity: i && i < pts.length - 1 ? 1 : 0,
        offset: far[i] / sum,
      })),
      { duration: Math.min(1700, 560 + sum * 1.8), easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
    );
    return () => run.cancel();
  }, [c, which, step]);

  /** Runs the whole example from the first box to the last, like the button in a workflow tool. */
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const halt = () => timers.current.splice(0).forEach(clearTimeout);
  useEffect(() => {
    window.addEventListener("wheel", halt, { passive: true });
    window.addEventListener("touchstart", halt, { passive: true });
    return () => {
      halt();
      window.removeEventListener("wheel", halt);
      window.removeEventListener("touchstart", halt);
    };
  }, []);
  const execute = () => {
    halt();
    timers.current = [0, 1, 2, 3, 4].map((i) => setTimeout(() => open(i), i ? 900 + i * 1700 : 0));
  };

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
  /** At which step each line carries the message. 9 means never in this example. */
  const from = [1, 1, 1, 2, 3, c.asks ? 9 : 4, c.asks ? 3 : 9, c.asks ? 4 : 9];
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
          <i className="ai-hang" aria-hidden />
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
          <p className="ai-type" aria-hidden>
            <span>Message</span>
            <i>
              <svg viewBox="0 0 24 24" fill="currentColor">
                {ICON[4]}
              </svg>
            </i>
          </p>
        </div>
        <div className="wf slab">
          <div className="wf-top">
            <p className="wf-clock" role="img" aria-label={c.clock[step]}>
              {[...c.clock[step]].map((n, i) => (
                <span key={i} aria-hidden>
                  <span key={n}>{n}</span>
                </span>
              ))}
            </p>
            <p className="wf-bar" data-state={says}>
              <b>{c.name === "A booking" ? "Booking workflow" : "Refund workflow"}</b>
              <span>{says}</span>
            </p>
          </div>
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
          <div className="wf-map" role="group" aria-label="Steps of the workflow" ref={map}>
            <svg viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} aria-hidden>
              {BOARD.lines.map((d, i) => (
                <g key={i} className="wf-line" data-state={cable(i)} data-help={i > 0 && i < 4}>
                  <path d={d} />
                  <path d={d} pathLength={1} />
                </g>
              ))}
              {/* The way in and the way out of every box */}
              <path
                className="wf-ports"
                d="M96 84h.01M172 84h.01M372 84h.01M462 84h.01M538 70h.01M538 98h.01M764 84h.01M622 224h.01M698 224h.01"
              />
              <path
                className="wf-plugs"
                d="M208 116l7 7-7 7-7-7zM272 116l7 7-7 7-7-7zM336 116l7 7-7 7-7-7z"
              />
            </svg>
            <i className="wf-cube" ref={cube} aria-hidden />
            {LABELS.map((l) => (
              <span
                key={l.line}
                className="wf-count"
                style={{
                  left: `${(l.at[0] / BOARD.w) * 100}%`,
                  top: `${(l.at[1] / BOARD.h) * 100}%`,
                }}
                data-show={["on", "done"].includes(cable(l.line))}
                aria-hidden
              >
                1 item
              </span>
            ))}
            <span
              className="wf-say"
              style={{ left: "70%", top: "17%" }}
              data-on={!c.asks && step === 4}
            >
              Yes
            </span>
            <span
              className="wf-say"
              style={{ left: "74%", top: "38%" }}
              data-on={c.asks && step >= 3}
            >
              Ask first
            </span>
            {BOARD.help.map((h, i) => (
              <span
                key={h.name}
                className="wf-help"
                data-state={step > 0 ? "done" : "wait"}
                style={{
                  left: `${(h.at[0] / BOARD.w) * 100}%`,
                  top: `${(h.at[1] / BOARD.h) * 100}%`,
                }}
              >
                <span className="wf-box">
                  <span className="wf-icon" data-icon={i ? "memory" : "model"}>
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      {HELP[i]}
                    </svg>
                  </span>
                </span>
                <b>{h.name}</b>
              </span>
            ))}
            {c.nodes.map(([name, text], i) => (
              <button
                key={i}
                type="button"
                className="wf-node"
                data-kind={["start", "agent", "tool", "switch", "reply", "you"][i]}
                data-state={node(i)}
                style={{
                  left: `${(BOARD.at[i][0] / BOARD.w) * 100}%`,
                  top: `${(BOARD.at[i][1] / BOARD.h) * 100}%`,
                }}
                aria-label={`${name}. ${text}`}
                aria-current={node(i) === "on" ? "step" : undefined}
                disabled={node(i) === "off"}
                onClick={() => open(i === 5 ? 3 : i)}
              >
                <span className="wf-box">
                  {icon(i)}
                  {i === 1 && (
                    <span className="wf-text">
                      <b>{name}</b>
                      <span>
                        {step === 2 ? "Uses the " + c.nodes[2][0].toLowerCase() : "Tools agent"}
                      </span>
                    </span>
                  )}
                </span>
                <svg className="wf-ok" viewBox="0 0 16 16" aria-hidden>
                  <path d="M3 8.4l3.3 3.3L13 5" />
                </svg>
                {i !== 1 && (
                  <span className="wf-text">
                    <b>{name}</b>
                    <span>{text}</span>
                  </span>
                )}
              </button>
            ))}
            {[...c.did, ...c.more].map((d) => (
              <div
                key={which + d.title}
                className="wf-find"
                data-kind={d.hit.length > 2 ? "days" : "tags"}
                data-show={step === d.at}
              >
                <b>{d.title}</b>
                <ul>
                  {d.tags.map((t, i) => (
                    <li
                      key={i}
                      data-hit={(d.hit as number[]).includes(i)}
                      style={{ "--i": i } as CSSProperties}
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {c.owner && (
              <p className="wf-find wf-owner" data-show={step === 3}>
                <span>
                  <b>On your phone</b>
                  {c.owner}
                </span>
                <i>Approve</i>
              </p>
            )}
          </div>
          <div className="wf-foot">
            <ol className="ai-steps">
              {c.steps.map((s, i) => (
                <li key={i} data-on={i === step} data-past={i < step}>
                  <b>{s.name}</b>
                  <span>{s.text}</span>
                </li>
              ))}
            </ol>
            <button type="button" className="wf-run" onClick={execute}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M6 3l14 9-14 9z" />
              </svg>
              Execute workflow
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
