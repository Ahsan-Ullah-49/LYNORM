"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { prefersStill } from "@/lib/ui";

/**
 * A WhatsApp assistant drawn the way it stands in a workflow tool. The upper row answers a message, the
 * lower row teaches the assistant the files of the business. It runs by itself while it is on screen.
 */
const W = 1120,
  H = 540;

type Look = "start" | "step" | "agent" | "sub";
type Node = {
  id: string;
  name: string;
  note?: string;
  look: Look;
  at: [number, number];
  icon: keyof typeof ICONS;
  /** Color of the picture inside the box */
  c: string;
  /** Step of the run in which this box works. Missing: it takes no part in answering. */
  step?: number;
};

const ICONS = {
  whatsapp: (
    <path d="M17.500 14.400c-.3-.150-1.760-.870-2.030-.970-.270-.1-.470-.150-.670.150-.2.300-.770.970-.940 1.160-.170.200-.350.220-.640.080-.3-.150-1.260-.470-2.390-1.480-.880-.790-1.480-1.760-1.650-2.060-.170-.3-.020-.460.130-.610.130-.130.300-.350.450-.520.150-.170.200-.3.300-.5.100-.2.050-.370-.030-.520-.070-.150-.670-1.610-.920-2.210-.240-.580-.490-.5-.670-.510h-.570c-.2 0-.520.070-.790.370-.270.300-1.040 1.020-1.040 2.480s1.070 2.880 1.210 3.070c.150.200 2.100 3.200 5.080 4.490.710.310 1.260.490 1.690.630.710.230 1.360.200 1.870.120.570-.090 1.760-.720 2.010-1.410.250-.7.250-1.290.170-1.410-.070-.130-.270-.2-.570-.350M12 0C5.500 0 .160 5.330.160 11.890c0 2.100.550 4.140 1.590 5.950L.060 24l6.300-1.650a11.880 11.880 0 0 0 5.690 1.450c6.550 0 11.890-5.340 11.890-11.900A11.820 11.820 0 0 0 12 0zm0 21.800a9.870 9.870 0 0 1-5.030-1.380l-.360-.210-3.740.980 1-3.650-.240-.370a9.860 9.860 0 0 1-1.510-5.260c0-5.450 4.440-9.880 9.890-9.880a9.880 9.880 0 0 1 0 19.770z" />
  ),
  fork: (
    <path d="M10 22v-7L4.500 9.500V13H2V5h8v2.500H6.300L12 13.200l5.700-5.700H14V5h8v8h-2.500V9.500L14 15v7z" />
  ),
  mic: (
    <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zM4 10.500h2.500a5.500 5.500 0 0 0 11 0H20a8 8 0 0 1-6.700 7.900V23h-2.600v-4.600A8 8 0 0 1 4 10.500z" />
  ),
  send: <path d="M2 3l20 9-20 9 4-9zM8 11v2h7z" fillRule="evenodd" />,
  table: (
    <path
      d="M3 2h18v20H3zM5.500 8v3.500H11V8zM13.500 8v3.500h5V8zM5.500 14v5.500H11V14zM13.500 14v5.500h5V14z"
      fillRule="evenodd"
    />
  ),
  person: <path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22v-5l4-4h10l4 4v5z" />,
  model: (
    <path
      d="M12 1l9.500 5.500v11L12 23l-9.500-5.500v-11zM12 5.500L6.500 8.700v6.600l5.500 3.200 5.500-3.200V8.700z"
      fillRule="evenodd"
    />
  ),
  memory: <path d="M4 3h16v5H4zM4 9.500h16v5H4zM4 16h16v5H4z" />,
  base: (
    <path d="M12 1c5 0 9 1.500 9 3.500S17 8 12 8 3 6.500 3 4.500 7 1 12 1zM3 7.700C4.800 9.200 8.200 10 12 10s7.200-.8 9-2.300v3.800c0 2-4 3.500-9 3.500s-9-1.500-9-3.500zM3 14.700C4.800 16.200 8.200 17 12 17s7.200-.8 9-2.300v4.800c0 2-4 3.500-9 3.500s-9-1.500-9-3.500z" />
  ),
  days: <path d="M3 5h4V2h3v3h4V2h3v3h4v16H3zM6 10v8h12v-8zM8 12h3v3H8z" fillRule="evenodd" />,
  numbers: (
    <path d="M3 3h5v5H3zM10 3h4v5h-4zM16 3h5v5h-5zM3 10h5v4H3zM16 10h5v4h-5zM3 16h5v5H3zM10 16h4v5h-4zM16 16h5v5h-5z" />
  ),
  file: (
    <path d="M4 1h10l6 6v16H4zM13 3.500V8h4.500zM7 12v2h10v-2zM7 16v2h7v-2z" fillRule="evenodd" />
  ),
  cut: <path d="M2 3h20v5H2zM2 10h9v5H2zM13 10h9v5h-9zM2 17h5v4H2zM9 17h6v4H9zM17 17h5v4h-5z" />,
};

const NODES: Node[] = [
  {
    id: "in",
    name: "WhatsApp",
    note: "New message",
    look: "start",
    at: [72, 128],
    icon: "whatsapp",
    c: "#1fa855",
    step: 0,
  },
  {
    id: "kind",
    name: "Voice or text?",
    look: "step",
    at: [208, 128],
    icon: "fork",
    c: "#2f7fb8",
    step: 1,
  },
  { id: "voice", name: "Voice to text", look: "step", at: [318, 56], icon: "mic", c: "#74182a" },
  {
    id: "agent",
    name: "AI agent",
    note: "Reads, looks up, answers",
    look: "agent",
    at: [512, 128],
    icon: "model",
    c: "#f24424",
    step: 2,
  },
  {
    id: "sure",
    name: "Sure of it?",
    look: "step",
    at: [738, 128],
    icon: "fork",
    c: "#2f7fb8",
    step: 5,
  },
  {
    id: "out",
    name: "WhatsApp",
    note: "Send the reply",
    look: "step",
    at: [890, 72],
    icon: "whatsapp",
    c: "#1fa855",
    step: 6,
  },
  {
    id: "sheet",
    name: "Google Sheets",
    note: "Save the customer",
    look: "step",
    at: [1040, 72],
    icon: "table",
    c: "#1a9a54",
    step: 7,
  },
  {
    id: "owner",
    name: "Ask the owner",
    look: "step",
    at: [890, 212],
    icon: "person",
    c: "#74182a",
  },
  {
    id: "model",
    name: "Chat model",
    look: "sub",
    at: [394, 286],
    icon: "model",
    c: "#f24424",
    step: 2,
  },
  {
    id: "memory",
    name: "Memory",
    look: "sub",
    at: [486, 286],
    icon: "memory",
    c: "#2f7fb8",
    step: 2,
  },
  {
    id: "base",
    name: "Your files",
    look: "sub",
    at: [578, 286],
    icon: "base",
    c: "#74182a",
    step: 3,
  },
  {
    id: "days",
    name: "Calendar",
    look: "sub",
    at: [670, 286],
    icon: "days",
    c: "#2f7fb8",
    step: 4,
  },
  {
    id: "file",
    name: "Google Drive",
    note: "New file",
    look: "start",
    at: [72, 440],
    icon: "file",
    c: "#c98a00",
  },
  { id: "cut", name: "Split the text", look: "step", at: [224, 440], icon: "cut", c: "#74182a" },
  {
    id: "store",
    name: "Save to your files",
    look: "step",
    at: [394, 440],
    icon: "base",
    c: "#74182a",
  },
  {
    id: "numbers",
    name: "Embeddings",
    look: "sub",
    at: [578, 440],
    icon: "numbers",
    c: "#2f7fb8",
    step: 3,
  },
];

type Wire = { d: string; step?: number; soft?: boolean; note?: string; at?: [number, number] };
const WIRES: Wire[] = [
  { d: "M108 128H172", step: 1, note: "1 item", at: [140, 114] },
  { d: "M244 128H404", step: 2, note: "text", at: [300, 146] },
  { d: "M244 116C270 116 254 56 282 56", note: "voice", at: [240, 78] },
  { d: "M354 56C392 56 370 112 404 112" },
  { d: "M620 128H702", step: 5, note: "answer", at: [660, 114] },
  { d: "M774 118C820 118 808 72 854 72", step: 6, note: "yes", at: [806, 76] },
  { d: "M774 138C820 138 808 212 854 212", note: "no", at: [806, 196] },
  { d: "M926 72H1004", step: 7, note: "1 item", at: [965, 58] },
  { d: "M890 176C890 140 890 140 890 124", soft: true },
  { d: "M452 170C452 214 394 206 394 256", step: 2, soft: true },
  { d: "M492 170C492 214 486 206 486 256", step: 2, soft: true },
  { d: "M532 170C532 214 578 206 578 256", step: 3, soft: true },
  { d: "M572 170C572 214 670 206 670 256", step: 4, soft: true },
  { d: "M578 330V410", step: 3, soft: true },
  { d: "M108 440H188" },
  { d: "M260 440H358" },
  { d: "M430 440H548", soft: true },
];

/** What happens in each step, for the line under the board */
const SAYS = [
  "A customer writes on WhatsApp.",
  "Is it a voice note or text? It is text.",
  "The AI agent reads the message.",
  "It looks in your files: small dogs are allowed.",
  "It checks your calendar: the room is free.",
  "It is sure of the answer. If not, it asks you.",
  "The reply goes out on WhatsApp.",
  "The customer is saved in your sheet.",
];
const LAST = SAYS.length - 1;

/** Example only. The names and messages are invented. */
export function AgentFlow() {
  const [step, setStep] = useState(LAST);
  const [seen, setSeen] = useState(false);
  const [turn, setTurn] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const io = new IntersectionObserver((l) => setSeen(l[l.length - 1].isIntersecting), {
      threshold: 0.35,
    });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  // One run after the other, with a rest at the end so the finished board can be read.
  useEffect(() => {
    if (!seen) return;
    let at = -1,
      timer: ReturnType<typeof setTimeout>;
    const next = () => {
      at = at >= LAST ? 0 : at + 1;
      setStep(at);
      timer = setTimeout(next, at === LAST ? 5200 : at === 0 ? 1100 : 1350);
    };
    next();
    return () => clearTimeout(timer);
  }, [seen, turn]);

  // On a small screen the board is larger than its window, and the window follows the working box.
  const lead = NODES.find((n) => n.step === step && n.look !== "sub") ??
    NODES.find((n) => n.step === step) ?? { at: [W / 2, H / 2] };
  const state = (s?: number) =>
    s === undefined ? "off" : s === step && step < LAST ? "on" : s <= step ? "done" : "wait";

  return (
    <div className="af" ref={box}>
      <div className="af-chat" aria-label="Example chat">
        <p className="bub">
          Hi, is a room free this weekend? We have a small dog.
          <time>02:14</time>
        </p>
        {step >= 6 ? (
          <p className="bub me" key="reply">
            Yes, the garden room is free, and small dogs are welcome. Shall I book it for you?
            <time>02:14</time>
          </p>
        ) : (
          <p className="af-types" key="types" data-on={step >= 2} aria-hidden>
            <i />
            <i />
            <i />
          </p>
        )}
      </div>
      <div className="af-board">
        <div className="af-bar">
          <b>WhatsApp assistant</b>
          <span data-on={step < LAST}>{step < LAST ? "Running" : "Finished"}</span>
          <button type="button" onClick={() => setTurn((t) => t + 1)}>
            Run again
          </button>
        </div>
        <div className="af-view" style={{ "--x": lead.at[0], "--y": lead.at[1] } as CSSProperties}>
          <div className="af-map" aria-hidden>
            <p className="af-zone af-zone-1">Answers every message</p>
            <p className="af-zone af-zone-2">Learns from your files</p>
            <svg viewBox={`0 0 ${W} ${H}`}>
              {WIRES.map((w) => (
                <g key={w.d} className="af-wire" data-state={state(w.step)} data-soft={w.soft}>
                  <path d={w.d} />
                  <path d={w.d} pathLength="1" />
                </g>
              ))}
            </svg>
            {WIRES.filter((w) => w.note).map((w) => (
              <span
                key={w.d}
                className="af-note"
                style={{ "--l": w.at![0], "--t": w.at![1] } as CSSProperties}
              >
                {w.note}
              </span>
            ))}
            {NODES.map((n) => (
              <div
                key={n.id}
                className="af-node"
                data-look={n.look}
                data-state={state(n.step)}
                style={{ "--l": n.at[0], "--t": n.at[1], "--c": n.c } as CSSProperties}
              >
                <span className="af-box">
                  {n.look === "agent" ? (
                    <>
                      <img src="/norm/bust.webp" alt="" width={88} height={97} loading="lazy" />
                      <span>
                        <b>{n.name}</b>
                        {n.note}
                      </span>
                    </>
                  ) : (
                    <svg viewBox="0 0 24 24">{ICONS[n.icon]}</svg>
                  )}
                  <svg className="af-ok" viewBox="0 0 24 24">
                    <path d="M5 12.500l5 5L19.500 7" />
                  </svg>
                </span>
                {n.look !== "agent" && (
                  <span className="af-name">
                    <b>{n.name}</b>
                    {n.note}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
        <p className="af-says">
          <span key={step}>{SAYS[step]}</span>
        </p>
      </div>
    </div>
  );
}
